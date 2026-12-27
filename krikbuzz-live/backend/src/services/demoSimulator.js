const { prisma } = require('../config/prisma');
const { computeScorecard, DEFAULT_OVERS_LIMIT, DEFAULT_PLAYERS_PER_SIDE } = require('./cricketEngine');
const { broadcastBallUpdate, broadcastMatchEvent, broadcastAll } = require('./wsServer');
const { settleCompletedOver, getLeaderboard, getOverPredictionContext } = require('./predictionService');
const { generateBallCommentary } = require('./geminiService');

const BALL_INTERVAL_MS = 3000;
const RESTART_DELAY_MS = 9000;

let simulatorTimer = null;
let restartTimeout = null;
let isTickRunning = false;

const pickRandomOutcome = () => {
  const roll = Math.random();
  if (roll < 0.24) return { runs: 0, extraRuns: 0, extraType: 'NONE', wicket: false, deliveryType: 'LEGAL' };
  if (roll < 0.54) return { runs: 1, extraRuns: 0, extraType: 'NONE', wicket: false, deliveryType: 'LEGAL' };
  if (roll < 0.68) return { runs: 2, extraRuns: 0, extraType: 'NONE', wicket: false, deliveryType: 'LEGAL' };
  if (roll < 0.72) return { runs: 3, extraRuns: 0, extraType: 'NONE', wicket: false, deliveryType: 'LEGAL' };
  if (roll < 0.84) return { runs: 4, extraRuns: 0, extraType: 'NONE', wicket: false, deliveryType: 'LEGAL' };
  if (roll < 0.90) return { runs: 6, extraRuns: 0, extraType: 'NONE', wicket: false, deliveryType: 'LEGAL' };
  if (roll < 0.94) {
    const kinds = ['bowled', 'caught', 'lbw'];
    return {
      runs: 0,
      extraRuns: 0,
      extraType: 'NONE',
      wicket: true,
      wicketKind: kinds[Math.floor(Math.random() * kinds.length)],
      deliveryType: 'WICKET',
    };
  }
  if (roll < 0.97) {
    return { runs: 0, extraRuns: 1, extraType: 'WIDE', wicket: false, deliveryType: 'WIDE' };
  }
  return { runs: 1, extraRuns: 1, extraType: 'NOBALL', wicket: false, deliveryType: 'NOBALL' };
};

const ensureActiveDemoMatch = async () => {
  let demoMatch = await prisma.match.findFirst({
    where: { isDemo: true, status: 'LIVE' },
    orderBy: { createdAt: 'desc' },
  });

  if (!demoMatch) {
    demoMatch = await prisma.match.create({
      data: {
        teamA: 'India',
        teamB: 'Australia',
        venue: 'Wankhede Stadium, Mumbai',
        status: 'LIVE',
        oversLimit: DEFAULT_OVERS_LIMIT,
        playersPerSide: DEFAULT_PLAYERS_PER_SIDE,
        isDemo: true,
      },
    });
  }

  return demoMatch;
};

