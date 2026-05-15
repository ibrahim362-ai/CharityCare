import api from '../lib/api';

export const contentService = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/content?${queryString}`);
  },

  getById: async (id) => {
    return api.get(`/content/${id}`);
  },

  getBySlug: async (slug) => {
    return api.get(`/content/${slug}`);
  },

  create: async (formData) => {
    return api.post('/content', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  update: async (id, formData) => {
    return api.put(`/content/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  delete: async (id) => {
    return api.delete(`/content/${id}`);
  },

  publish: async (id) => {
    return api.put(`/content/${id}/publish`);
  },

  unpublish: async (id) => {
    return api.put(`/content/${id}/unpublish`);
  },
};
