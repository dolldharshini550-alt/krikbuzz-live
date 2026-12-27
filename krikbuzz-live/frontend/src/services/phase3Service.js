import api from './api';

export const phase3Service = {
  async getMatchPredictions(matchId) {
    const { data } = await api.get(`/predictions/${matchId}`);
    return data;
  },

  async submitPrediction(payload) {
    const { data } = await api.post('/predictions', payload);
    return data;
  },

  async getLeaderboard() {
    const { data } = await api.get('/predictions/leaderboard');
    return data.leaderboard || [];
  },

  async getChatMessages(matchId, { beforeId = null, limit = 20 } = {}) {
    const params = { limit };
    if (beforeId) params.beforeId = beforeId;
    const { data } = await api.get(`/chat/${matchId}`, { params });
    return data;
  },

  async postChatMessage(matchId, message) {
    const { data } = await api.post(`/chat/${matchId}`, { message });
    return data.chatMessage;
  },

  async askCricketAI(matchId, question) {
    const { data } = await api.post('/ai/ask', { matchId, question });
    return data;
  },
};
