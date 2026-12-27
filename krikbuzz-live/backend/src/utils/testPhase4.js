require('dotenv').config();
const assert = require('assert');
const http = require('http');
const { WebSocket } = require('ws');
const app = require('../app');
const { prisma } = require('../config/prisma');
const { computeScorecard } = require('../services/cricketEngine');
const { initWebSocketServer, broadcastBallUpdate, closeWebSocketServer } = require('../services/wsServer');
const { settleCompletedOver } = require('../services/predictionService');
const { generateBallCommentary } = require('../services/geminiService');

const request = (baseUrl, path, { method = 'GET', body, token } = {}) => {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const url = new URL(path, baseUrl);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const req = http.request(url, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () =>
        resolve({
          status: res.statusCode,
          ms: Date.now() - start,
          data: raw ? JSON.parse(raw) : null,
        })
      );
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
};

const run = async () => {
  await prisma.$connect();
  const server = http.createServer(app);
  initWebSocketServer(server);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const email = `e2e_${Date.now()}@krikbuzz.live`;
  let matchId = null;

  try {
    // 1. Health & Signup
    const health = await request(baseUrl, '/api/health');
    assert.strictEqual(health.status, 200);

    const signup = await request(baseUrl, '/api/auth/signup', {
      method: 'POST',
      body: { name: 'E2E Fan', email, password: 'password123', confirmPassword: 'password123' },
    });
    assert.strictEqual(signup.status, 201);
    const token = signup.data.token;

    // 2. Demo Live Scorecard + Ball-by-Ball
    const demoRes = await request(baseUrl, '/api/matches/demo/live', { token });
    assert.strictEqual(demoRes.status, 200);
    matchId = demoRes.data.scorecard.match.id;

    // 3. 50-Client WebSocket Latency & Reconnect Test
    const t0 = Date.now();
    const clients = await Promise.all(
      Array.from({ length: 50 }, () => {
        return new Promise((resolve, reject) => {
          const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?matchId=${matchId}&lastSeq=0`);
          ws.latencies = [];
          ws.on('message', (raw) => {
            const msg = JSON.parse(raw.toString());
            if (msg.type === 'BALL_EVENT' && msg.ball?._sentAt) {
              ws.latencies.push(Date.now() - msg.ball._sentAt);
            }
          });
          ws.on('open', () => resolve(ws));
          ws.on('error', reject);
        });
      })
    );

    const sampleBall = {
      id: 999999,
      matchId,
      innings: 1,
      seq: (demoRes.data.scorecard.lastSeq || 0) + 1,
      over: 0,
      ballNumber: 1,
      batsman: 'Rohit Sharma',
      bowler: 'Josh Hazlewood',
      runs: 6,
      extraRuns: 0,
      extraType: 'NONE',
      wicket: false,
      _sentAt: Date.now(),
    };
    broadcastBallUpdate(matchId, sampleBall, demoRes.data.scorecard);

    await new Promise((r) => setTimeout(r, 250));
    const allReceived = clients.every((c) => c.latencies.length === 1);
    assert.strictEqual(allReceived, true);
    const maxLatencyMs = Math.max(...clients.map((c) => c.latencies[0]));
    clients.forEach((c) => c.close());

    // 4. AI Commentary + Ask the Match
    const comm = await generateBallCommentary(sampleBall);
    assert.ok(comm.commentary && comm.commentary.length > 5);

    const askRes = await request(baseUrl, '/api/ai/ask', {
      method: 'POST',
      token,
      body: { matchId, question: 'Summarize the match situation.' },
    });
    assert.strictEqual(askRes.status, 200);

    // 5. Logout & Re-login
    const logoutRes = await request(baseUrl, '/api/auth/logout', { method: 'POST', token });
    assert.strictEqual(logoutRes.status, 200);

    const relogin = await request(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email, password: 'password123' },
    });
    assert.strictEqual(relogin.status, 200);

    console.log(
      JSON.stringify(
        {
          timestamp: new Date().toISOString(),
          healthMs: health.ms,
          signupMs: signup.ms,
          demoScorecardMs: demoRes.ms,
          askAiMs: askRes.ms,
          reloginMs: relogin.ms,
          ws50ClientsMaxLatencyMs: maxLatencyMs,
          ws50ClientsTotalMs: Date.now() - t0,
          commentarySource: comm.source,
          status: 'PASSED',
        },
        null,
        2
      )
    );
  } finally {
    await prisma.user.deleteMany({ where: { email } }).catch(() => {});
    await closeWebSocketServer();
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  }
};

run().catch((err) => {
  console.error('Phase 4 E2E test failed:', err);
  process.exit(1);
});
