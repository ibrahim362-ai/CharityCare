import api from '../lib/api';

export const reportService = {
  getAnalytics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/reports/analytics?${queryString}`);
  },

  getDonationReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/reports/donations?${queryString}`);
  },

  getChildrenReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/reports/children?${queryString}`);
  },

  getUserReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/reports/users?${queryString}`);
  },

  exportDonations: async (format = 'csv', params = {}) => {
    const queryString = new URLSearchParams({ format, ...params }).toString();
    const response = await api.get(`/reports/export/donations?${queryString}`, {
      responseType: 'blob',
    });
    return response;
  },

  exportChildren: async (format = 'csv', params = {}) => {
    const queryString = new URLSearchParams({ format, ...params }).toString();
    const response = await api.get(`/reports/export/children?${queryString}`, {
      responseType: 'blob',
    });
    return response;
  },

  exportUsers: async (format = 'csv', params = {}) => {
    const queryString = new URLSearchParams({ format, ...params }).toString();
    const response = await api.get(`/reports/export/users?${queryString}`, {
      responseType: 'blob',
    });
    return response;
  },

  exportDailyReports: async (format = 'csv', params = {}) => {
    const queryString = new URLSearchParams({ format, ...params }).toString();
    const response = await api.get(`/reports/export/daily-reports?${queryString}`, {
      responseType: 'blob',
    });
    return response;
  },
};
