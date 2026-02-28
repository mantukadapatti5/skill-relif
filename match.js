const express = require('express');
const router = express.Router();
const store = require('../utils/store');
const { matchVolunteers } = require('../utils/matching');

// GET best volunteers for an emergency
router.get('/emergency/:id', (req, res) => {
  const emergency = store.emergencies.find(e => e._id === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Emergency not found' });

  const matched = matchVolunteers(emergency, store.volunteers);
  res.json({ emergency, matches: matched });
});

// POST find matches for ad-hoc request
router.post('/find', (req, res) => {
  const { location, needs, severity } = req.body;
  if (!location) return res.status(400).json({ error: 'Location required' });

  const tempEmergency = { location, needs: needs || [], severity: severity || 'medium' };
  const matched = matchVolunteers(tempEmergency, store.volunteers);
  res.json({ matches: matched });
});

// GET blood donors by blood group
router.get('/blood/:bloodGroup', (req, res) => {
  const donors = store.volunteers
    .filter(v => v.bloodGroup === req.params.bloodGroup && v.availability && v.skills.includes('blood_donor'))
    .map(v => ({ ...v, type: 'blood_donor' }));
  res.json(donors);
});

module.exports = router;
