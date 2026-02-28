import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import HomePage from './pages/HomePage';
import ReportEmergency from './pages/ReportEmergency';
import VolunteerRegister from './pages/VolunteerRegister';
import EmergencyList from './pages/EmergencyList';
import Dashboard from './pages/Dashboard';
import MatchFinder from './pages/MatchFinder';
import './App.css';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <Router>
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <nav className="navbar">
        <div className="nav-brand">
          <span className="nav-logo">🚨</span>
          <span className="nav-title">Skill<span className="accent">2</span>Relief</span>
        </div>
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <li><NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink></li>
          <li><NavLink to="/report" onClick={() => setMenuOpen(false)}>🆘 Report Emergency</NavLink></li>
          <li><NavLink to="/emergencies" onClick={() => setMenuOpen(false)}>📋 Active Alerts</NavLink></li>
          <li><NavLink to="/volunteer" onClick={() => setMenuOpen(false)}>🙋 Volunteer</NavLink></li>
          <li><NavLink to="/match" onClick={() => setMenuOpen(false)}>🎯 Find Help</NavLink></li>
          <li><NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>📊 Dashboard</NavLink></li>
        </ul>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/report" element={<ReportEmergency />} />
          <Route path="/emergencies" element={<EmergencyList />} />
          <Route path="/volunteer" element={<VolunteerRegister />} />
          <Route path="/match" element={<MatchFinder />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
      <footer className="footer">
        <p>🚨 Skill2Relief — AI-Powered Disaster Response | Built for India 🇮🇳</p>
      </footer>
    </Router>
  );
}
