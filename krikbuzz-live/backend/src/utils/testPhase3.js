require('dotenv').config();
const assert = require('assert');
const http = require('http');
const app = require('../app');
const { prisma } = require('../config/prisma');
const { signAccessToken } = require('../services/tokenService');
const { settleCompletedOver, getOverPredictionContext } = require('../services/predictionService');
const { computeScorecard } = require('../services/cricketEngine');
const { resetChatRateLimits } = require('../controllers/chatController');

const request = (baseUrl, path, { method = 'GET', body, token } = {}) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const req = http.request(url, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => resolve({ status: res.statusCode, data: raw ? JSON.parse(raw) : null }));
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
};

const run = async () => {
  await prisma.$connect();
  resetChatRateLimits();

  const fanA = await prisma.user.create({
    data: {
      name: 'Phase3 Fan A',
      email: `p3_a_${Date.now()}@krikbuzz.live`,
      password: 'hashed_dummy_password',
      role: 'FAN',
    },
  });
  const fanB = await prisma.user.create({
    data: {
      name: 'Phase3 Fan B',
      email: `p3_b_${Date.now()}@krikbuzz.live`,
      password: 'hashed_dummy_password',
      role: 'FAN',
    },
  });

  const tokenA = signAccessToken(fanA);
  const tokenB = signAccessToken(fanB);

  const match = await prisma.match.create({
    data: {
      teamA: 'India',
      teamB: 'Australia',
      venue: 'Phase 3 Arena',
      status: 'LIVE',
      oversLimit: 5,
      playersPerSide: 6,
      isDemo: false,
    },
  });

  // Bowl 1 ball in over 0 so Over 0 is locked and Over 1 is open
  await prisma.ball.create({
    data: {
      matchId: match.id,
      innings: 1,
      seq: 1,
      over: 0,
      ballNumber: 1,
      batsman: 'Rohit Sharma',
      bowler: 'Josh Hazlewood',
      runs: 4,
    },
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Locked over rejection (Over 0 already started)
    const lockedRes = await request(baseUrl, '/api/predictions', {
      method: 'POST',
      token: tokenA,
      body: { matchId: match.id, innings: 1, over: 0, bucket: '6-10' },
    });
    assert.strictEqual(lockedRes.status, 400);
    console.log('✓ 1. Locked over prediction rejected (400)');

    // 2. Submit valid prediction for Over 1 & duplicate prevention (409)
    const predA = await request(baseUrl, '/api/predictions', {
      method: 'POST',
      token: tokenA,
      body: { matchId: match.id, innings: 1, over: 1, bucket: '6-10' },
    });
    assert.strictEqual(predA.status, 201);

    const predB = await request(baseUrl, '/api/predictions', {
      method: 'POST',
      token: tokenB,
      body: { matchId: match.id, innings: 1, over: 1, bucket: '11+' },
    });
    assert.strictEqual(predB.status, 201);
    assert.strictEqual(predB.data.stats.totalPredictions, 2);

    const dupPred = await request(baseUrl, '/api/predictions', {
      method: 'POST',
      token: tokenA,
      body: { matchId: match.id, innings: 1, over: 1, bucket: '0-5' },
    });
    assert.strictEqual(dupPred.status, 409);
    console.log('✓ 2. Prediction submission, distribution & duplicate rejection (409)');

    // 3. Over settlement & duplicate settlement prevention + Leaderboard
    const s1 = await settleCompletedOver({
      matchId: match.id,
      innings: 1,
      completedOver: 1,
      overRuns: 8, // 6-10 bucket wins
    });
    assert.strictEqual(s1.winningBucket, '6-10');
    assert.strictEqual(s1.settledCount, 2);

    const s2 = await settleCompletedOver({
      matchId: match.id,
      innings: 1,
      completedOver: 1,
      overRuns: 8,
    });
    assert.strictEqual(s2.settledCount, 0); // Duplicate point award prevented

    const lb = await request(baseUrl, '/api/predictions/leaderboard');
    assert.strictEqual(lb.status, 200);
    const rowA = lb.data.leaderboard.find((r) => r.userId === fanA.id);
    const rowB = lb.data.leaderboard.find((r) => r.userId === fanB.id);
    assert.strictEqual(rowA.totalPoints, 10);
    assert.strictEqual(rowA.accuracy, 100);
    assert.strictEqual(rowB.totalPoints, 0);
    console.log('✓ 3. Over settlement, duplicate-award prevention & leaderboard');

    // 4. Chat moderation (blocks abusive, allows normal cricket chat) & empty check
    const emptyChat = await request(baseUrl, `/api/chat/${match.id}`, {
      method: 'POST',
      token: tokenA,
      body: { message: '   ' },
    });
    assert.strictEqual(emptyChat.status, 400);

    const toxicChat = await request(baseUrl, `/api/chat/${match.id}`, {
      method: 'POST',
      token: tokenB,
      body: { message: 'You are a stupid fuck idiot' },
    });
    assert.strictEqual(toxicChat.status, 400);
    assert.strictEqual(toxicChat.data.moderated, true);

    // 5. Rate limit: 5 messages allowed in 10s, 6th rejected with 429
    for (let i = 1; i <= 5; i++) {
      const okMsg = await request(baseUrl, `/api/chat/${match.id}`, {
        method: 'POST',
        token: tokenA,
        body: { message: `What a brilliant shot number ${i}!` },
      });
      assert.strictEqual(okMsg.status, 201);
    }
    const rateLimited = await request(baseUrl, `/api/chat/${match.id}`, {
      method: 'POST',
      token: tokenA,
      body: { message: 'Message 6 should be rate limited!' },
    });
    assert.strictEqual(rateLimited.status, 429);

    // Pagination check
    const chatPage1 = await request(baseUrl, `/api/chat/${match.id}?limit=3`, { token: tokenA });
    assert.strictEqual(chatPage1.status, 200);
    assert.strictEqual(chatPage1.data.messages.length, 3);
    assert.strictEqual(chatPage1.data.hasMore, true);
    console.log('✓ 4 & 5. AI chat moderation, pagination & 5/10s rate limiting');

    // 6. Cricket AI Assistant
    const aiRes = await request(baseUrl, '/api/ai/ask', {
      method: 'POST',
      token: tokenA,
      body: { matchId: match.id, question: 'What is the current score?' },
    });
    assert.strictEqual(aiRes.status, 200);
    assert.ok(aiRes.data.answer && aiRes.data.answer.length > 10);
    console.log('✓ 6. Cricket AI Assistant endpoint');

    // 7. Wide/No-Ball start detection, Innings 2 opening & Final-Over lockReason
    const dummyMatch = {
      id: 8888,
      teamA: 'India',
      teamB: 'Australia',
      venue: 'Test',
      status: 'LIVE',
      oversLimit: 2,
      playersPerSide: 6,
    };

    // Start of Innings 1 (0 balls): Over 1 (index 0) is OPEN
    let balls = [];
    let ctx = getOverPredictionContext(computeScorecard(dummyMatch, balls), balls);
    assert.strictEqual(ctx.innings, 1);
    assert.strictEqual(ctx.targetOver, 0);
    assert.strictEqual(ctx.isLocked, false);

    // Wide at start of Over 1: Over 1 is now LOCKED, Over 2 (index 1) is OPEN
    balls = [
      { seq: 1, innings: 1, over: 0, ballNumber: 1, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 0, extraRuns: 1, extraType: 'WIDE', wicket: false },
    ];
    ctx = getOverPredictionContext(computeScorecard(dummyMatch, balls), balls);
    assert.strictEqual(ctx.targetOver, 1);
    assert.strictEqual(ctx.isLocked, false);

    // Complete Innings 1 (12 legal balls across 2 overs): Innings 2 Over 1 (index 0) opens!
    balls = Array.from({ length: 12 }, (_, i) => ({
      seq: i + 1,
      innings: 1,
      over: Math.floor(i / 6),
      ballNumber: (i % 6) + 1,
      batsman: 'Rohit Sharma',
      bowler: 'Josh Hazlewood',
      runs: 1,
      extraRuns: 0,
      extraType: 'NONE',
      wicket: false,
    }));
    ctx = getOverPredictionContext(computeScorecard(dummyMatch, balls), balls);
    assert.strictEqual(ctx.innings, 2);
    assert.strictEqual(ctx.targetOver, 0);
    assert.strictEqual(ctx.isLocked, false);

    // Start final over of Innings 2 (Over 2, index 1): LOCKED with clear lockReason
    balls.push({
      seq: 13,
      innings: 2,
      over: 1,
      ballNumber: 1,
      batsman: 'Travis Head',
      bowler: 'Arshdeep Singh',
      runs: 1,
      extraRuns: 0,
      extraType: 'NONE',
      wicket: false,
    });
    // Also include 6 legal balls in Innings 2 Over 0 so currentOverIndex = 1
    const inn2Over0 = Array.from({ length: 6 }, (_, i) => ({
      seq: 13 + i,
      innings: 2,
      over: 0,
      ballNumber: i + 1,
      batsman: 'Travis Head',
      bowler: 'Arshdeep Singh',
      runs: 0,
      extraRuns: 0,
      extraType: 'NONE',
      wicket: false,
    }));
    const inn2WithFinalOverBall = [
      ...balls.slice(0, 12),
      ...inn2Over0,
      { seq: 19, innings: 2, over: 1, ballNumber: 1, batsman: 'Travis Head', bowler: 'Arshdeep Singh', runs: 1, extraRuns: 0, extraType: 'NONE', wicket: false },
    ];
    ctx = getOverPredictionContext(computeScorecard(dummyMatch, inn2WithFinalOverBall), inn2WithFinalOverBall);
    assert.strictEqual(ctx.innings, 2);
    assert.strictEqual(ctx.displayOver, 2);
    assert.strictEqual(ctx.isLocked, true);
    assert.ok(ctx.lockReason && ctx.lockReason.includes('Final over'));
    console.log('✓ 7. Wide/No-Ball start locking, Innings 2 opening & Final-Over lockReason');

    console.log('\nALL PHASE 3 TESTS PASSED!');
  } finally {
    await prisma.match.delete({ where: { id: match.id } }).catch(() => {});
    await prisma.user.deleteMany({ where: { id: { in: [fanA.id, fanB.id] } } }).catch(() => {});
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  }
};

run().catch((err) => {
  console.error('Phase 3 test suite failed:', err);
  process.exit(1);
});
