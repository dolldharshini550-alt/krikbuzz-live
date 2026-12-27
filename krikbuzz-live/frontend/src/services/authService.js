import api from './api';

export const authService = {
  async checkHealth() {
    const { data } = await api.get('/health');
    return data;
  },

  async signup(payload) {
    const { data } = await api.post('/auth/signup', payload);
    return data;
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },

  async googleLogin(idToken) {
    const { data } = await api.post('/auth/google', { idToken });
    return data;
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data;
  },

  async updateProfile(payload) {
    const { data } = await api.patch('/auth/profile', payload);
    return data;
  },

  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
  },

  async getFanOverview() {
    const { data } = await api.get('/dashboard/fan');
    return data;
  },

  async getAdminOverview() {
    const { data } = await api.get('/dashboard/admin');
    return data;
  },

  async updateUserRole(userId, role) {
    const { data } = await api.patch(`/dashboard/admin/users/${userId}/role`, { role });
    return data;
  },

  async deleteUser(userId) {
    const { data } = await api.delete(`/dashboard/admin/users/${userId}`);
    return data;
  },
};
