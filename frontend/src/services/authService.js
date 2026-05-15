import api from '../lib/api';

export const authService = {
  register: async (data) => {
    return api.post('/auth/register', data);
  },

  login: async (credentials) => {
    const identifier = credentials?.identifier?.trim() || credentials?.email?.trim() || '';
    return api.post('/auth/login', {
      ...credentials,
      identifier,
      // Backward compatibility for backends that still validate email-only login
      email: identifier.includes('@') ? identifier : credentials?.email || '',
    });
  },

  logout: async () => {
    return api.post('/auth/logout');
  },

  forgotPassword: async (email) => {
    return api.post('/auth/request-password-reset', { email });
  },

  resetPassword: async (token, password) => {
    return api.post('/auth/reset-password', { token, password });
  },

  verifyEmail: async (token) => {
    return api.get(`/auth/verify-email/${token}`);
  },

  refreshToken: async (refreshToken) => {
    return api.post('/auth/refresh-token', { refreshToken });
  },
};
