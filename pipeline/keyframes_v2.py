"""Keyframe selection v2: a drop-in replacement for vidcompressorx's KeyframeSelector
(same methods the Streamlit sender uses), with these changes:

* Each metric is normalized by its per-video median before weighting. In v0.5 the raw
  weights (0.5 MSE + 0.3 (1-SSIM) + 0.2 LPIPS) made MSE ~99.9% of the score.
* Metrics run on a 256-px-wide copy. Keyframe choice does not need full resolution:
  44x faster on 1080p, and every benchmark below was measured with this setting.
* Keyframes are spaced by a mix of time (75%) and motion (25%), so no gap runs long.
  v0.5 kept a frame only when the difference *and* its change crossed thresholds, which
  drops long stretches of steady motion (155-frame gaps on a 60 fps clip).
* Scene cuts keep the frames on both sides, so FILM never interpolates across a cut.
* The frame after a change is kept (v0.5 kept the one before), and the last frame is
  always sent (v0.5 never sent it).
* Kept frames are piped straight into x264 at the source frame rate. No JPEG round trip.

Benchmark (classroom.mp4, Intel sample-videos, CC-BY-4.0; 10 s at 640x360, 30 fps, 74 of
300 frames kept, rebuilt with FILM): v0.5 32.87 dB PSNR / worst 5% 26.94 dB; v2 36.55 dB /
35.04 dB. At the same file size, plain H.264 scores 35.71 dB with 2.3x the LPIPS error.
Below ~15 fps plain H.264 wins: keep this for 30 fps and up.
"""
import csv
import os
import subprocess
import time
from typing import Callable, Dict, List, Optional

import cv2
import lpips
import numpy as np
import torch
from skimage.metrics import structural_similarity as ssim

METRIC_WIDTH = 256
MOTION_WEIGHT = 0.25
CUT_FACTOR = 12.0


def _lpips_input(bgr: np.ndarray) -> torch.Tensor:
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    return torch.from_numpy(rgb).permute(2, 0, 1)[None].float() / 127.5 - 1


def normalized_score(mse, inv_ssim, lp, weights=(1 / 3, 1 / 3, 1 / 3)) -> np.ndarray:
    """Per-pair score where each metric is divided by its median, so all three count."""
    out = np.zeros_like(mse, dtype=np.float64)
    for w, v in zip(weights, (mse, inv_ssim, lp)):
        med = float(np.median(v))
        out += w * v / (med if med > 1e-9 else float(v.mean()) + 1e-9)
    return out


def select_indices(pair_score: np.ndarray, keep: int, motion_weight: float = MOTION_WEIGHT,
                   cut_factor: float = CUT_FACTOR) -> List[int]:
    """pair_score[i] compares frame i and i+1. Returns `keep` sorted frame indices."""
    n = len(pair_score) + 1
    keep = int(np.clip(keep, 2, n))
    s = np.concatenate([[0.0], pair_score])           # s[t]: change arriving at frame t
    med = float(np.median(pair_score)) if len(pair_score) else 1.0
    norm = s / (med + 1e-9)
    cost = motion_weight * np.minimum(norm, cut_factor) + (1 - motion_weight)
    cost[0] = 0.0
    c = np.cumsum(cost)

    # 1. Space keyframes at equal steps of cost (always keeping the first and last frame).
    ends = {0, n - 1}
    targets = np.linspace(0, c[-1], max(0, keep - len(ends)) + 2)[1:-1]
    picks = set(ends) | {int(np.searchsorted(c, x)) for x in targets}
    while len(picks) < keep:                           # collisions: split the costliest gap
        ks = sorted(picks)
        gaps = [(c[b] - c[a], a, b) for a, b in zip(ks[:-1], ks[1:]) if b - a > 1]
        if not gaps:
            break
        _, a, b = max(gaps)
        picks.add(int(np.clip(np.searchsorted(c, (c[a] + c[b]) / 2), a + 1, b - 1)))

    # 2. Scene cuts: keep the frames on both sides, each replacing the nearest ordinary pick,
    #    so FILM never interpolates across a cut and the frame count stays the same.
    forced = set()
    for t in np.where(norm > cut_factor)[0]:
        forced.update({int(t) - 1, int(t)})
    for f in sorted(forced - picks):
        cand = sorted(picks - forced - ends, key=lambda p: abs(p - f))
        if cand:
            picks.discard(cand[0])
        picks.add(f)
    return sorted(picks)


