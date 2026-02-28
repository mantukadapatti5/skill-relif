import React, { useState } from 'react';
import { volunteerAPI } from '../api';
import toast from 'react-hot-toast';

const SKILLS = ['doctor', 'nurse', 'driver', 'swimmer', 'electrician', 'carpenter', 'first_aid', 'search_rescue', 'blood_donor', 'cook', 'translator', 'counselor', 'other'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function VolunteerRegister() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', skills: [], bloodGroup: '', organization: '', address: '', lat: '', lng: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const toggleSkill = (s) => setForm(f => ({ ...f, skills: f.skills.includes(s) ? f.skills.filter(x => x !== s) : [...f.skills, s] }));

  const detectLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      pos => {
        setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }));
        toast.success('📍 Location detected!');
      },
      () => {
        setForm(f => ({ ...f, lat: '19.0760', lng: '72.8777', address: 'Mumbai, Maharashtra' }));
        toast('Using demo location', { icon: '⚠️' });
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return toast.error('Name and phone are required');
    if (form.skills.length === 0) return toast.error('Select at least one skill');
    if (!form.lat) return toast.error('Please add your location');

    setLoading(true);
    try {
      await volunteerAPI.register({
        ...form,
        location: { lat: parseFloat(form.lat), lng: parseFloat(form.lng), address: form.address }
      });
      setSuccess(true);
      toast.success('🎉 You\'re registered as a volunteer!');
    } catch {
      toast.error('Registration failed. Try again.');
    }
    setLoading(false);
  };

  if (success) return (
    <div className="page" style={{ maxWidth: 600 }}>
      <div className="alert alert-success" style={{ padding: '2rem', textAlign: 'center', borderRadius: 'var(--radius)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🙌</div>
        <h2>Thank You, {form.name}!</h2>
        <p style={{ color: 'var(--muted)', marginTop: '0.5rem' }}>You're now registered as a volunteer. You'll be notified when someone near you needs your skills.</p>
        <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => { setSuccess(false); setForm({ name:'',email:'',phone:'',skills:[],bloodGroup:'',organization:'',address:'',lat:'',lng:'' }); }}>Register Another</button>
      </div>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth: 700 }}>
      <h1 className="page-title">🙋 Volunteer Registration</h1>
      <p className="page-subtitle">Register your skills and be ready to help when your community needs you.</p>

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-input" placeholder="Your full name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <input className="form-input" placeholder="10-digit mobile" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Organization / College</label>
            <input className="form-input" placeholder="NSS, Red Cross, Hospital..." value={form.organization} onChange={e => setForm(f => ({ ...f, organization: e.target.value }))} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Your Skills * (select all that apply)</label>
          <div className="form-checkboxes">
            {SKILLS.map(s => (
              <label key={s} className="form-checkbox">
                <input type="checkbox" checked={form.skills.includes(s)} onChange={() => toggleSkill(s)} />
                {s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ')}
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Blood Group</label>
          <select className="form-select" value={form.bloodGroup} onChange={e => setForm(f => ({ ...f, bloodGroup: e.target.value }))}>
            <option value="">Not a donor / Don't know</option>
            {BLOOD_GROUPS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Your Location *</label>
          <button type="button" className="btn btn-secondary" onClick={detectLocation} style={{ marginBottom: '0.75rem' }}>
            📍 Auto-Detect Location
          </button>
          <input className="form-input" placeholder="Area / Locality" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} style={{ marginBottom: '0.5rem' }} />
          <div className="form-row">
            <input className="form-input" placeholder="Latitude" value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} />
            <input className="form-input" placeholder="Longitude" value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} />
          </div>
          {form.lat && <div className="alert alert-info" style={{ marginTop: '0.5rem', padding: '0.5rem 1rem' }}>📍 {form.lat}, {form.lng}</div>}
        </div>

        <button type="submit" className="btn btn-success btn-block" disabled={loading} style={{ padding: '14px' }}>
          {loading ? '⏳ Registering...' : '🙋 Register as Volunteer'}
        </button>
      </form>
    </div>
  );
}
