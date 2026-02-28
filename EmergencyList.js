import React, { useEffect, useState } from 'react';
import { emergencyAPI } from '../api';
import toast from 'react-hot-toast';

const typeEmoji = { flood:'🌊', fire:'🔥', earthquake:'🌍', accident:'🚗', medical:'🏥', building_collapse:'🏚️', cyclone:'🌀', other:'⚠️' };
const statusOptions = ['pending', 'assigned', 'in_progress', 'resolved'];

export default function EmergencyList() {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchEmergencies();
    const interval = setInterval(fetchEmergencies, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchEmergencies = async () => {
    try {
      const res = await emergencyAPI.getAll();
      setEmergencies(res.data);
    } catch (err) {
      toast.error('Failed to load emergencies');
    }
    setLoading(false);
  };

  const updateStatus = async (id, status) => {
    try {
      await emergencyAPI.updateStatus(id, status);
      toast.success(`Status updated to: ${status}`);
      fetchEmergencies();
    } catch {
      toast.error('Update failed');
    }
  };

  const filtered = filter === 'all' ? emergencies : emergencies.filter(e => e.status === filter);

  return (
    <div className="page">
      <h1 className="page-title">📋 Active Emergency Alerts</h1>
      <p className="page-subtitle">Live feed of all reported emergencies — refreshes every 30 seconds</p>

      <div className="filters">
        <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All ({emergencies.length})</button>
        {statusOptions.map(s => (
          <button key={s} className={`filter-btn ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ')} ({emergencies.filter(e => e.status === s).length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">⏳ Loading emergencies...</div>
      ) : filtered.length === 0 ? (
        <div className="empty"><div className="emoji">✅</div><p>No {filter === 'all' ? '' : filter} emergencies right now.</p></div>
      ) : (
        <div className="cards-grid">
          {filtered.map(e => (
            <div key={e._id} className={`card emergency-card ${e.severity}`}>
              <div className="card-header">
                <div>
                  <div className="card-title">{typeEmoji[e.type] || '⚠️'} {e.type?.charAt(0).toUpperCase() + e.type?.slice(1).replace('_', ' ')}</div>
                  <div className="card-meta">Reported by: {e.reportedBy || 'Anonymous'} {e.reporterPhone && `• ${e.reporterPhone}`}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <span className={`badge badge-${e.severity}`}>{e.severity}</span>
                  <span className={`badge badge-${e.status}`}>{e.status?.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="card-location">📍 {e.location?.address || `${e.location?.lat}, ${e.location?.lng}`}</div>

              {e.description && <div className="card-description">{e.description}</div>}

              <div className="tags">
                {(e.needs || []).map(n => <span key={n} className="tag">{n.replace('_', ' ')}</span>)}
              </div>

              <div className="card-footer">
                <span className="affected-count">👥 {e.affectedCount} affected · {new Date(e.createdAt).toLocaleTimeString()}</span>
                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '4px 8px', fontSize: '0.75rem' }}
                  value={e.status}
                  onChange={ev => updateStatus(e._id, ev.target.value)}
                >
                  {statusOptions.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>

              {e.assignedVolunteers?.length > 0 && (
                <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
                  ✅ {e.assignedVolunteers.length} volunteer(s) assigned
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
