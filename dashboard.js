const express = require('express');
const router = express.Router();
const store = require('../utils/store');

router.get('/stats', (req, res) => {
  const emergencies = store.emergencies;
  const volunteers = store.volunteers;

  const stats = {
    totalEmergencies: emergencies.length,
    pending: emergencies.filter(e => e.status === 'pending').length,
    inProgress: emergencies.filter(e => e.status === 'in_progress' || e.status === 'assigned').length,
    resolved: emergencies.filter(e => e.status === 'resolved').length,
    totalVolunteers: volunteers.length,
    availableVolunteers: volunteers.filter(v => v.availability).length,
    totalAffected: emergencies.reduce((sum, e) => sum + (e.affectedCount || 0), 0),
    byType: {},
    bySeverity: {},
    recentEmergencies: emergencies.slice(0, 5),
    heatmapData: emergencies.map(e => ({
      lat: e.location.lat,
      lng: e.location.lng,
      severity: e.severity,
      type: e.type,
      status: e.status,
      address: e.location.address
    }))
  };

  // Count by type
  emergencies.forEach(e => {
    stats.byType[e.type] = (stats.byType[e.type] || 0) + 1;
    stats.bySeverity[e.severity] = (stats.bySeverity[e.severity] || 0) + 1;
  });

  res.json(stats);
});

module.exports = router;
