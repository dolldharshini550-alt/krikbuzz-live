import api from './api';

export const matchService = {
  async getMatches(params = {}) {
    const { data } = await api.get('/matches', { params });
    return data;
  },

  async createMatch(payload) {
    const { data } = await api.post('/matches', payload);
    return data;
  },

  async updateMatch(matchId, payload) {
    const { data } = await api.patch(`/matches/${matchId}`, payload);
    return data;
  },

  async deleteMatch(matchId) {
    const { data } = await api.delete(`/matches/${matchId}`);
    return data;
  },

  async updateMatchStatus(matchId, status) {
    const { data } = await api.patch(`/matches/${matchId}/status`, { status });
    return data;
  },

  async startDemoMatch() {
    const { data } = await api.post('/matches/demo/start');
    return data;
  },

  async stopDemoMatch() {
    const { data } = await api.post('/matches/demo/stop');
    return data;
  },
};
