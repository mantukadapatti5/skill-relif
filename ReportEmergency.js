import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { emergencyAPI } from '../api';

const NEEDS = ['medical_help', 'food', 'shelter', 'blood', 'rescue', 'evacuation', 'counseling', 'supplies'];
const TYPES = ['flood', 'fire', 'earthquake', 'accident', 'medical', 'building_collapse', 'cyclone', 'other'];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];

export default function ReportEmergency() {
  const [form, setForm] = useState({
    reportedBy: '', reporterPhone: '', type: '', severity: 'medium',
    needs: [], description: '', address: '', lat: '', lng: '', affectedCount: 1
  });
  const [locating, setLocating] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [createdId, setCreatedId] = useState(null);

  const detectLocation = () => {
    setLocating(true);
    navigator.geolocation?.getCurrentPosition(
      pos => {
        setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }));
        toast.success('📍 Location detected!');
        setLocating(false);
      },
      () => {
        // Demo fallback - Mumbai coords
        setForm(f => ({ ...f, lat: '19.0760', lng: '72.8777', address: 'Mumbai, Maharashtra' }));
        toast('📍 Using demo location (Mumbai)', { icon: '⚠️' });
        setLocating(false);
      }
    );
  };

  const toggleNeed = (need) => {
    setForm(f => ({
      ...f,
      needs: f.needs.includes(need) ? f.needs.filter(n => n !== need) : [...f.needs, need]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.type) return toast.error('Please select emergency type');
    if (!form.lat) return toast.error('Please add location');
    if (form.needs.length === 0) return toast.error('Please select at least one need');

    setLoading(true);
    try {
      const payload = {
        ...form,
        location: { lat: parseFloat(form.lat), lng: parseFloat(form.lng), address: form.address }
      };
      const res = await emergencyAPI.create(payload);
      setCreatedId(res.data._id);
      setSubmitted(true);
      toast.success('🚨 Emergency reported! Help is on the way!');
    } catch (err) {
      toast.error('Failed to submit. Please try again.');
    }
    setLoading(false);
  };

  if (submitted) return (
    <div className="page" style={{ maxWidth: 600 }}>
      <div className="alert alert-success" style={{ padding: '2rem', textAlign: 'center', borderRadius: 'var(--radius)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
        <h2 style={{ marginBottom: '0.5rem' }}>Emergency Reported!</h2>
        <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>Your emergency has been registered. Our AI is matching you with the nearest available volunteers.</p>
        <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Reference ID: <strong style={{ color: 'var(--text)' }}>{createdId}</strong></p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
          <button className="btn btn-primary" onClick={() => { setSubmitted(false); setForm({ reportedBy:'',reporterPhone:'',type:'',severity:'medium',needs:[],description:'',address:'',lat:'',lng:'',affectedCount:1 }); }}>Report Another</button>
          <a href="/emergencies" className="btn btn-secondary">View All Emergencies</a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth: 700 }}>
      <h1 className="page-title">🆘 Report Emergency</h1>
      <p className="page-subtitle">Fill in the details below. Our system will immediately alert nearby volunteers.</p>

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Your Name (Optional)</label>
            <input className="form-input" placeholder="e.g. Rahul Sharma" value={form.reportedBy} onChange={e => setForm(f => ({ ...f, reportedBy: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="form-input" placeholder="10-digit mobile number" value={form.reporterPhone} onChange={e => setForm(f => ({ ...f, reporterPhone: e.target.value }))} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Emergency Type *</label>
            <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} required>
              <option value="">Select type...</option>
              {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1).replace('_', ' ')}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Severity *</label>
            <select className="form-select" value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value }))}>
              {SEVERITIES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">People Affected (approx.)</label>
          <input className="form-input" type="number" min="1" value={form.affectedCount} onChange={e => setForm(f => ({ ...f, affectedCount: parseInt(e.target.value) }))} />
        </div>

        <div className="form-group">
          <label className="form-label">What Help is Needed? * (select all that apply)</label>
          <div className="form-checkboxes">
            {NEEDS.map(need => (
              <label key={need} className="form-checkbox">
                <input type="checkbox" checked={form.needs.includes(need)} onChange={() => toggleNeed(need)} />
                {need.replace('_', ' ')}
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" placeholder="Describe the situation in detail..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        </div>

        <div className="form-group">
          <label className="form-label">Location *</label>
          <button type="button" className="btn btn-secondary" style={{ marginBottom: '0.75rem' }} onClick={detectLocation} disabled={locating}>
            {locating ? '⏳ Detecting...' : '📍 Auto-Detect My Location'}
          </button>
          <input className="form-input" placeholder="Address / Landmark" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} style={{ marginBottom: '0.5rem' }} />
          <div className="form-row">
            <input className="form-input" placeholder="Latitude" value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} />
            <input className="form-input" placeholder="Longitude" value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} />
          </div>
          {form.lat && <div className="alert alert-info" style={{ marginTop: '0.5rem', padding: '0.5rem 1rem' }}>📍 Location set: {form.lat}, {form.lng}</div>}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: '0.5rem', padding: '14px' }}>
          {loading ? '⏳ Submitting...' : '🚨 Report Emergency Now'}
        </button>
      </form>
    </div>
  );
}
