import api from './api';

export const fosterRequestService = {
  // Get all foster requests (Admin only)
  getAllFosterRequests: async (params = {}) => {
    const response = await api.get('/foster-requests', { params });
    return response.data;
  },

  // Get foster requests for current user (Adopters)
  getMyFosterRequests: async (params = {}) => {
    const response = await api.get('/foster-requests/my-requests', { params });
    return response.data;
  },

  // Create a new foster request
  createFosterRequest: async (requestData) => {
    const response = await api.post('/foster-requests', requestData);
    return response.data;
  },

  // Update foster request status (Admin only)
  updateFosterRequestStatus: async (id, statusData) => {
    const response = await api.put(`/foster-requests/${id}/status`, statusData);
    return response.data;
  },

  // Get eligible children for adoption/fostering
  getEligibleChildren: async (params = {}) => {
    const response = await api.get('/foster-requests/eligible-children', { params });
    return response.data;
  },

  // Get foster request by ID
  getFosterRequestById: async (id) => {
    const response = await api.get(`/foster-requests/${id}`);
    return response.data;
  }
};