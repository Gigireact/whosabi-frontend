import api, { unwrap } from './api';

// Only endpoints confirmed to exist on the backend are used here.
export const authService = {
  register: (payload) => api.post('/auth/register', payload).then(unwrap),
  verifyEmail: (payload) => api.post('/auth/verify-email', payload).then(unwrap),
  login: (payload) => api.post('/auth/login', payload).then(unwrap),
};

export const providerService = {
  getProfile: () => api.get('/providers/profile').then(unwrap),
  createProfile: (payload) => api.post('/providers/profile', payload).then(unwrap),
  updateProfile: (payload) => api.patch('/providers/profile', payload).then(unwrap),
};

export const serviceCatalog = {
  list: (params) => api.get('/services', { params }).then(unwrap),
};
