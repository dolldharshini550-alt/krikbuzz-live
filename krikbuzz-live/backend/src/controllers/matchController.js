const { prisma } = require('../config/prisma');
const { validateMatchInput } = require('../validators/authValidator');
const { computeScorecard } = require('../services/cricketEngine');
const { broadcastAll } = require('../services/wsServer');
const {
  ensureActiveDemoMatch,
  startDemoSimulator,
  stopDemoSimulator,
  getDemoSimulatorStatus,
} = require('../services/demoSimulator');

const attachScoreSummaries = async (matches) => {
  if (!matches || matches.length === 0) return [];
  const activeIds = matches
    .filter((m) => m.status === 'LIVE' || m.status === 'COMPLETED')
    .map((m) => m.id);
  if (activeIds.length === 0) return matches;

  const balls = await prisma.ball.findMany({
    where: { matchId: { in: activeIds } },
    orderBy: { seq: 'asc' },
  });

  const ballsByMatch = new Map();
  for (const b of balls) {
    if (!ballsByMatch.has(b.matchId)) ballsByMatch.set(b.matchId, []);
    ballsByMatch.get(b.matchId).push(b);
  }

  return matches.map((m) => {
    const matchBalls = ballsByMatch.get(m.id);
    if (!matchBalls || matchBalls.length === 0) return m;
    const sc = computeScorecard(m, matchBalls);
    const inn1 = sc.innings?.[0];
    const inn2 = sc.innings?.[1];
    return {
      ...m,
      status: sc.match.status,
      resultText: sc.match.resultText || m.resultText,
      scoreSummary: {
        currentInnings: sc.currentInnings,
        battingTeam: sc.activeSummary.battingTeam,
        runs: sc.activeSummary.runs,
        wickets: sc.activeSummary.wickets,
        overs: sc.activeSummary.overs,
        runRate: sc.activeSummary.runRate,
        innings1: inn1
          ? {
              battingTeam: inn1.battingTeam,
              runs: inn1.runs,
              wickets: inn1.wickets,
              overs: inn1.overs,
              legalBalls: inn1.legalBalls,
            }
          : null,
        innings2:
          inn2 && (inn2.legalBalls > 0 || inn2.runs > 0)
            ? {
                battingTeam: inn2.battingTeam,
                runs: inn2.runs,
                wickets: inn2.wickets,
                overs: inn2.overs,
                legalBalls: inn2.legalBalls,
              }
            : null,
      },
    };
  });
};

const getMatches = async (req, res, next) => {
  try {
    const statusFilter = (req.query.status || '').toUpperCase();
    const search = (req.query.search || '').trim();

    const where = {};
    if (['UPCOMING', 'LIVE', 'COMPLETED', 'ABANDONED'].includes(statusFilter)) {
      where.status = statusFilter;
    }
    if (search) {
      where.OR = [
        { teamA: { contains: search } },
        { teamB: { contains: search } },
        { venue: { contains: search } },
      ];
    }

    const matches = await prisma.match.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { balls: true, predictions: true, chats: true } },
      },
    });
    const enriched = await attachScoreSummaries(matches);
    return res.status(200).json({ matches: enriched });
  } catch (error) {
    next(error);
  }
};

const createMatch = async (req, res, next) => {
  try {
    const payload = req.body || {};
    const validationError = validateMatchInput(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const match = await prisma.match.create({
      data: {
        teamA: payload.teamA.trim(),
        teamB: payload.teamB.trim(),
        venue: payload.venue.trim(),
        status: payload.status || 'UPCOMING',
        oversLimit: Number(payload.oversLimit) > 0 ? Number(payload.oversLimit) : 5,
        playersPerSide: Number(payload.playersPerSide) >= 2 ? Number(payload.playersPerSide) : 6,
      },
    });

    broadcastAll({ type: 'MATCH_LIST_UPDATED' });
    return res.status(201).json({ match });
  } catch (error) {
    next(error);
  }
};

const updateMatchStatus = async (req, res, next) => {
  try {
    const matchId = Number(req.params.id);
    const { status } = req.body || {};

    if (!Number.isInteger(matchId) || matchId <= 0) {
      return res.status(400).json({ message: 'Invalid match ID.' });
    }
    if (!['UPCOMING', 'LIVE', 'COMPLETED', 'ABANDONED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid match status.' });
    }

    const match = await prisma.match.update({
      where: { id: matchId },
      data: { status },
    });

    broadcastAll({ type: 'MATCH_LIST_UPDATED' });
    return res.status(200).json({ match });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Match not found.' });
    }
    next(error);
  }
};

