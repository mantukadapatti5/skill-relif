const express = require('express');
const router = express.Router();
const store = require('../utils/store');

// GET all emergencies
router.get('/', (req, res) => {
  const { status, type } = req.query;
  let result = [...store.emergencies];
  if (status) result = result.filter(e => e.status === status);
  if (type) result = result.filter(e => e.type === type);
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(result);
});

// GET single emergency
router.get('/:id', (req, res) => {
  const emergency = store.emergencies.find(e => e._id === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  res.json(emergency);
});

// POST create emergency
router.post('/', (req, res) => {
  const { reportedBy, reporterPhone, type, severity, needs, description, location, affectedCount } = req.body;
  if (!type || !location) return res.status(400).json({ error: 'Type and location required' });

  const emergency = {
    _id: store.genId(),
    reportedBy: reportedBy || 'Anonymous',
    reporterPhone: reporterPhone || '',
    type,
    severity: severity || 'medium',
    needs: needs || [],
    description: description || '',
    location,
    status: 'pending',
    assignedVolunteers: [],
    affectedCount: affectedCount || 1,
    createdAt: new Date()
  };
  store.emergencies.unshift(emergency);
  res.status(201).json(emergency);
});

// PATCH update status
router.patch('/:id/status', (req, res) => {
  const emergency = store.emergencies.find(e => e._id === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  emergency.status = req.body.status;
  if (req.body.status === 'resolved') emergency.resolvedAt = new Date();
  res.json(emergency);
});

// POST assign volunteer
router.post('/:id/assign', (req, res) => {
  const emergency = store.emergencies.find(e => e._id === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  const { volunteerId } = req.body;
  if (!emergency.assignedVolunteers.includes(volunteerId)) {
    emergency.assignedVolunteers.push(volunteerId);
    emergency.status = 'assigned';
  }
  res.json(emergency);
});

module.exports = router;