const generateNextDemoBall = async () => {
  if (isTickRunning) return null;
  isTickRunning = true;

  try {
    const match = await ensureActiveDemoMatch();
    const existingBalls = await prisma.ball.findMany({
      where: { matchId: match.id },
      orderBy: { seq: 'asc' },
    });

    const currentScorecard = computeScorecard(match, existingBalls);

    if (currentScorecard.match.status === 'COMPLETED') {
      await prisma.match.update({
        where: { id: match.id },
        data: {
          status: 'COMPLETED',
          resultText: currentScorecard.match.resultText,
        },
      });
      return null;
    }

    const active = currentScorecard.activeSummary;
    const nextSeq = currentScorecard.lastSeq + 1;
    const outcome = pickRandomOutcome();

    const isLegal = outcome.extraType !== 'WIDE' && outcome.extraType !== 'NOBALL';
    const nextLegalCount = isLegal ? active.legalBalls + 1 : active.legalBalls;
    const overIndex = isLegal
      ? Math.floor((nextLegalCount - 1) / 6)
      : Math.floor(active.legalBalls / 6);
    const ballInOver = isLegal
      ? ((nextLegalCount - 1) % 6) + 1
      : (active.legalBalls % 6) + 1;

    const newBall = await prisma.ball.create({
      data: {
        matchId: match.id,
        innings: currentScorecard.currentInnings,
        seq: nextSeq,
        over: overIndex,
        ballNumber: ballInOver,
        batsman: active.striker,
        nonStriker: active.nonStriker,
        bowler: active.currentBowler,
        runs: outcome.runs,
        extraRuns: outcome.extraRuns,
        extraType: outcome.extraType,
        wicket: outcome.wicket,
        wicketKind: outcome.wicketKind || null,
        dismissedPlayer: outcome.wicket ? active.striker : null,
        deliveryType: outcome.deliveryType,
      },
    });

    const updatedBalls = [...existingBalls, newBall];
    const updatedScorecard = computeScorecard(match, updatedBalls);

    if (newBall.seq === 1) {
      broadcastMatchEvent(match.id, {
        type: 'MATCH_STARTED',
        match: updatedScorecard.match,
      });
    }

    if (updatedScorecard.match.status === 'COMPLETED') {
      await prisma.match.update({
        where: { id: match.id },
        data: {
          status: 'COMPLETED',
          resultText: updatedScorecard.match.resultText,
        },
      });

      broadcastMatchEvent(match.id, {
        type: 'MATCH_COMPLETED',
        match: updatedScorecard.match,
      });

      if (!restartTimeout) {
        restartTimeout = setTimeout(async () => {
          restartTimeout = null;
          await ensureActiveDemoMatch().catch(() => {});
        }, RESTART_DELAY_MS);
      }
    }

    broadcastBallUpdate(match.id, newBall, updatedScorecard);

    // Broadcast updated OPEN/LOCKED prediction status for all connected clients
    const predictionContext = getOverPredictionContext(updatedScorecard, updatedBalls);
    broadcastMatchEvent(match.id, {
      type: 'PREDICTION_STATUS',
      context: predictionContext,
    });

    // Independent non-blocking AI commentary (never delays live ball updates)
    generateBallCommentary(newBall)
      .then((res) => {
        broadcastMatchEvent(match.id, {
          type: 'AI_COMMENTARY',
          seq: newBall.seq,
          commentary: res.commentary,
          source: res.source,
        });
      })
      .catch(() => {});

    // Settle predictions automatically whenever a legal delivery completes an over
    if (isLegal && nextLegalCount > 0 && nextLegalCount % 6 === 0) {
      const completedOver = Math.floor((nextLegalCount - 1) / 6);
      const overRuns = updatedBalls
        .filter((b) => b.innings === currentScorecard.currentInnings && b.over === completedOver)
        .reduce((sum, b) => sum + Number(b.runs || 0) + Number(b.extraRuns || 0), 0);

      const settlement = await settleCompletedOver({
        matchId: match.id,
        innings: currentScorecard.currentInnings,
        completedOver,
        overRuns,
      });

      broadcastMatchEvent(match.id, {
        type: 'OVER_SETTLED',
        settlement,
      });

      const leaderboard = await getLeaderboard();
      broadcastAll({
        type: 'LEADERBOARD_UPDATE',
        leaderboard,
      });
    }

    return { ball: newBall, scorecard: updatedScorecard };
  } catch (error) {
    // Ignore duplicate seq race conditions cleanly
    if (error.code !== 'P2002') {
      console.error('[Demo Simulator Error]', error.message);
    }
    return null;
  } finally {
    isTickRunning = false;
  }
};

const startDemoSimulator = async () => {
  if (simulatorTimer) return;
  await ensureActiveDemoMatch();
  simulatorTimer = setInterval(() => {
    generateNextDemoBall();
  }, BALL_INTERVAL_MS);
  console.log(`Demo Cricket Match Simulator started (1 ball / ${BALL_INTERVAL_MS / 1000}s)`);
};

const stopDemoSimulator = () => {
  if (simulatorTimer) {
    clearInterval(simulatorTimer);
    simulatorTimer = null;
  }
  if (restartTimeout) {
    clearTimeout(restartTimeout);
    restartTimeout = null;
  }
};

const getDemoSimulatorStatus = () => ({
  running: Boolean(simulatorTimer),
});

module.exports = {
  ensureActiveDemoMatch,
  generateNextDemoBall,
  startDemoSimulator,
  stopDemoSimulator,
  getDemoSimulatorStatus,
};
