const { prisma } = require('../config/prisma');
const { computeScorecard } = require('../services/cricketEngine');
const {
  getOverPredictionContext,
  getPredictionStats,
  submitPrediction,
  getLeaderboard,
} = require('../services/predictionService');
const { broadcastMatchEvent } = require('../services/wsServer');

const getMatchPredictions = async (req, res, next) => {
  try {
    const matchId = Number(req.params.matchId);
    if (!Number.isInteger(matchId) || matchId <= 0) {
      return res.status(400).json({ message: 'Invalid match ID.' });
    }

    const match = await prisma.match.findUnique({ where: { id: matchId } });
    if (!match) {
      return res.status(404).json({ message: 'Match not found.' });
    }

    const balls = await prisma.ball.findMany({
      where: { matchId },
      orderBy: { seq: 'asc' },
    });

    const scorecard = computeScorecard(match, balls);
    const context = getOverPredictionContext(scorecard, balls);
    const stats = await getPredictionStats(
      matchId,
      context.innings,
      context.targetOver,
      req.user?.id || null
    );

    const recentUserPredictions = req.user
      ? await prisma.prediction.findMany({
          where: { matchId, userId: req.user.id },
          orderBy: [{ innings: 'desc' }, { over: 'desc' }],
          take: 8,
        })
      : [];

    return res.status(200).json({
      context,
      stats,
      recentUserPredictions,
    });
  } catch (error) {
    next(error);
  }
};

const createPrediction = async (req, res, next) => {
  try {
    const { matchId, innings, over, bucket } = req.body || {};
    const parsedMatchId = Number(matchId);
    const parsedInnings = Number(innings);
    const parsedOver = Number(over);

    if (!Number.isInteger(parsedMatchId) || parsedMatchId <= 0) {
      return res.status(400).json({ message: 'Valid matchId is required.' });
    }
    if (!Number.isInteger(parsedInnings) || ![1, 2].includes(parsedInnings)) {
      return res.status(400).json({ message: 'Valid innings (1 or 2) is required.' });
    }
    if (!Number.isInteger(parsedOver) || parsedOver < 0) {
      return res.status(400).json({ message: 'Valid over number is required.' });
    }

    const result = await submitPrediction({
      userId: req.user.id,
      matchId: parsedMatchId,
      innings: parsedInnings,
      over: parsedOver,
      bucket,
    });

    broadcastMatchEvent(parsedMatchId, {
      type: 'PREDICTION_UPDATE',
      stats: result.stats,
    });

    return res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const fetchLeaderboard = async (_req, res, next) => {
  try {
    const leaderboard = await getLeaderboard();
    return res.status(200).json({ leaderboard });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMatchPredictions,
  createPrediction,
  fetchLeaderboard,
};
