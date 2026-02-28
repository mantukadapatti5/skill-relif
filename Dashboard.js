import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '../api';

const typeEmoji = { flood:'🌊', fire:'🔥', earthquake:'🌍', accident:'🚗', medical:'🏥', building_collapse:'🏚️', cyclone:'🌀', other:'⚠️' };

// Simple map using Leaflet via CDN
function CrisisMap({ heatmapData }) {
  useEffect(() => {
    if (!window.L) return;
    const L = window.L;

    // Cleanup
    const container = document.getElementById('crisisMap');
    if (!container) return;

    // Remove existing map
    if (container._leaflet_id) {
      container._leaflet_id = null;
      container.innerHTML = '';
    }

    const map = L.map('crisisMap').setView([20.5937, 78.9629], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    const colors = { critical: '#dc2626', high: '#f97316', medium: '#eab308', low: '#22c55e' };

    heatmapData.forEach(point => {
      const color = colors[point.severity] || '#3b82f6';
      const marker = L.circleMarker([point.lat, point.lng], {
        radius: point.severity === 'critical' ? 14 : point.severity === 'high' ? 10 : 8,
        fillColor: color, color: color, weight: 2, opacity: 0.9, fillOpacity: 0.6
      });
      marker.bindPopup(`
        <div style="min-width:200px">
          <strong>${typeEmoji[point.type] || '⚠️'} ${point.type?.toUpperCase()}</strong><br/>
          <span style="color:${color};font-weight:600">${point.severity?.toUpperCase()}</span> · ${point.status}<br/>
          📍 ${point.address || 'Location'}
        </div>
      `);
      marker.addTo(map);
    });

    return () => map.remove();
  }, [heatmapData]);

  return <div id="crisisMap" className="map-container" />;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [leafletLoaded, setLeafletLoaded] = useState(!!window.L);

  useEffect(() => {
    dashboardAPI.getStats().then(r => { setStats(r.data); setLoading(false); }).catch(() => setLoading(false));

    if (!window.L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => setLeafletLoaded(true);
      document.head.appendChild(script);
    }
  }, []);

  if (loading) return <div className="page"><div className="loading">⏳ Loading dashboard...</div></div>;
  if (!stats) return <div className="page"><div className="alert alert-error">Failed to load stats</div></div>;

  const statCards = [
    { icon: '🚨', label: 'Total Emergencies', value: stats.totalEmergencies, cls: 'red-value' },
    { icon: '⏳', label: 'Pending', value: stats.pending, cls: 'orange-value' },
    { icon: '🔧', label: 'In Progress', value: stats.inProgress, cls: 'blue-value' },
    { icon: '✅', label: 'Resolved', value: stats.resolved, cls: 'green-value' },
    { icon: '🙋', label: 'Volunteers', value: stats.totalVolunteers, cls: '' },
    { icon: '✅', label: 'Available Now', value: stats.availableVolunteers, cls: 'green-value' },
    { icon: '👥', label: 'People Affected', value: stats.totalAffected, cls: 'red-value' },
    { icon: '📊', label: 'Response Rate', value: stats.totalEmergencies > 0 ? Math.round((stats.resolved / stats.totalEmergencies) * 100) + '%' : '0%', cls: 'green-value' },
  ];

  return (
    <div className="page">
      <h1 className="page-title">📊 Crisis Command Dashboard</h1>
      <p className="page-subtitle">Real-time overview for administrators, NGOs, and district coordinators.</p>

      {/* Stats Grid */}
      <div className="dashboard-grid">
        {statCards.map(s => (
          <div key={s.label} className="stat-card">
            <div className="icon">{s.icon}</div>
            <div className={`value ${s.cls}`}>{s.value}</div>
            <div className="label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Heatmap */}
      <div className="section">
        <div className="section-title">🗺️ Crisis Heatmap</div>
        <div className="legend">
          {[['critical', '#dc2626'], ['high', '#f97316'], ['medium', '#eab308'], ['low', '#22c55e']].map(([sev, col]) => (
            <div key={sev} className="legend-item">
              <div className="legend-dot" style={{ background: col }} />
              {sev.charAt(0).toUpperCase() + sev.slice(1)}
            </div>
          ))}
        </div>
        {leafletLoaded ? <CrisisMap heatmapData={stats.heatmapData} /> : <div className="loading">Loading map...</div>}
      </div>

      {/* By Type & Severity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card">
          <div className="section-title" style={{ marginBottom: '1rem' }}>By Emergency Type</div>
          {Object.entries(stats.byType).map(([type, count]) => (
            <div key={type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              <span>{typeEmoji[type] || '⚠️'} {type.replace('_', ' ')}</span>
              <strong style={{ color: 'var(--red-light)' }}>{count}</strong>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="section-title" style={{ marginBottom: '1rem' }}>By Severity</div>
          {Object.entries(stats.bySeverity).map(([sev, count]) => (
            <div key={sev} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              <span className={`badge badge-${sev}`}>{sev}</span>
              <strong>{count}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Emergencies Table */}
      <div className="section">
        <div className="section-title">🕐 Recent Emergencies</div>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'var(--surface2)' }}>
                {['Type', 'Severity', 'Location', 'Needs', 'Status', 'Time'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', color: 'var(--muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(stats.recentEmergencies || []).map((e, i) => (
                <tr key={e._id} style={{ borderTop: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                  <td style={{ padding: '10px 14px' }}>{typeEmoji[e.type]} {e.type?.replace('_', ' ')}</td>
                  <td style={{ padding: '10px 14px' }}><span className={`badge badge-${e.severity}`}>{e.severity}</span></td>
                  <td style={{ padding: '10px 14px', color: 'var(--muted)' }}>{e.location?.address || `${e.location?.lat?.toFixed(2)},${e.location?.lng?.toFixed(2)}`}</td>
                  <td style={{ padding: '10px 14px', color: 'var(--muted)' }}>{(e.needs || []).slice(0, 2).join(', ')}</td>
                  <td style={{ padding: '10px 14px' }}><span className={`badge badge-${e.status}`}>{e.status?.replace('_', ' ')}</span></td>
                  <td style={{ padding: '10px 14px', color: 'var(--muted)' }}>{new Date(e.createdAt).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
