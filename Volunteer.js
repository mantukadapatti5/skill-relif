const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  skills: [{
    type: String,
    enum: ['doctor', 'nurse', 'driver', 'swimmer', 'electrician', 'carpenter',
           'first_aid', 'search_rescue', 'blood_donor', 'cook', 'translator', 'counselor', 'other']
  }],
  bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', ''] },
  availability: { type: Boolean, default: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String }
  },
  organization: { type: String },
  verificationId: { type: String },
  rating: { type: Number, default: 5 },
  tasksCompleted: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Volunteer', volunteerSchema);
