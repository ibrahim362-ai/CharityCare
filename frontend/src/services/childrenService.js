import api from '../lib/api';

export const childrenService = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/children?${queryString}`);
  },

  getById: async (id) => {
    return api.get(`/children/${id}`);
  },

  create: async (formData) => {
    return api.post('/children', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  update: async (id, formData) => {
    return api.put(`/children/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  delete: async (id) => {
    return api.delete(`/children/${id}`);
  },

  addProgressNote: async (id, note) => {
    return api.post(`/children/${id}/progress-notes`, note);
  },

  getProgressNotes: async (id) => {
    return api.get(`/children/${id}/progress-notes`);
  },
};
