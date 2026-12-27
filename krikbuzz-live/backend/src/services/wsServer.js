const { WebSocketServer, WebSocket } = require('ws');
const { URL } = require('url');
const { prisma } = require('../config/prisma');
const { computeScorecard } = require('./cricketEngine');

let wss = null;

const sendJson = (ws, payload) => {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
};

const broadcastAll = (payload) => {
  if (!wss) return;
  const serialized = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(serialized);
    }
  });
};

const broadcastOnlineCount = () => {
  if (!wss) return;
  broadcastAll({
    type: 'ONLINE_COUNT',
    onlineUsers: wss.clients.size,
  });
};

const handleClientSync = async (ws, matchId, lastSeq = 0) => {
  if (!Number.isInteger(matchId) || matchId <= 0) return;

  const match = await prisma.match.findUnique({ where: { id: matchId } });
  if (!match) return;

  const [allBalls, missedBalls] = await Promise.all([
    prisma.ball.findMany({
      where: { matchId },
      orderBy: { seq: 'asc' },
    }),
    prisma.ball.findMany({
      where: {
        matchId,
        seq: { gt: Number.isInteger(lastSeq) ? lastSeq : 0 },
      },
      orderBy: { seq: 'asc' },
    }),
  ]);

  const scorecard = computeScorecard(match, allBalls);

  sendJson(ws, {
    type: 'SYNC_STATE',
    matchId,
    missedBalls,
    scorecard,
    onlineUsers: wss ? wss.clients.size : 1,
  });
};

const initWebSocketServer = (httpServer) => {
  if (wss) return wss;

  wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  // HTTP server error handler in server.js reports listen errors like EADDRINUSE cleanly
  wss.on('error', () => {});

  wss.on('connection', async (ws, req) => {
    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    try {
      const parsedUrl = new URL(req.url, 'http://localhost');
      const matchId = Number(parsedUrl.searchParams.get('matchId'));
      const lastSeq = Number(parsedUrl.searchParams.get('lastSeq') || 0);
      ws.subscribedMatchId = Number.isInteger(matchId) && matchId > 0 ? matchId : null;

      if (ws.subscribedMatchId) {
        await handleClientSync(ws, ws.subscribedMatchId, lastSeq);
      }
      broadcastOnlineCount();
    } catch (err) {
      console.error('[WS Connection Error]', err.message);
    }

    ws.on('message', async (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.type === 'SYNC' && msg.matchId) {
          const matchId = Number(msg.matchId);
          const lastSeq = Number(msg.lastSeq || 0);
          ws.subscribedMatchId = matchId;
          await handleClientSync(ws, matchId, lastSeq);
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    ws.on('close', () => {
      broadcastOnlineCount();
    });
  });

  const heartbeat = setInterval(() => {
    if (!wss) return;
    wss.clients.forEach((client) => {
      if (client.isAlive === false) {
        client.terminate();
        return;
      }
      client.isAlive = false;
      client.ping();
    });
  }, 30000);

  wss.on('close', () => clearInterval(heartbeat));

  console.log('WebSocket server initialized at /ws');
  return wss;
};

const broadcastBallUpdate = (matchId, ball, scorecard) => {
  if (!wss) return;
  const message = JSON.stringify({
    type: 'BALL_EVENT',
    matchId,
    ball,
    scorecard,
  });

  wss.clients.forEach((client) => {
    if (
      client.readyState === WebSocket.OPEN &&
      (!client.subscribedMatchId || client.subscribedMatchId === matchId)
    ) {
      client.send(message);
    }
  });
};

const broadcastMatchEvent = (matchId, payload) => {
  if (!wss) return;
  const message = JSON.stringify({ matchId, ...payload });
  wss.clients.forEach((client) => {
    if (
      client.readyState === WebSocket.OPEN &&
      (!client.subscribedMatchId || client.subscribedMatchId === matchId)
    ) {
      client.send(message);
    }
  });
};

const getConnectedClientCount = () => {
  return wss ? wss.clients.size : 0;
};

const closeWebSocketServer = async () => {
  if (!wss) return;
  await new Promise((resolve) => wss.close(resolve));
  wss = null;
};

module.exports = {
  initWebSocketServer,
  broadcastBallUpdate,
  broadcastMatchEvent,
  broadcastAll,
  getConnectedClientCount,
  closeWebSocketServer,
};
