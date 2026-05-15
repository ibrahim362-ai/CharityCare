import api from '../lib/api';

export const userService = {
  getProfile: async () => {
    return api.get('/users/profile');
  },

  getStaffProfileByUsername: async (username) => {
    return api.get(`/users/staff/username/${username}`);
  },

  updateProfile: async (formData) => {
    return api.put('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/users?${queryString}`);
  },

  create: async (userData) => {
    return api.post('/users', userData);
  },

  update: async (id, userData) => {
    return api.put(`/users/${id}`, userData);
  },

  getById: async (id) => {
    return api.get(`/users/${id}`);
  },

  approveUser: async (id) => {
    return api.put(`/users/${id}/approve`);
  },

  rejectUser: async (id) => {
    return api.put(`/users/${id}/reject`);
  },

  updateRole: async (id, role) => {
    return api.put(`/users/${id}/role`, { role });
  },

  deleteUser: async (id) => {
    return api.delete(`/users/${id}`);
  },

  enable2FA: async () => {
    return api.post('/users/2fa/enable');
  },

  verify2FA: async (code) => {
    return api.post('/users/2fa/verify', { code });
  },

  disable2FA: async () => {
    return api.post('/users/2fa/disable');
  },
};
