import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../api';

const features = [
  { icon: '🆘', title: 'Report Emergency', desc: 'Instantly report floods, fires, accidents with your live location', link: '/report', color: '#dc2626' },
  { icon: '🎯', title: 'Smart Matching', desc: 'AI matches victims with nearest skilled volunteers in seconds', link: '/match', color: '#7c3aed' },
  { icon: '🙋', title: 'Volunteer Register', desc: 'Register your skills and help your community when it needs you most', link: '/volunteer', color: '#059669' },
  { icon: '📊', title: 'Admin Dashboard', desc: 'Real-time heatmap and resource management for coordinators', link: '/dashboard', color: '#0284c7' },
  { icon: '📋', title: 'Active Alerts', desc: 'View all live emergencies and their current status', link: '/emergencies', color: '#d97706' },
  { icon: '🩸', title: 'Blood Matching', desc: 'Find blood donors instantly sorted by proximity and compatibility', link: '/match', color: '#dc2626' },
];

const howItWorks = [
  { step: '01', icon: '📍', title: 'Report', desc: 'Citizen reports emergency with location and type of help needed' },
  { step: '02', icon: '🤖', title: 'AI Matches', desc: 'System scores volunteers by skill, proximity, and availability' },
  { step: '03', icon: '📞', title: 'Connect', desc: 'Nearest match gets notified and coordinates response' },
  { step: '04', icon: '✅', title: 'Resolve', desc: 'Emergency tracked to resolution with full audit trail' },
];

export default function HomePage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    dashboardAPI.getStats().then(r => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <div>
      {/* HERO */}
      <div className="hero">
        <div className="hero-badge">🇮🇳 Built for India's Emergency Response</div>
        <h1>When Seconds Count,<br /><span>Skills Save Lives</span></h1>
        <p>AI-powered hyperlocal disaster response that instantly connects victims with nearby volunteers, doctors, and resources.</p>
        <div className="hero-btns">
          <Link to="/report" className="btn btn-primary">🆘 Report Emergency</Link>
          <Link to="/volunteer" className="btn btn-secondary">🙋 Register as Volunteer</Link>
        </div>
      </div>

      {/* STATS */}
      {stats && (
        <div className="stats-bar">
          <div className="stat-item"><div className="stat-num">{stats.totalEmergencies}</div><div className="stat-label">Emergencies Tracked</div></div>
          <div className="stat-item"><div className="stat-num">{stats.pending}</div><div className="stat-label">Pending Response</div></div>
          <div className="stat-item"><div className="stat-num">{stats.availableVolunteers}</div><div className="stat-label">Available Volunteers</div></div>
          <div className="stat-item"><div className="stat-num">{stats.totalAffected}</div><div className="stat-label">People Affected</div></div>
          <div className="stat-item"><div className="stat-num">{stats.resolved}</div><div className="stat-label">Resolved</div></div>
        </div>
      )}

      {/* FEATURES */}
      <div className="page">
        <div className="section">
          <h2 className="section-title">🛠️ Platform Features</h2>
          <div className="cards-grid">
            {features.map(f => (
              <Link key={f.title} to={f.link} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ borderLeft: `4px solid ${f.color}` }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{f.icon}</div>
                  <div className="card-title">{f.title}</div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.875rem', marginTop: '0.5rem', lineHeight: '1.5' }}>{f.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* HOW IT WORKS */}
        <div className="section">
          <h2 className="section-title">⚡ How It Works</h2>
          <div className="cards-grid">
            {howItWorks.map(s => (
              <div key={s.step} className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--red-light)', fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>STEP {s.step}</div>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{s.icon}</div>
                <div className="card-title" style={{ fontSize: '1.1rem' }}>{s.title}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{ background: 'linear-gradient(135deg, rgba(220,38,38,0.1), rgba(124,58,237,0.1))', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '3rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Ready to Save Lives?</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>Join Skill2Relief and be the difference in someone's moment of crisis.</p>
          <div className="hero-btns">
            <Link to="/report" className="btn btn-primary">🆘 Report Emergency Now</Link>
            <Link to="/dashboard" className="btn btn-outline">📊 View Live Dashboard</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
