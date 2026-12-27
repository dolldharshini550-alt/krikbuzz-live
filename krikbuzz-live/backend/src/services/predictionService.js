const { prisma } = require('../config/prisma');
const { computeScorecard } = require('./cricketEngine');

const VALID_BUCKETS = ['0-5', '6-10', '11+'];
const POINTS_PER_CORRECT = 10;

const getBucketForRuns = (runs) => {
  if (runs <= 5) return '0-5';
  if (runs <= 10) return '6-10';
  return '11+';
};

/**
 * Checks whether a specific 0-based over in an innings has already started
 * (either via a legal delivery or an extra such as a wide/no-ball).
 */
const hasOverStarted = (inningsBalls, legalBalls, overIndex) => {
  const currentOverIndex = Math.floor(legalBalls / 6);
  if (overIndex < currentOverIndex) return true;
  if (overIndex > currentOverIndex) return false;
  if (legalBalls % 6 > 0) return true;
  return inningsBalls.some((b) => b.over === overIndex);
};

/**
 * Computes the next predictable over and whether it is currently OPEN or LOCKED.
 * Over index is 0-based internally, displayed as 1-based (Over 1, Over 2, ...).
 */
const getOverPredictionContext = (scorecard, allBalls = []) => {
  const active = scorecard.activeSummary;
  const oversLimit = scorecard.match.oversLimit;
  const currentInnings = scorecard.currentInnings;
  const inningsBalls = allBalls.filter((b) => b.innings === currentInnings);
  const currentOverIndex = Math.floor(active.legalBalls / 6);

  if (scorecard.match.status === 'COMPLETED') {
    return {
      innings: currentInnings,
      targetOver: Math.max(0, oversLimit - 1),
      displayOver: oversLimit,
      isLocked: true,
      status: 'LOCKED',
      lockReason: 'Match completed. Predictions are closed for this fixture.',
    };
  }

  const currentStarted = hasOverStarted(inningsBalls, active.legalBalls, currentOverIndex);
  const candidateOver = currentStarted ? currentOverIndex + 1 : currentOverIndex;

  if (candidateOver >= oversLimit) {
    return {
      innings: currentInnings,
      targetOver: oversLimit - 1,
      displayOver: oversLimit,
      isLocked: true,
      status: 'LOCKED',
      lockReason:
        currentInnings === 1
          ? `Final over of Innings 1 (Over ${oversLimit}) is in progress. Predictions reopen for Innings 2.`
          : `Final over of the match (Over ${oversLimit}) is in progress. No further overs remain.`,
    };
  }

  return {
    innings: currentInnings,
    targetOver: candidateOver,
    displayOver: candidateOver + 1,
    isLocked: false,
    status: 'OPEN',
    lockReason: null,
  };
};

const getPredictionStats = async (matchId, innings, over, userId = null) => {
  const rows = await prisma.prediction.findMany({
    where: { matchId, innings, over },
  });

  const counts = { '0-5': 0, '6-10': 0, '11+': 0 };
  rows.forEach((r) => {
    if (counts[r.bucket] !== undefined) counts[r.bucket] += 1;
  });

  const total = rows.length;
  const distribution = VALID_BUCKETS.map((bucket) => ({
    bucket,
    count: counts[bucket],
    percentage: total > 0 ? Math.round((counts[bucket] / total) * 100) : 0,
  }));

  const userPrediction = userId ? rows.find((r) => r.userId === userId) || null : null;

  return {
    matchId,
    innings,
    over,
    totalPredictions: total,
    distribution,
    userPrediction,
  };
};

