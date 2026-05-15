import api from '../lib/api';

export const donationService = {
  create: async (data) => {
    return api.post('/donations', data);
  },

  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/donations?${queryString}`);
  },

  getMyDonations: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/donations/my-donations?${queryString}`);
  },

  getById: async (id) => {
    return api.get(`/donations/${id}`);
  },

  getStatistics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/donations/statistics?${queryString}`);
  },

  confirmPayment: async (id, paymentData) => {
    return api.post(`/donations/${id}/confirm`, paymentData);
  },

  cancelRecurring: async (id) => {
    return api.post(`/donations/${id}/cancel-recurring`);
  },
};
