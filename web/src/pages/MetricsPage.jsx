import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Cpu, Activity, Server } from 'lucide-react';
import { Link } from 'react-router-dom';

function MetricsPage() {
  return (
    <main className="main-content glass-panel">
      <div style={{ maxWidth: '1000px', width: '100%', padding: '2rem' }}>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ marginBottom: '2rem' }}
        >
          <Link to="/" style={{ color: 'var(--secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <ArrowLeft size={18} /> BACK_TO_ROOT
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <Cpu size={40} color="var(--secondary)" />
            <h1 className="hero-title" style={{ fontSize: '3rem', marginBottom: 0 }}>S2S GPU Metrics</h1>
          </div>
          
          <p className="hero-subtitle mb-8" style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '3rem' }}>
            Because calculating structural similarity index on a CPU is for peasants. High-performance, GPU-accelerated WebSocket magic with NVIDIA CUDA runtime. Total overkill? Probably. Worth it? Absolutely.
          </p>

          <a href="https://github.com/satvikvirmani/s2s-gpu-metrics" className="cta-btn" target="_blank" rel="noreferrer" style={{ marginBottom: '4rem', borderColor: 'var(--secondary)' }}>
            <span className="glow-secondary-text" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              SOURCE_CODE <ExternalLink size={16} />
            </span>
          </a>

          <div className="steps-grid" style={{ marginTop: '3rem' }}>
            <div className="step-card" style={{ borderLeftColor: 'var(--secondary)' }}>
              <Activity size={24} color="var(--secondary)" style={{ marginBottom: '1rem' }} />
              <h3 className="step-title glow-secondary-text">NVIDIA Accelerated</h3>
              <p className="step-desc">
                Leverages NVIDIA GPU capability to batch compute LPIPS, MSE, and SSIM. Frame operations are handled in batches using PyTorch logic.
              </p>
            </div>
            <div className="step-card" style={{ borderLeftColor: 'var(--secondary)' }}>
              <Server size={24} color="var(--secondary)" style={{ marginBottom: '1rem' }} />
              <h3 className="step-title glow-secondary-text">Real-time WebSockets</h3>
              <p className="step-desc">
                Streams progress updates directly to the front-end over WebSockets via FastAPI. Because waiting for REST calls is, frankly, boring.
              </p>
            </div>
          </div>
          
          <div style={{ marginTop: '4rem', padding: '2rem', background: 'rgba(19, 19, 24, 0.8)', borderLeft: '2px dashed var(--secondary)' }}>
            <h3 className="mono" style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Docker Execution (Recommended)</h3>
            <pre className="mono" style={{ color: 'var(--text-muted)', overflowX: 'auto', fontSize: '0.9rem' }}>
{`# Pull the latest image
docker pull satvikvirmani/s2s-gpu-metrics:latest

# Fire it up on all available GPUs
docker run --gpus all -p 8000:8000 satvikvirmani/s2s-gpu-metrics:latest

# Start connecting your WebSockets to ws://localhost:8000/ws/compute-metrics`}
            </pre>
          </div>
        </motion.div>
      </div>
    </main>
  );
}

export default MetricsPage;
