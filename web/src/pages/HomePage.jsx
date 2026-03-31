import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Terminal, HardDrive, Cpu, ExternalLink, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

function HomePage() {
  const [frames, setFrames] = useState(Array.from({ length: 15 }, (_, i) => i));

  useEffect(() => {
    const interval = setInterval(() => {
      setFrames(prev => prev.map((f, i) => (i % 3 !== 0 && Math.random() > 0.3 ? -1 : f)));
      setTimeout(() => setFrames(Array.from({ length: 15 }, (_, i) => i)), 2000);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Hero Content */}
      <main className="main-content glass-panel">
        <section className="hero">
          <motion.h1 
            className="hero-title"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            SKIP2SMOOTH
          </motion.h1>
          
          <motion.p 
            className="hero-subtitle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            Oh, you still send full 60fps 4K videos like it's 2015? <span className="sarcastic-accent">Cute.</span> 
            <br />Meanwhile, your bandwidth is crying. Let's fix that.
          </motion.p>

          <motion.div 
            className="motion-timeline"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
          >
            {frames.map((frame, index) => (
              <div key={index} className={`frame-box mono ${frame === -1 ? 'dropped' : ''}`}>
                F{index}
              </div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            style={{ marginTop: '2rem' }}
          >
            <a href="https://github.com/satvikvirmani/skip2smooth" className="cta-btn" target="_blank" rel="noreferrer">
              <span className="glow-primary-text">SEE HOW MAGIC HAPPENS</span>
            </a>
            <p className="mono pt-4" style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Or don't, and keep paying for unlimited data.
            </p>
          </motion.div>
        </section>

        {/* 3-Step Sarcastic Plan */}
        <section className="steps-section">
          <h2 className="section-head mono glow-primary-text">HOW_IT_WORKS.md</h2>
          <div className="steps-grid">
            <motion.div className="step-card" whileHover={{ scale: 1.02 }}>
              <div className="step-number">01</div>
              <h3 className="step-title">We Hack Your Frames</h3>
              <p className="step-desc">
                Our sender side intelligently identifies redundant frames. We don't just drop frames, we orchestrate a highly calculated massacre based on structural similarity (SSIM). We discard up to 90%.
              </p>
            </motion.div>

            <motion.div className="step-card" whileHover={{ scale: 1.02 }}>
              <div className="step-number">02</div>
              <h3 className="step-title">The Void</h3>
              <p className="step-desc">
                We fling the remaining husks across the internet. Size reduction is so massive, your router won't even wake up from its sleep mode. 
              </p>
            </motion.div>

            <motion.div className="step-card" whileHover={{ scale: 1.02 }}>
              <div className="step-number">03</div>
              <h3 className="step-title">AI Magic</h3>
              <p className="step-desc">
                The receiver uses Google's FILM AI model to literally hallucinate the missing frames. It pieces together smooth, silky motion out of thin air. You're welcome.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Developer / Nerd Zone */}
        <section className="nerd-zone glass-panel">
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h2 className="section-head mono glow-secondary-text">NERD_ZONE // DEVELOPER_COMPONENTS</h2>
            <p className="mono" style={{ color: 'var(--text-muted)', marginBottom: '3rem' }}>
              &gt; Standard consumers look away now. Structural damage imminent.
            </p>

            <div className="steps-grid" style={{ gap: '1.5rem' }}>
              <Link to="/vidcompressorx" className="terminal-card">
                <div className="terminal-header" style={{ color: 'var(--primary)' }}>
                  <Terminal size={18} />
                  <span>VidCompressorX Core</span>
                  <ExternalLink size={14} style={{ marginLeft: 'auto' }} />
                </div>
                <h4 className="terminal-title">The Brains</h4>
                <p className="terminal-desc">
                  This library rips frames apart using computer vision. Multi-metric analysis combining MSE, SSIM, and LPIPS to ruthlessly dictate which frames matter. 
                </p>
              </Link>

              <Link to="/metrics" className="terminal-card">
                <div className="terminal-header" style={{ color: 'var(--secondary)' }}>
                  <Cpu size={18} />
                  <span>S2S GPU Metrics Service</span>
                  <ExternalLink size={14} style={{ marginLeft: 'auto' }} />
                </div>
                <h4 className="terminal-title">The Brawn</h4>
                <p className="terminal-desc">
                  Because calculating structural similarity index on CPU is for peasants. High-performance, GPU-accelerated WebSocket magic with NVIDIA CUDA runtime. 
                </p>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default HomePage;
