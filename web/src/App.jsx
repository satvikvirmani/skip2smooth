import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import VidCompressorPage from './pages/VidCompressorPage';
import MetricsPage from './pages/MetricsPage';
import './App.css';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="app-container">
        <div className="background-glow" />

        {/* HUD Header shared across pages */}
        <header className="hud-header">
          <div className="system-status mono">
            <div className="indicator"></div>
            SYS.ACTIVE // SKIP2SMOOTH_1.0
          </div>
          <div className="system-status mono" style={{ color: 'var(--text-muted)' }}>
            MEM: <span className="glow-primary-text">OPT</span> / BW: <span className="glow-secondary-text">SAVED</span>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/vidcompressorx" element={<VidCompressorPage />} />
          <Route path="/metrics" element={<MetricsPage />} />
        </Routes>

        {/* Footer shared across pages */}
        <footer className="mono">
          <p>made with ❤️ by developers who actually care about bandwidth.</p>
          <p style={{ marginTop: '0.5rem', opacity: 0.5 }}>© {new Date().getFullYear()} Skip2Smooth</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
