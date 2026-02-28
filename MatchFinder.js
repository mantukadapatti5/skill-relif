import React, { useState, useEffect } from 'react';
import { matchAPI, emergencyAPI } from '../api';
import toast from 'react-hot-toast';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const NEEDS = ['medical_help', 'food', 'shelter', 'blood', 'rescue', 'evacuation', 'counseling', 'supplies'];
const SEV = ['low', 'medium', 'high', 'critical'];

export default function MatchFinder() {
  const [tab, setTab] = useState('emergency');
  const [emergencies, setEmergencies] = useState([]);
  const [selectedEmergency, setSelectedEmergency] = useState('');
  const [matches, setMatches] = useState([]);
  const [bloodGroup, setBloodGroup] = useState('');
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [customForm, setCustomForm] = useState({ lat: '', lng: '', needs: [], severity: 'medium' });

  useEffect(() => {
    emergencyAPI.getAll({ status: 'pending' }).then(r => setEmergencies(r.data)).catch(() => {});
  }, []);

  const findMatchForEmergency = async () => {
    if (!selectedEmergency) return toast.error('Select an emergency');
    setLoading(true);
    try {
      const res = await matchAPI.forEmergency(selectedEmergency);
      setMatches(res.data.matches);
      if (res.data.matches.length === 0) toast('No available volunteers found nearby', { icon: '⚠️' });
      else toast.success(`Found ${res.data.matches.length} matched volunteers!`);
    } catch { toast.error('Matching failed'); }
    setLoading(false);
  };

  const findBloodDonors = async () => {
    if (!bloodGroup) return toast.error('Select a blood group');
    setLoading(true);
    try {
      const res = await matchAPI.findBloodDonors(bloodGroup);
      setDonors(res.data);
      if (res.data.length === 0) toast('No donors found for this blood group', { icon: '⚠️' });
      else toast.success(`Found ${res.data.length} donors for ${bloodGroup}!`);
    } catch { toast.error('Search failed'); }
    setLoading(false);
  };

  const toggleNeed = (n) => setCustomForm(f => ({ ...f, needs: f.needs.includes(n) ? f.needs.filter(x => x !== n) : [...f.needs, n] }));

  const detectLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      pos => { setCustomForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) })); toast.success('Location detected!'); },
      () => { setCustomForm(f => ({ ...f, lat: '19.0760', lng: '72.8777' })); }
    );
  };

  const ScoreBar = ({ score }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
      <div style={{ flex: 1, height: 6, background: 'var(--surface2)', borderRadius: 3 }}>
        <div style={{ width: `${Math.min(score, 100)}%`, height: '100%', background: score > 70 ? 'var(--green)' : score > 40 ? 'var(--orange)' : 'var(--red-light)', borderRadius: 3, transition: 'width 0.5s' }} />
      </div>
      <span style={{ fontSize: '0.75rem', color: 'var(--muted)', width: 30 }}>{score}</span>
    </div>
  );

  const VolunteerCard = ({ v }) => (
    <div className="card" style={{ borderTop: `3px solid ${v.matchScore > 70 ? '#22c55e' : v.matchScore > 40 ? '#f97316' : '#dc2626'}` }}>
      <div className="volunteer-card">
        <div className="v-header">
          <div className="v-avatar">{v.name?.[0]?.toUpperCase() || '?'}</div>
          <div style={{ flex: 1 }}>
            <div className="card-title">{v.name}</div>
            <div className="card-meta">{v.organization || 'Independent Volunteer'}</div>
            {v.matchScore !== undefined && <ScoreBar score={v.matchScore} />}
          </div>
          <div style={{ textAlign: 'right' }}>
            {v.matchScore !== undefined && <div className="match-score">{v.matchScore}</div>}
            {v.distanceKm !== undefined && <div className="distance">{v.distanceKm} km away</div>}
          </div>
        </div>
      </div>
      <div className="tags" style={{ marginTop: '0.75rem' }}>
        {(v.skills || []).map(s => <span key={s} className="tag">{s.replace('_', ' ')}</span>)}
        {v.bloodGroup && <span className="blood-badge">🩸 {v.bloodGroup}</span>}
      </div>
      <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="v-status">
          <div className={`status-dot ${v.availability ? 'dot-available' : 'dot-unavailable'}`} />
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{v.availability ? 'Available Now' : 'Unavailable'}</span>
        </div>
        <a href={`tel:${v.phone}`} className="btn btn-sm btn-primary">📞 Call</a>
      </div>
    </div>
  );

  return (
    <div className="page">
      <h1 className="page-title">🎯 Smart Match Finder</h1>
      <p className="page-subtitle">AI-powered matching system to connect emergencies with the best available volunteers.</p>

      <div className="filters" style={{ marginBottom: '2rem' }}>
        {[['emergency', '🚨 Match for Emergency'], ['blood', '🩸 Find Blood Donors'], ['custom', '🔍 Custom Search']].map(([t, l]) => (
          <button key={t} className={`filter-btn ${tab === t ? 'active' : ''}`} onClick={() => { setTab(t); setMatches([]); setDonors([]); }}>{l}</button>
        ))}
      </div>

      {tab === 'emergency' && (
        <div style={{ maxWidth: 700 }}>
          <div className="form" style={{ marginBottom: '2rem' }}>
            <div className="form-group">
              <label className="form-label">Select Active Emergency</label>
              <select className="form-select" value={selectedEmergency} onChange={e => setSelectedEmergency(e.target.value)}>
                <option value="">Choose an emergency...</option>
                {emergencies.map(e => (
                  <option key={e._id} value={e._id}>
                    [{e.severity?.toUpperCase()}] {e.type?.replace('_',' ')} — {e.location?.address || `${e.location?.lat},${e.location?.lng}`} ({e.needs?.join(', ')})
                  </option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary" onClick={findMatchForEmergency} disabled={loading}>
              {loading ? '⏳ Matching...' : '🤖 Find Best Volunteers (AI Match)'}
            </button>
          </div>
          {matches.length > 0 && (
            <div>
              <div className="section-title">✅ Top {matches.length} Matched Volunteers</div>
              <div className="cards-grid">{matches.map(v => <VolunteerCard key={v._id} v={v} />)}</div>
            </div>
          )}
        </div>
      )}

      {tab === 'blood' && (
        <div style={{ maxWidth: 500 }}>
          <div className="form" style={{ marginBottom: '2rem' }}>
            <div className="form-group">
              <label className="form-label">Required Blood Group</label>
              <select className="form-select" value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}>
                <option value="">Select blood group...</option>
                {BLOOD_GROUPS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" onClick={findBloodDonors} disabled={loading}>
              {loading ? '⏳ Searching...' : '🩸 Find Donors'}
            </button>
          </div>
          {donors.length > 0 && (
            <div>
              <div className="section-title">🩸 Available {bloodGroup} Donors ({donors.length})</div>
              <div className="cards-grid">{donors.map(v => <VolunteerCard key={v._id} v={v} />)}</div>
            </div>
          )}
          {donors.length === 0 && bloodGroup && !loading && <div className="empty"><div className="emoji">😔</div><p>No available {bloodGroup} donors found. Try nearby blood banks.</p></div>}
        </div>
      )}

      {tab === 'custom' && (
        <div style={{ maxWidth: 700 }}>
          <div className="form" style={{ marginBottom: '2rem' }}>
            <div className="form-group">
              <label className="form-label">Your Location</label>
              <button type="button" className="btn btn-secondary btn-sm" onClick={detectLocation} style={{ marginBottom: '0.5rem' }}>📍 Detect Location</button>
              <div className="form-row">
                <input className="form-input" placeholder="Latitude" value={customForm.lat} onChange={e => setCustomForm(f => ({ ...f, lat: e.target.value }))} />
                <input className="form-input" placeholder="Longitude" value={customForm.lng} onChange={e => setCustomForm(f => ({ ...f, lng: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">What do you need?</label>
              <div className="form-checkboxes">
                {NEEDS.map(n => <label key={n} className="form-checkbox"><input type="checkbox" checked={customForm.needs.includes(n)} onChange={() => toggleNeed(n)} /> {n.replace('_', ' ')}</label>)}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Severity</label>
              <select className="form-select" value={customForm.severity} onChange={e => setCustomForm(f => ({ ...f, severity: e.target.value }))}>
                {SEV.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" disabled={loading} onClick={async () => {
              if (!customForm.lat) return toast.error('Add location');
              setLoading(true);
              try {
                const res = await fetch('/api/match/find', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: { lat: parseFloat(customForm.lat), lng: parseFloat(customForm.lng) }, needs: customForm.needs, severity: customForm.severity }) });
                const data = await res.json();
                setMatches(data.matches || []);
                toast.success(`Found ${data.matches?.length || 0} volunteers`);
              } catch { toast.error('Search failed'); }
              setLoading(false);
            }}>
              {loading ? '⏳ Searching...' : '🔍 Find Nearest Help'}
            </button>
          </div>
          {matches.length > 0 && (
            <div>
              <div className="section-title">🎯 Nearest Available Volunteers</div>
              <div className="cards-grid">{matches.map(v => <VolunteerCard key={v._id} v={v} />)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
