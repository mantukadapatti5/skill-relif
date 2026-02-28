import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
};

export const emergencyAPI = {
  getAll: (params) => API.get('/emergency', { params }),
  getById: (id) => API.get(`/emergency/${id}`),
  create: (data) => API.post('/emergency', data),
  updateStatus: (id, status) => API.patch(`/emergency/${id}/status`, { status }),
  assignVolunteer: (id, volunteerId) => API.post(`/emergency/${id}/assign`, { volunteerId }),
};

export const volunteerAPI = {
  getAll: (params) => API.get('/volunteer', { params }),
  register: (data) => API.post('/volunteer', data),
  toggleAvailability: (id) => API.patch(`/volunteer/${id}/availability`),
};

export const matchAPI = {
  forEmergency: (id) => API.get(`/match/emergency/${id}`),
  findBloodDonors: (bloodGroup) => API.get(`/match/blood/${bloodGroup}`),
};

export const dashboardAPI = {
  getStats: () => API.get('/dashboard/stats'),
};

export default API;
