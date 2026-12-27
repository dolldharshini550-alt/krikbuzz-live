require('dotenv').config();
const assert = require('assert');
const http = require('http');
const { WebSocket } = require('ws');
const app = require('../app');
const { prisma } = require('../config/prisma');
const { computeScorecard } = require('../services/cricketEngine');
const { initWebSocketServer, broadcastBallUpdate, closeWebSocketServer } = require('../services/wsServer');

const request = (baseUrl, path) => {
  return new Promise((resolve, reject) => {
    http
      .get(new URL(path, baseUrl), (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => resolve({ status: res.statusCode, data: raw ? JSON.parse(raw) : null }));
      })
      .on('error', reject);
  });
};

const run = async () => {
  await prisma.$connect();

  const baseMatch = {
    id: 9999,
    teamA: 'India',
    teamB: 'Australia',
    venue: 'Test Stadium',
    status: 'LIVE',
    oversLimit: 2,
    playersPerSide: 3,
    resultText: null,
  };

  // 1. Normal run calculations & 5. Strike rotation
  const sc1 = computeScorecard(baseMatch, [
    { seq: 1, innings: 1, over: 0, ballNumber: 1, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 1, extraRuns: 0, extraType: 'NONE', wicket: false },
    { seq: 2, innings: 1, over: 0, ballNumber: 2, batsman: 'Shubman Gill', bowler: 'Josh Hazlewood', runs: 4, extraRuns: 0, extraType: 'NONE', wicket: false },
  ]);
  assert.strictEqual(sc1.activeSummary.runs, 5);
  assert.strictEqual(sc1.activeSummary.overs, '0.2');
  assert.strictEqual(sc1.activeSummary.striker, 'Shubman Gill'); // Odd run rotated strike
  console.log('✓ 1 & 5. Normal run calculations & strike rotation');

  // 2. Wide and no-ball calculations (+ bye/legbye)
  const sc2 = computeScorecard(baseMatch, [
    { seq: 1, innings: 1, over: 0, ballNumber: 1, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 0, extraRuns: 1, extraType: 'WIDE', wicket: false },
    { seq: 2, innings: 1, over: 0, ballNumber: 1, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 4, extraRuns: 1, extraType: 'NOBALL', wicket: false },
    { seq: 3, innings: 1, over: 0, ballNumber: 1, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 0, extraRuns: 2, extraType: 'BYE', wicket: false },
  ]);
  assert.strictEqual(sc2.activeSummary.runs, 8);
  assert.strictEqual(sc2.activeSummary.legalBalls, 1); // Only BYE was legal
  assert.strictEqual(sc2.activeSummary.extras.wide, 1);
  assert.strictEqual(sc2.activeSummary.extras.noball, 1);
  assert.strictEqual(sc2.activeSummary.extras.bye, 2);
  console.log('✓ 2. Wide, no-ball, and bye calculations');

  // 3. Wicket calculations & 6. All-out innings completion (3 players => max 2 wickets)
  const sc3 = computeScorecard(baseMatch, [
    { seq: 1, innings: 1, over: 0, ballNumber: 1, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 0, extraRuns: 0, extraType: 'NONE', wicket: true, wicketKind: 'bowled' },
    { seq: 2, innings: 1, over: 0, ballNumber: 2, batsman: 'Virat Kohli', bowler: 'Josh Hazlewood', runs: 0, extraRuns: 0, extraType: 'NONE', wicket: true, wicketKind: 'caught' },
  ]);
  assert.strictEqual(sc3.innings[0].wickets, 2);
  assert.strictEqual(sc3.innings[0].completed, true);
  assert.strictEqual(sc3.currentInnings, 2);
  assert.strictEqual(sc3.target, 1);
  console.log('✓ 3 & 6. Wicket & all-out innings completion');

  // 4. Over completion (6 legal balls => 1.0 over, maiden, bowler rotation)
  const maidenBalls = Array.from({ length: 6 }, (_, i) => ({
    seq: i + 1,
    innings: 1,
    over: 0,
    ballNumber: i + 1,
    batsman: 'Rohit Sharma',
    bowler: 'Josh Hazlewood',
    runs: 0,
    extraRuns: 0,
    extraType: 'NONE',
    wicket: false,
  }));
  const sc4 = computeScorecard(baseMatch, maidenBalls);
  assert.strictEqual(sc4.activeSummary.overs, '1.0');
  assert.strictEqual(sc4.activeSummary.bowlingTable[0].maidens, 1);
  assert.strictEqual(sc4.activeSummary.striker, 'Shubman Gill'); // Swapped at end of over
  assert.notStrictEqual(sc4.activeSummary.currentBowler, 'Josh Hazlewood'); // Bowler rotated
  console.log('✓ 4. Over completion, maiden & bowler rotation');

  // 7. Target & match result calculations (win by wickets, win by runs, tie)
  const inn1Balls = Array.from({ length: 12 }, (_, i) => ({
    seq: i + 1,
    innings: 1,
    over: Math.floor(i / 6),
    ballNumber: (i % 6) + 1,
    batsman: 'Rohit Sharma',
    bowler: 'Josh Hazlewood',
    runs: i === 0 ? 4 : 0,
    extraRuns: 0,
    extraType: 'NONE',
    wicket: false,
  }));
  const chaseWin = computeScorecard(baseMatch, [
    ...inn1Balls,
    { seq: 13, innings: 2, over: 0, ballNumber: 1, batsman: 'Travis Head', bowler: 'Arshdeep Singh', runs: 6, extraRuns: 0, extraType: 'NONE', wicket: false },
  ]);
  assert.strictEqual(chaseWin.match.status, 'COMPLETED');
  assert.ok(chaseWin.match.resultText.includes('Australia won by 2 wickets'));

  const tieMatch = computeScorecard(baseMatch, [
    ...inn1Balls,
    ...Array.from({ length: 12 }, (_, i) => ({
      seq: 13 + i,
      innings: 2,
      over: Math.floor(i / 6),
      ballNumber: (i % 6) + 1,
      batsman: 'Travis Head',
      bowler: 'Arshdeep Singh',
      runs: i === 0 ? 4 : 0,
      extraRuns: 0,
      extraType: 'NONE',
      wicket: false,
    })),
  ]);
  assert.strictEqual(tieMatch.match.resultText, 'Match Tied');
  console.log('✓ 7. Target & match result calculations (win & tie)');

  // DB + HTTP + WebSocket tests (8, 9, 10, 11, 12, 13)
  const testMatch = await prisma.match.create({
    data: {
      teamA: 'India',
      teamB: 'Australia',
      venue: 'Phase 2 Test Ground',
      status: 'LIVE',
      oversLimit: 5,
      playersPerSide: 6,
      isDemo: false,
    },
  });

  const server = http.createServer(app);
  initWebSocketServer(server);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 8. Database sequence ordering & 11. Duplicate event prevention
    const b1 = await prisma.ball.create({
      data: { matchId: testMatch.id, innings: 1, seq: 1, over: 0, ballNumber: 1, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 4 },
    });
    const b2 = await prisma.ball.create({
      data: { matchId: testMatch.id, innings: 1, seq: 2, over: 0, ballNumber: 2, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 6 },
    });

    let dupBlocked = false;
    try {
      await prisma.ball.create({
        data: { matchId: testMatch.id, innings: 1, seq: 2, over: 0, ballNumber: 2, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 1 },
      });
    } catch (err) {
      if (err.code === 'P2002') dupBlocked = true;
    }
    assert.strictEqual(dupBlocked, true);
    console.log('✓ 8 & 11. Database sequence ordering & duplicate event prevention');

    // 10. Missed ball recovery API & 12. API validation
    const missedRes = await request(baseUrl, `/api/matches/${testMatch.id}/balls?afterSeq=1`);
    assert.strictEqual(missedRes.status, 200);
    assert.strictEqual(missedRes.data.balls.length, 1);
    assert.strictEqual(missedRes.data.balls[0].seq, 2);

    const badId = await request(baseUrl, '/api/matches/abc/scorecard');
    assert.strictEqual(badId.status, 400);
    const missingMatch = await request(baseUrl, '/api/matches/999999/scorecard');
    assert.strictEqual(missingMatch.status, 404);
    const badSeq = await request(baseUrl, `/api/matches/${testMatch.id}/balls?afterSeq=-5`);
    assert.strictEqual(badSeq.status, 400);
    console.log('✓ 10 & 12. Missed ball recovery & API validation');

    // 9 & 13. WebSocket broadcasting + 50 simultaneous connected clients + reconnection sync
    const clients = await Promise.all(
      Array.from({ length: 50 }, () => {
        return new Promise((resolve, reject) => {
          const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?matchId=${testMatch.id}&lastSeq=1`);
          ws.receivedSync = false;
          ws.receivedBroadcast = false;
          ws.on('message', (raw) => {
            const msg = JSON.parse(raw.toString());
            if (msg.type === 'SYNC_STATE' && msg.missedBalls.length === 1 && msg.missedBalls[0].seq === 2) {
              ws.receivedSync = true;
            }
            if (msg.type === 'BALL_EVENT' && msg.ball.seq === 3) {
              ws.receivedBroadcast = true;
            }
          });
          ws.on('open', () => resolve(ws));
          ws.on('error', reject);
        });
      })
    );

    await new Promise((r) => setTimeout(r, 250));
    assert.strictEqual(clients.every((c) => c.receivedSync), true);

    const b3 = await prisma.ball.create({
      data: { matchId: testMatch.id, innings: 1, seq: 3, over: 0, ballNumber: 3, batsman: 'Rohit Sharma', bowler: 'Josh Hazlewood', runs: 2 },
    });
    const updatedSc = computeScorecard(testMatch, [b1, b2, b3]);
    broadcastBallUpdate(testMatch.id, b3, updatedSc);

    await new Promise((r) => setTimeout(r, 300));
    assert.strictEqual(clients.every((c) => c.receivedBroadcast), true);
    clients.forEach((c) => c.close());
    console.log('✓ 9 & 13. WebSocket broadcasting & 50 simultaneous clients verified');

    console.log('\nALL 13 PHASE 2 TESTS PASSED!');
  } finally {
    await prisma.match.delete({ where: { id: testMatch.id } }).catch(() => {});
    await closeWebSocketServer();
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  }
};

run().catch((err) => {
  console.error('Phase 2 test suite failed:', err);
  process.exit(1);
});
