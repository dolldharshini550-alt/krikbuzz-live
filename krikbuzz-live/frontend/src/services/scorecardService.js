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
    const explicitWsUrl = (import.meta.env.VITE_WS_URL || '').trim().replace(/\/+$/, '');
    if (explicitWsUrl) {
      const wsPath = explicitWsUrl.endsWith('/ws') ? explicitWsUrl : `${explicitWsUrl}/ws`;
      return `${wsPath}?matchId=${matchId}&lastSeq=${lastSeq}`;
    }

    const apiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
    if (/^https?:\/\//i.test(apiUrl)) {
      const wsBase = apiUrl
        .replace(/\/api$/i, '')
        .replace(/^https:\/\//i, 'wss://')
        .replace(/^http:\/\//i, 'ws://');
      return `${wsBase}/ws?matchId=${matchId}&lastSeq=${lastSeq}`;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    return `${protocol}//${host}/ws?matchId=${matchId}&lastSeq=${lastSeq}`;
  },
};
