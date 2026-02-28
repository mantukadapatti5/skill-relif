// In-memory store for demo/hackathon use when MongoDB is not available
let emergencies = [
  {
    _id: 'e1',
    reportedBy: 'Rahul Sharma',
    reporterPhone: '9876543210',
    type: 'flood',
    severity: 'critical',
    needs: ['rescue', 'medical_help', 'shelter'],
    description: 'Heavy flooding in residential area, 20+ families trapped',
    location: { lat: 19.0760, lng: 72.8777, address: 'Dharavi, Mumbai' },
    status: 'pending',
    affectedCount: 45,
    assignedVolunteers: [],
    createdAt: new Date(Date.now() - 30 * 60000)
  },
  {
    _id: 'e2',
    reportedBy: 'Priya Patel',
    reporterPhone: '9123456780',
    type: 'fire',
    severity: 'high',
    needs: ['medical_help', 'shelter', 'food'],
    description: 'Building fire, residents evacuated, need shelter and medical attention',
    location: { lat: 19.0330, lng: 73.0297, address: 'Navi Mumbai' },
    status: 'in_progress',
    affectedCount: 12,
    assignedVolunteers: [],
    createdAt: new Date(Date.now() - 2 * 60 * 60000)
  },
  {
    _id: 'e3',
    reportedBy: 'Amit Kumar',
    reporterPhone: '9988776655',
    type: 'medical',
    severity: 'high',
    needs: ['blood', 'medical_help'],
    description: 'Road accident, 3 injured, urgent need for O+ blood',
    location: { lat: 28.6139, lng: 77.2090, address: 'Connaught Place, Delhi' },
    status: 'assigned',
    affectedCount: 3,
    assignedVolunteers: [],
    createdAt: new Date(Date.now() - 45 * 60000)
  }
];

let volunteers = [
  {
    _id: 'v1',
    name: 'Dr. Ananya Singh',
    email: 'ananya@email.com',
    phone: '9111222333',
    skills: ['doctor', 'first_aid'],
    bloodGroup: 'O+',
    availability: true,
    location: { lat: 19.0780, lng: 72.8790, address: 'Bandra, Mumbai' },
    organization: 'City Hospital',
    rating: 4.9,
    tasksCompleted: 23,
    createdAt: new Date()
  },
  {
    _id: 'v2',
    name: 'Rajesh Kumar',
    email: 'rajesh@email.com',
    phone: '9222333444',
    skills: ['driver', 'first_aid', 'search_rescue'],
    bloodGroup: 'A+',
    availability: true,
    location: { lat: 19.0730, lng: 72.8760, address: 'Sion, Mumbai' },
    organization: 'NSS Unit VJTI',
    rating: 4.7,
    tasksCompleted: 15,
    createdAt: new Date()
  },
  {
    _id: 'v3',
    name: 'Fatima Begum',
    email: 'fatima@email.com',
    phone: '9333444555',
    skills: ['nurse', 'blood_donor', 'counselor'],
    bloodGroup: 'B+',
    availability: false,
    location: { lat: 19.0820, lng: 72.8810, address: 'Kurla, Mumbai' },
    organization: 'Red Crescent',
    rating: 4.8,
    tasksCompleted: 31,
    createdAt: new Date()
  },
  {
    _id: 'v4',
    name: 'Suresh Nair',
    email: 'suresh@email.com',
    phone: '9444555666',
    skills: ['swimmer', 'search_rescue', 'driver'],
    bloodGroup: 'O-',
    availability: true,
    location: { lat: 19.0700, lng: 72.8750, address: 'Chembur, Mumbai' },
    organization: '',
    rating: 4.6,
    tasksCompleted: 8,
    createdAt: new Date()
  }
];

let idCounter = 100;
const genId = () => `id_${++idCounter}_${Date.now()}`;

module.exports = {
  emergencies,
  volunteers,
  genId
};
