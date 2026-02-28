// Calculate distance between two lat/lng points in km
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// AI Matching: score volunteers for a given emergency
function matchVolunteers(emergency, volunteers) {
  const needToSkill = {
    medical_help: ['doctor', 'nurse', 'first_aid'],
    blood: ['blood_donor'],
    rescue: ['search_rescue', 'swimmer', 'driver'],
    evacuation: ['driver', 'search_rescue'],
    shelter: ['carpenter', 'other'],
    food: ['cook', 'other'],
    counseling: ['counselor'],
    supplies: ['driver', 'other']
  };

  const severityBoost = { low: 0, medium: 1, high: 2, critical: 3 };

  return volunteers
    .filter(v => v.availability)
    .map(v => {
      let score = 0;
      const distance = haversineDistance(
        emergency.location.lat, emergency.location.lng,
        v.location.lat, v.location.lng
      );

      // Proximity score (closer = higher)
      const proximityScore = Math.max(0, 50 - distance * 5);

      // Skill match score
      let skillScore = 0;
      for (const need of emergency.needs) {
        const requiredSkills = needToSkill[need] || [];
        for (const skill of v.skills) {
          if (requiredSkills.includes(skill)) skillScore += 20;
        }
      }

      // Severity bonus
      score = proximityScore + skillScore + severityBoost[emergency.severity] * 5 + v.rating * 2;

      return { ...v, matchScore: Math.round(score), distanceKm: Math.round(distance * 10) / 10 };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);
}

module.exports = { haversineDistance, matchVolunteers };
