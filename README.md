# Skip2Smooth

### Intelligent Video Compression & Reconstruction System

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg?style=for-the-badge)
![Python](https://img.shields.io/badge/python-3.8+-green.svg?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-orange.svg?style=for-the-badge)

---

## Overview

**Skip2Smooth** is an innovative video processing system that dramatically reduces video file sizes while maintaining visual quality through AI-powered frame interpolation. Perfect for scenarios where bandwidth is limited but quality matters.

### How It Works

1. **Sender Side**: Intelligently selects keyframes from your video, removing redundant frames
2. **Transfer**: Send only the compressed keyframes (about 60% less data than the same clip in H.264, on 30 fps footage)
3. **Receiver Side**: Uses Google's FILM AI model to reconstruct smooth, full-quality video

---

## Features

### Intelligent Keyframe Selection
- **Multi-metric Analysis**: MSE, SSIM and LPIPS, each normalized per video so all three count
- **Gap-aware spacing**: Keyframes are spaced by time and motion, so no gap runs long
- **Scene-cut handling**: Frames on both sides of a cut are always kept
- **Visual Metrics**: Real-time visualization of frame differences
- **Flexible Compression**: Choose your target compression ratio with an intuitive slider

### AI-Powered Reconstruction
- **FILM Model Integration**: Leverages Google's state-of-the-art frame interpolation
- **Smooth Playback**: Generates missing frames with natural motion
- **Batch Processing**: Efficient memory management for large videos
- **High Fidelity**: Reconstructed videos closely match original quality

### Cloud-Based File Transfer
- **Supabase Integration**: Secure cloud storage for compressed videos
- **UUID Tracking**: Simple identifier system for file sharing
- **Automatic Metadata**: Tracks upload times and file information
- **Easy Retrieval**: One-click download with identifier

### User-Friendly Interface
- **Streamlit-Powered**: Clean, modern web interface
- **Progress Tracking**: Real-time feedback during processing
- **Side-by-Side Comparison**: View original vs. compressed videos
- **Metric Dashboard**: See compression statistics at a glance

---

## Quick Start

### Prerequisites

- Python 3.8 or higher
- CUDA-capable GPU (recommended for faster interpolation)
- Supabase account

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/skip2smooth.git
cd skip2smooth
```

2. **Install dependencies**
```bash
pip install -r requirements.txt
```

3. **Set up environment variables**

Create a `.env` file in the root directory:
```env
SUPABASE_URL=your_supabase_url_here
SUPABASE_KEY=your_supabase_secret_key_here
```

4. **Run the application**
```bash
streamlit run homepage.py
```

---

## Usage

### Sending a Video

1. Navigate to **"Send Video"** page
2. Upload your video file (supports MP4, MOV, AVI)
3. Click **"Compute Metrics"** to analyze frame differences
4. Adjust the compression slider to your desired reduction level
5. Click **"Compress Video"** to process
6. Click **"Send"** to upload to cloud
7. Copy the generated UUID and share with receiver

### Receiving a Video

1. Navigate to **"Receive Video"** page
2. Paste the UUID identifier from sender
3. Click **"Retrieve Files"** to download from cloud
4. Click **"Reconstruct Video"** to rebuild full video
5. Watch your reconstructed video!

---

## Architecture

### Project Structure

```
skip2smooth/
├── homepage.py              # Main entry point
├── pages/
│   ├── send_video.py       # Sender interface
│   └── receive_video.py    # Receiver interface
├── db/
│   ├── init.py             # Supabase client setup
│   ├── uploader.py         # File upload handlers
│   └── retriever.py        # File download handlers
├── pipeline/
│   ├── create_inputs.py    # Interpolation input preparation
│   ├── image_loader.py     # Image normalization
│   └── google_film/
│       └── interpolater.py # FILM model wrapper
├── .env                     # Environment configuration
└── .streamlit/
    └── config.toml         # Streamlit settings
```

### Technology Stack

- **Frontend**: Streamlit
- **Video Processing**: OpenCV, MediaPy
- **AI/ML**: TensorFlow, TensorFlow Hub (Google FILM)
- **Backend**: Python
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Metrics**: LPIPS, SSIM, MSE

---

## How It Works

### Compression Pipeline

1. **Frame Analysis**: Each consecutive frame pair is analyzed using three metrics:
   - **MSE (Mean Squared Error)**: Pixel-level differences
   - **SSIM (Structural Similarity Index)**: Perceptual similarity
   - **LPIPS (Learned Perceptual Image Patch Similarity)**: Deep learning-based perceptual distance

2. **Keyframe Selection** (`pipeline/keyframes_v2.py`): each metric is divided by its
   per-video median and the three are averaged. Keyframes are placed at equal steps of a
   cost that is 75% time and 25% motion, the first and last frames are always kept, and
   scene cuts keep the frames on both sides.

3. **Compression**: The kept frames are piped straight into x264 (CRF 23) at the source frame rate

### Reconstruction Pipeline

1. **Frame Extraction**: Keyframes are extracted from compressed video
2. **Gap Analysis**: System calculates how many frames are missing between each keyframe pair
3. **AI Interpolation**: Google's FILM model generates smooth intermediate frames
4. **Video Stitching**: All frames are reassembled into a complete video at original framerate

---

## Performance

### Benchmark

`classroom.mp4` from [Intel's sample videos](https://github.com/intel-iot-devkit/sample-videos)
(CC-BY-4.0): 10 s at 640x360, 30 fps. 74 of 300 frames kept, rebuilt with FILM, scored
against the source.

| | Data sent | PSNR (avg / worst 5%) | SSIM | LPIPS (lower is better) |
|---|---|---|---|---|
| v0.5 selector (vidcompressorx) | 83.7 KB | 32.87 / 26.94 dB | 0.969 | 0.0203 |
| **v2 selector** | 91.3 KB | **36.55 / 35.04 dB** | **0.980** | **0.0135** |
| Plain H.264, every frame, same size | 91.6 KB | 35.71 / 35.11 dB | 0.968 | 0.0310 |
| Plain H.264, every frame, CRF 23 | 232.0 KB | | | |

v2 sends 61% less data than the same clip in H.264 at CRF 23. At equal size it has 56% lower
LPIPS than H.264, with a similar worst case.

| Speed (4-core CPU) | v0.5 | v2 |
|---|---|---|
| Frame metrics, 60 frames of 1080p | 31.8 s | 0.7 s |
| FILM, 3-frame gap (TF-style call per frame vs. cached PyTorch) | 10.2 s | 6.3 s |

### Known limits

- **Frame rate matters most.** Under the same test, plain H.264 at the same size wins on
  10-12 fps footage (by 4.8 dB on a 10 fps street clip, 9.6 dB on a 12 fps talking head):
  consecutive frames are too far apart for FILM. Use Skip2Smooth on 30 fps and up.
- Even spacing is a strong baseline: on two test clips, plain every-k-th-frame selection
  matched v2's average PSNR within 0.1 dB. v2's gain is in the worst frames (+0.5 to +1.3 dB).
- Reconstruction is slow on CPU (about 0.5 rebuilt frames/s at 640x360). Use a GPU.

### Optimization Tips

- Use GPU acceleration for faster interpolation
- Start with higher compression ratios for faster processing
- Batch size of 1 ensures stability on consumer hardware
- Pre-process videos to standard framerates (24, 30, 60 fps)

---

## Configuration

### Streamlit Settings

Edit `.streamlit/config.toml`:
```toml
[server]
maxUploadSize = 1024  # Max upload size in MB
```

### Compression Parameters

- **Frames to drop** (UI slider): 10-95%. `KeyframeSelectorV2.select_keyframes(keep=N)` programmatically.
- `MOTION_WEIGHT` in `pipeline/keyframes_v2.py` (default 0.25): 0 is even spacing, 1 is pure motion.
- `S2S_FILM_BACKEND=torch` uses the cached PyTorch FILM backend (`pipeline/film_torch.py`);
  weights are downloaded once to `~/.cache/skip2smooth/`. The default, `tf`, uses TF Hub.

---

## Troubleshooting

### Common Issues

**"CUDA out of memory"**
- Reduce batch size to 1 (already default)
- Process shorter video segments
- Use CPU-only mode (slower but stable)

**"Failed to retrieve files"**
- Verify Supabase credentials in `.env`
- Check internet connection
- Ensure identifier is correct

**"Metrics computation slow"**
- Expected for long videos (10+ minutes)
- LPIPS requires GPU for reasonable speed
- Consider processing videos in chunks

**"Reconstruction quality poor"**
- Increase keyframe retention (lower compression)
- Check original video quality
- FILM works best with smooth motion

---

## Contributing

We welcome contributions! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- **Google Research**: For the FILM (Frame Interpolation for Large Motion) model
- **Streamlit**: For the amazing web framework
- **Supabase**: For seamless backend infrastructure
- **OpenCV Community**: For robust video processing tools

---

## Resources

- [FILM Paper](https://arxiv.org/abs/2202.04901)
- [Streamlit Documentation](https://docs.streamlit.io/)
- [Supabase Documentation](https://supabase.com/docs)
- [LPIPS Metric](https://github.com/richzhang/PerceptualSimilarity)

---

## Future Roadmap

- [ ] Multi-video batch processing
- [ ] Real-time streaming support
- [ ] Custom interpolation model training
- [ ] Mobile app version
- [ ] Automatic quality assessment
- [ ] Support for audio preservation

---

<div align="center">

### ⭐ Star us on GitHub — it motivates us a lot!

Made with ❤️ by developers who care about bandwidth

</div>
