import api from '../lib/api';

const donorService = {
  // Get all donors
  getDonors: async (params = {}) => {
    const response = await api.get('/donors', { params });
    return response.data;
  },

  // Get donor statistics
  getStatistics: async () => {
    const response = await api.get('/donors/statistics');
    return response.data;
  },

  // Get single donor by ID
  getDonorById: async (id) => {
    const response = await api.get(`/donors/${id}`);
    return response.data;
  },
};

export default donorService;
