const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  reportedBy: { type: String },
  reporterPhone: { type: String },
  type: {
    type: String,
    enum: ['flood', 'fire', 'earthquake', 'accident', 'medical', 'building_collapse', 'cyclone', 'other'],
    required: true
  },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  needs: [{
    type: String,
    enum: ['medical_help', 'food', 'shelter', 'blood', 'rescue', 'evacuation', 'counseling', 'supplies']
  }],
  description: { type: String },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String }
  },
  status: { type: String, enum: ['pending', 'assigned', 'in_progress', 'resolved'], default: 'pending' },
  assignedVolunteers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Volunteer' }],
  affectedCount: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now },
  resolvedAt: { type: Date }
});

module.exports = mongoose.model('Emergency', emergencySchema);
