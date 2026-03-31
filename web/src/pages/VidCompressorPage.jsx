import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Terminal, Shield, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

function VidCompressorPage() {
  return (
    <main className="main-content glass-panel">
      <div style={{ maxWidth: '1000px', width: '100%', padding: '2rem' }}>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ marginBottom: '2rem' }}
        >
          <Link to="/" style={{ color: 'var(--primary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <ArrowLeft size={18} /> BACK_TO_ROOT
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <Terminal size={32} color="var(--primary)" />
            <h1 className="hero-title" style={{ fontSize: '3rem', marginBottom: 0 }}>VidCompressorX</h1>
          </div>
          
          <p className="hero-subtitle mb-8" style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '3rem' }}>
            The ruthless brain behind the operation. It uses computer vision and deep learning to intelligently compress videos by destroying only the frames you won't miss.
          </p>

          <a href="https://github.com/satvikvirmani/vidcompressorx" className="cta-btn" target="_blank" rel="noreferrer" style={{ marginBottom: '4rem' }}>
            <span className="glow-primary-text" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              SOURCE_CODE <ExternalLink size={16} />
            </span>
          </a>

          <div className="steps-grid" style={{ marginTop: '3rem' }}>
            <div className="step-card">
              <Shield size={24} color="var(--primary)" style={{ marginBottom: '1rem' }} />
              <h3 className="step-title glow-primary-text">Multi-Metric Analysis</h3>
              <p className="step-desc">
                We don't guess. We calculate. Combines MSE, SSIM, and LPIPS for intelligent frame comparison to absolutely ensure minimal structural damage.
              </p>
            </div>
            <div className="step-card">
              <Zap size={24} color="var(--secondary)" style={{ marginBottom: '1rem' }} />
              <h3 className="step-title glow-secondary-text">Adaptive Thresholding</h3>
              <p className="step-desc">
                Automatically determines optimal keyframe selection. Change the <code className="mono" style={{ color: 'var(--primary)' }}>adapt_factor</code> to control how aggressive the algorithm gets.
              </p>
            </div>
          </div>
          
          <div style={{ marginTop: '4rem', padding: '2rem', background: 'rgba(19, 19, 24, 0.8)', borderLeft: '2px solid var(--primary)' }}>
            <h3 className="mono" style={{ color: 'var(--primary)', marginBottom: '1rem' }}>$ pip install vidcompressorx</h3>
            <pre className="mono" style={{ color: 'var(--text-muted)', overflowX: 'auto', fontSize: '0.9rem' }}>
{`from video_compressor import KeyframeSelector

# Initialize with your bloated 4K video
selector = KeyframeSelector('input_video.mp4')

# Let the numbers dictate reality
selector.compute_metrics()
selector.select_keyframes(adapt_factor=1.0)
selector.create_compressed_video()`}
            </pre>
          </div>
        </motion.div>
      </div>
    </main>
  );
}

export default VidCompressorPage;
