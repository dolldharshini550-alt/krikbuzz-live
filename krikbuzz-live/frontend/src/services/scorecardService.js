import api from './api';

export const scorecardService = {
  async getLiveDemoScorecard() {
    const { data } = await api.get('/matches/demo/live');
    return data.scorecard;
  },

  async getMatchScorecard(matchId) {
    const { data } = await api.get(`/matches/${matchId}/scorecard`);
    return data.scorecard;
  },

  async getMissedBalls(matchId, afterSeq = 0) {
    const { data } = await api.get(`/matches/${matchId}/balls`, {
      params: { afterSeq },
    });
    return data.balls || [];
  },

  getWebSocketUrl(matchId, lastSeq = 0) {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    return `${protocol}//${host}/ws?matchId=${matchId}&lastSeq=${lastSeq}`;
  },
};