const updateMatch = async (req, res, next) => {
  try {
    const matchId = Number(req.params.id);
    if (!Number.isInteger(matchId) || matchId <= 0) {
      return res.status(400).json({ message: 'Invalid match ID.' });
    }

    const payload = req.body || {};
    const validationError = validateMatchInput(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const data = {
      teamA: payload.teamA.trim(),
      teamB: payload.teamB.trim(),
      venue: payload.venue.trim(),
    };
    if (['UPCOMING', 'LIVE', 'COMPLETED', 'ABANDONED'].includes(payload.status)) {
      data.status = payload.status;
    }
    if (Number(payload.oversLimit) > 0) {
      data.oversLimit = Number(payload.oversLimit);
    }
    if (Number(payload.playersPerSide) >= 2) {
      data.playersPerSide = Number(payload.playersPerSide);
    }

    const match = await prisma.match.update({
      where: { id: matchId },
      data,
    });

    broadcastAll({ type: 'MATCH_LIST_UPDATED' });
    return res.status(200).json({ match });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Match not found.' });
    }
    next(error);
  }
};

const deleteMatch = async (req, res, next) => {
  try {
    const matchId = Number(req.params.id);
    if (!Number.isInteger(matchId) || matchId <= 0) {
      return res.status(400).json({ message: 'Invalid match ID.' });
    }

    await prisma.match.delete({ where: { id: matchId } });
    broadcastAll({ type: 'MATCH_LIST_UPDATED' });
    return res.status(200).json({ message: 'Match deleted successfully.', matchId });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Match not found.' });
    }
    next(error);
  }
};

const getDemoStatus = async (_req, res) => {
  return res.status(200).json(getDemoSimulatorStatus());
};

const startDemoMatch = async (_req, res, next) => {
  try {
    await startDemoSimulator();
    const match = await ensureActiveDemoMatch();
    broadcastAll({ type: 'MATCH_LIST_UPDATED' });
    return res.status(200).json({ running: true, match });
  } catch (error) {
    next(error);
  }
};

const stopDemoMatch = async (_req, res) => {
  stopDemoSimulator();
  broadcastAll({ type: 'MATCH_LIST_UPDATED' });
  return res.status(200).json({ running: false });
};

const getLiveDemoScorecard = async (_req, res, next) => {
  try {
    const match = await ensureActiveDemoMatch();
    const balls = await prisma.ball.findMany({
      where: { matchId: match.id },
      orderBy: { seq: 'asc' },
    });
    const scorecard = computeScorecard(match, balls);
    return res.status(200).json({ scorecard });
  } catch (error) {
    next(error);
  }
};

const getMatchScorecard = async (req, res, next) => {
  try {
    const matchId = Number(req.params.id);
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
    return res.status(200).json({ scorecard });
  } catch (error) {
    next(error);
  }
};

const getMissedBalls = async (req, res, next) => {
  try {
    const matchId = Number(req.params.id);
    const afterSeqRaw = req.query.afterSeq ?? '0';
    const afterSeq = Number(afterSeqRaw);

    if (!Number.isInteger(matchId) || matchId <= 0) {
      return res.status(400).json({ message: 'Invalid match ID.' });
    }
    if (!Number.isInteger(afterSeq) || afterSeq < 0) {
      return res.status(400).json({ message: 'afterSeq must be a non-negative integer.' });
    }

    const match = await prisma.match.findUnique({ where: { id: matchId } });
    if (!match) {
      return res.status(404).json({ message: 'Match not found.' });
    }

    const balls = await prisma.ball.findMany({
      where: {
        matchId,
        seq: { gt: afterSeq },
      },
      orderBy: { seq: 'asc' },
    });

    return res.status(200).json({ matchId, afterSeq, balls });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMatches,
  createMatch,
  updateMatch,
  deleteMatch,
  updateMatchStatus,
  getDemoStatus,
  startDemoMatch,
  stopDemoMatch,
  getLiveDemoScorecard,
  getMatchScorecard,
  getMissedBalls,
  attachScoreSummaries,
};