const submitPrediction = async ({ userId, matchId, innings, over, bucket }) => {
  if (!VALID_BUCKETS.includes(bucket)) {
    throw Object.assign(new Error('Invalid prediction bucket. Choose 0-5, 6-10, or 11+.'), {
      statusCode: 400,
    });
  }

  const match = await prisma.match.findUnique({ where: { id: matchId } });
  if (!match) {
    throw Object.assign(new Error('Match not found.'), { statusCode: 404 });
  }
  if (match.status !== 'LIVE') {
    throw Object.assign(new Error('Predictions are only open for LIVE matches.'), { statusCode: 400 });
  }

  const balls = await prisma.ball.findMany({
    where: { matchId },
    orderBy: { seq: 'asc' },
  });
  const scorecard = computeScorecard(match, balls);

  if (innings !== scorecard.currentInnings) {
    throw Object.assign(new Error('Predictions can only be submitted for the active innings.'), {
      statusCode: 400,
    });
  }

  const active = scorecard.activeSummary;
  const inningsBalls = balls.filter((b) => b.innings === scorecard.currentInnings);

  // Lock if over has already started (legal ball, wide, or no-ball bowled) or exceeds over limit
  const overAlreadyStarted = hasOverStarted(inningsBalls, active.legalBalls, over);
  if (overAlreadyStarted || over >= match.oversLimit) {
    throw Object.assign(new Error(`Over ${over + 1} is already locked for predictions.`), {
      statusCode: 400,
    });
  }

  const existing = await prisma.prediction.findUnique({
    where: {
      userId_matchId_innings_over: { userId, matchId, innings, over },
    },
  });

  if (existing) {
    throw Object.assign(new Error('You have already submitted a prediction for this over.'), {
      statusCode: 409,
    });
  }

  const prediction = await prisma.prediction.create({
    data: { userId, matchId, innings, over, bucket, points: 0, isSettled: false },
  });

  const stats = await getPredictionStats(matchId, innings, over, userId);
  return { prediction, stats };
};

/**
 * Settles all unsettled predictions for a completed over atomically.
 * Prevents duplicate point awards via isSettled=false guard inside a transaction.
 */
const settleCompletedOver = async ({ matchId, innings, completedOver, overRuns }) => {
  const winningBucket = getBucketForRuns(overRuns);

  const settledCount = await prisma.$transaction(async (tx) => {
    const unsettled = await tx.prediction.findMany({
      where: {
        matchId,
        innings,
        over: completedOver,
        isSettled: false,
      },
    });

    if (unsettled.length === 0) return 0;

    let updated = 0;
    for (const pred of unsettled) {
      const isCorrect = pred.bucket === winningBucket;
      const result = await tx.prediction.updateMany({
        where: { id: pred.id, isSettled: false },
        data: {
          isSettled: true,
          isCorrect,
          points: isCorrect ? POINTS_PER_CORRECT : 0,
        },
      });
      updated += result.count;
    }

    return updated;
  });

  return {
    matchId,
    innings,
    completedOver,
    overRuns,
    winningBucket,
    settledCount,
  };
};

const getLeaderboard = async () => {
  const [users, predictions] = await Promise.all([
    prisma.user.findMany({
      select: { id: true, name: true, role: true },
    }),
    prisma.prediction.findMany({
      where: { isSettled: true },
      select: { userId: true, points: true, isCorrect: true },
    }),
  ]);

  const statsByUser = new Map();
  users.forEach((u) => {
    statsByUser.set(u.id, {
      userId: u.id,
      name: u.name,
      totalPoints: 0,
      correctPredictions: 0,
      totalPredictions: 0,
      accuracy: 0,
    });
  });

  predictions.forEach((p) => {
    const entry = statsByUser.get(p.userId);
    if (!entry) return;
    entry.totalPredictions += 1;
    entry.totalPoints += p.points;
    if (p.isCorrect) entry.correctPredictions += 1;
  });

  const ranked = Array.from(statsByUser.values())
    .filter((e) => e.totalPredictions > 0)
    .map((e) => ({
      ...e,
      accuracy:
        e.totalPredictions > 0 ? Math.round((e.correctPredictions / e.totalPredictions) * 100) : 0,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints || b.accuracy - a.accuracy)
    .map((entry, idx) => ({
      rank: idx + 1,
      ...entry,
    }));

  return ranked;
};

module.exports = {
  VALID_BUCKETS,
  POINTS_PER_CORRECT,
  getBucketForRuns,
  hasOverStarted,
  getOverPredictionContext,
  getPredictionStats,
  submitPrediction,
  settleCompletedOver,
  getLeaderboard,
};