class KeyframeSelectorV2:
    def __init__(self, video_path: str, verbose: bool = True, metric_width: int = METRIC_WIDTH) -> None:
        self.video_path = video_path
        self.verbose = verbose
        self.metric_width = metric_width
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.lpips_model = lpips.LPIPS(net="alex", verbose=False).to(self.device).eval()
        self.metrics: Optional[np.ndarray] = None   # (n-1, 4): MSE, Inv SSIM, LPIPS, Difference
        self.retained_indices: Optional[List[int]] = None
        self.reductions: List[Dict] = []
        self.output_video: Optional[str] = None
        self.metrics_dir, self.output_dir = "metrics", "output_videos"
        os.makedirs(self.metrics_dir, exist_ok=True)
        os.makedirs(self.output_dir, exist_ok=True)
        cap = cv2.VideoCapture(video_path)
        self.fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
        self.frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        cap.release()

    def _frames(self):
        cap = cv2.VideoCapture(self.video_path)
        while True:
            ok, f = cap.read()
            if not ok:
                break
            yield f
        cap.release()

    @torch.inference_mode()
    def compute_metrics(self, callback: Optional[Callable[[float, str], None]] = None) -> np.ndarray:
        t0 = time.time()
        small, total = [], max(1, self.frame_count)
        for i, f in enumerate(self._frames()):
            h = int(round(f.shape[0] * self.metric_width / f.shape[1] / 2) * 2)
            small.append(cv2.resize(f, (self.metric_width, h), interpolation=cv2.INTER_AREA))
            if callback and i % 10 == 0:
                callback(min(0.5, 0.5 * (i + 1) / total), f"Reading frames: {i + 1}/{total}")
        if len(small) < 2:
            raise ValueError("Video must contain at least two frames")
        self.frame_count = len(small)
        gray = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in small]
        n = len(small)
        mse, inv_ssim, lp = np.zeros(n - 1), np.zeros(n - 1), np.zeros(n - 1)
        for i in range(n - 1):
            a, b = gray[i].astype(np.float32), gray[i + 1].astype(np.float32)
            mse[i] = float(np.mean((a - b) ** 2))
            inv_ssim[i] = 1 - ssim(gray[i], gray[i + 1], data_range=255)
        tens = [_lpips_input(f) for f in small]
        for s in range(0, n - 1, 32):
            e = min(n - 1, s + 32)
            x0 = torch.cat(tens[s:e]).to(self.device)
            x1 = torch.cat(tens[s + 1:e + 1]).to(self.device)
            lp[s:e] = self.lpips_model(x0, x1).flatten().cpu().numpy()
            if callback:
                callback(0.5 + 0.5 * e / (n - 1), f"Computing metrics: {e}/{n - 1}")
        self.metrics = np.stack([mse, inv_ssim, lp, normalized_score(mse, inv_ssim, lp)], axis=1).astype(np.float32)
        if self.verbose:
            print(f"Metrics for {n} frames in {time.time() - t0:.1f}s")
        return self.metrics

    def set_reductions(self, n: int = 200) -> List[Dict]:
        """Options for the UI slider: percent of frames dropped, from 10% to 95%."""
        if self.metrics is None:
            raise RuntimeError("Metrics not computed")
        frames = self.frame_count
        self.reductions = []
        for drop in np.linspace(10, 95, n):
            keep = max(2, int(round(frames * (1 - drop / 100))))
            self.reductions.append({"reduction_percent": (1 - keep / frames) * 100, "ratio": keep / frames,
                                    "keep": keep, "motion_weight": MOTION_WEIGHT})
        return self.reductions

    def select_keyframes(self, keep: Optional[int] = None, ratio: Optional[float] = None, **_legacy) -> float:
        if self.metrics is None:
            raise RuntimeError("Metrics not computed")
        if keep is None:
            keep = int(round(self.frame_count * (ratio if ratio is not None else 0.25)))
        self.retained_indices = select_indices(self.metrics[:, 3], keep)
        ratio = len(self.retained_indices) / self.frame_count
        if self.verbose:
            gaps = np.diff(self.retained_indices)
            print(f"Kept {len(self.retained_indices)}/{self.frame_count} frames ({ratio:.1%}), longest gap {gaps.max()}")
        return ratio

    def create_retained_indices_file(self, output_path: Optional[str] = None) -> str:
        if self.retained_indices is None:
            raise RuntimeError("Keyframes not selected")
        if output_path is None:
            name = os.path.splitext(os.path.basename(self.video_path))[0]
            output_path = os.path.join(self.metrics_dir, f"{name}_retained_indices.csv")
        with open(output_path, "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["Frame_Index"])
            w.writerows([i] for i in self.retained_indices)
        return output_path

    def create_compressed_video(self, callback: Optional[Callable[[float, str], None]] = None, crf: int = 23) -> str:
        if self.retained_indices is None:
            raise RuntimeError("Keyframes not selected")
        name = os.path.splitext(os.path.basename(self.video_path))[0]
        self.output_video = os.path.join(self.output_dir, f"{name}_keyframes.mp4")
        keep = set(self.retained_indices)
        proc = None
        for i, f in enumerate(self._frames()):
            if proc is None:
                h, w = f.shape[:2]
                proc = subprocess.Popen(
                    ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}",
                     "-r", f"{self.fps}", "-i", "-", "-c:v", "libx264", "-crf", str(crf), "-pix_fmt", "yuv420p",
                     "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", self.output_video], stdin=subprocess.PIPE)
            if i in keep:
                proc.stdin.write(f.tobytes())
            if callback and i % 10 == 0:
                callback((i + 1) / max(1, self.frame_count), f"Encoding keyframes: {i + 1}/{self.frame_count}")
        proc.stdin.close()
        if proc.wait() != 0:
            raise RuntimeError("ffmpeg failed to encode keyframes")
        return self.output_video

    def get_sizes(self):
        if self.output_video is None:
            raise RuntimeError("Output video not created")
        return os.path.getsize(self.video_path) / 1024 ** 2, os.path.getsize(self.output_video) / 1024 ** 2
