import api from '../lib/api';

export const notificationService = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/notifications?${queryString}`);
  },

  markAsRead: async (id) => {
    return api.put(`/notifications/${id}/read`);
  },

  markAllAsRead: async () => {
    return api.put('/notifications/read-all');
  },

  delete: async (id) => {
    return api.delete(`/notifications/${id}`);
  },

  send: async (data) => {
    return api.post('/notifications/send', data);
  },

  getUnreadCount: async () => {
    return api.get('/notifications/unread-count');
  },
};
