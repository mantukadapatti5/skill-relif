const express = require('express');
const router = express.Router();
const store = require('../utils/store');

// GET all volunteers
router.get('/', (req, res) => {
  const { skill, available, bloodGroup } = req.query;
  let result = [...store.volunteers];
  if (skill) result = result.filter(v => v.skills.includes(skill));
  if (available === 'true') result = result.filter(v => v.availability);
  if (bloodGroup) result = result.filter(v => v.bloodGroup === bloodGroup);
  res.json(result);
});

// GET single volunteer
router.get('/:id', (req, res) => {
  const volunteer = store.volunteers.find(v => v._id === req.params.id);
  if (!volunteer) return res.status(404).json({ error: 'Not found' });
  res.json(volunteer);
});

// POST register volunteer
router.post('/', (req, res) => {
  const { name, email, phone, skills, bloodGroup, location, organization } = req.body;
  if (!name || !phone || !location) return res.status(400).json({ error: 'Name, phone, location required' });

  const volunteer = {
    _id: store.genId(),
    name,
    email: email || '',
    phone,
    skills: skills || [],
    bloodGroup: bloodGroup || '',
    availability: true,
    location,
    organization: organization || '',
    rating: 5,
    tasksCompleted: 0,
    createdAt: new Date()
  };
  store.volunteers.push(volunteer);
  res.status(201).json(volunteer);
});

// PATCH toggle availability
router.patch('/:id/availability', (req, res) => {
  const volunteer = store.volunteers.find(v => v._id === req.params.id);
  if (!volunteer) return res.status(404).json({ error: 'Not found' });
  volunteer.availability = req.body.availability !== undefined ? req.body.availability : !volunteer.availability;
  res.json(volunteer);
});

module.exports = router;
