import api from '../lib/api';

// Admin Staff Management APIs
export const staffAPI = {
  // Register new staff
  register: async (staffData) => {
    return api.post('/admin/staff', staffData);
  },

  // Get all staff
  getAll: async (params = {}) => {
    return api.get('/admin/staff', { params });
  },

  // Get staff by ID
  getById: async (id) => {
    return api.get(`/admin/staff/${id}`);
  },

  // Update staff
  update: async (id, staffData) => {
    return api.put(`/admin/staff/${id}`, staffData);
  },

  // Delete staff
  delete: async (id) => {
    return api.delete(`/admin/staff/${id}`);
  },

  // Reset staff password
  resetPassword: async (id) => {
    return api.put(`/admin/staff/${id}/reset-password`, {});
  },

  // Get staff statistics
  getStats: async () => {
    return api.get('/admin/staff/stats');
  }
};

// Staff Authentication APIs (separate from admin, uses different token)
export const staffAuthAPI = {
  // Staff login
  login: async (credentials) => {
    const response = await api.post('/staff/login', credentials);
    if (response.success) {
      // Store staff auth data
      localStorage.setItem('staff-auth', JSON.stringify({
        staff: response.data.staff,
        token: response.data.token,
        refreshToken: response.data.refreshToken
      }));
    }
    return response;
  },

  // Get staff profile
  getProfile: async () => {
    // For staff endpoints, we need to use staff token
    const staffData = localStorage.getItem('staff-auth');
    if (staffData) {
      const { token } = JSON.parse(staffData);
      return api.get('/staff/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    throw new Error('No staff token found');
  },

  // Update staff profile
  updateProfile: async (profileData) => {
    const staffData = localStorage.getItem('staff-auth');
    if (staffData) {
      const { token } = JSON.parse(staffData);
      return api.put('/staff/profile', profileData, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    throw new Error('No staff token found');
  },

  // Change password
  changePassword: async (passwordData) => {
    const staffData = localStorage.getItem('staff-auth');
    if (staffData) {
      const { token } = JSON.parse(staffData);
      return api.put('/staff/password', passwordData, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    throw new Error('No staff token found');
  },

  // Staff logout
  logout: async () => {
    const staffData = localStorage.getItem('staff-auth');
    if (staffData) {
      const { token } = JSON.parse(staffData);
      await api.post('/staff/logout', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    localStorage.removeItem('staff-auth');
  }
};

export default { staffAPI, staffAuthAPI };
