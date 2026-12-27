const { prisma } = require('../config/prisma');
const { moderateChatMessage } = require('../services/geminiService');
const { broadcastMatchEvent, getConnectedClientCount } = require('../services/wsServer');

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10000;
const userMessageTimestamps = new Map();
const lastUserMessage = new Map();

const checkRateLimit = (userId) => {
  const now = Date.now();
  const timestamps = (userMessageTimestamps.get(userId) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );

  if (timestamps.length >= RATE_LIMIT_MAX) {
    userMessageTimestamps.set(userId, timestamps);
    return false;
  }

  timestamps.push(now);
  userMessageTimestamps.set(userId, timestamps);
  return true;
};

const resetChatRateLimits = () => {
  userMessageTimestamps.clear();
  lastUserMessage.clear();
};

const getChatMessages = async (req, res, next) => {
  try {
    const matchId = Number(req.params.matchId);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
    const beforeId = req.query.beforeId ? Number(req.query.beforeId) : null;

    if (!Number.isInteger(matchId) || matchId <= 0) {
      return res.status(400).json({ message: 'Invalid match ID.' });
    }

    const where = { matchId };
    if (beforeId && Number.isInteger(beforeId) && beforeId > 0) {
      where.id = { lt: beforeId };
    }

    const rows = await prisma.chat.findMany({
      where,
      orderBy: { id: 'desc' },
      take: limit + 1,
      include: {
        user: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    const hasMore = rows.length > limit;
    const sliced = hasMore ? rows.slice(0, limit) : rows;
    const messages = sliced.reverse();

    return res.status(200).json({
      messages,
      hasMore,
      nextCursor: messages.length > 0 ? messages[0].id : null,
      onlineUsers: getConnectedClientCount(),
    });
  } catch (error) {
    next(error);
  }
};

const postChatMessage = async (req, res, next) => {
  try {
    const matchId = Number(req.params.matchId);
    const rawMessage = req.body?.message;

    if (!Number.isInteger(matchId) || matchId <= 0) {
      return res.status(400).json({ message: 'Invalid match ID.' });
    }

    if (typeof rawMessage !== 'string' || rawMessage.trim().length === 0) {
      return res.status(400).json({ message: 'Message cannot be empty.' });
    }

    const trimmed = rawMessage.trim();
    if (trimmed.length > 500) {
      return res.status(400).json({ message: 'Message cannot exceed 500 characters.' });
    }

    const match = await prisma.match.findUnique({ where: { id: matchId } });
    if (!match) {
      return res.status(404).json({ message: 'Match not found.' });
    }

    // 1. Rate Limit: max 5 messages per 10 seconds per user
    if (!checkRateLimit(req.user.id)) {
      return res.status(429).json({
        message: 'Slow down! Maximum 5 messages allowed every 10 seconds.',
      });
    }

    // 2. Duplicate / spam check
    const prev = lastUserMessage.get(req.user.id);
    if (prev && prev.text === trimmed.toLowerCase() && Date.now() - prev.ts < 8000) {
      return res.status(400).json({
        message: 'Please avoid sending repeated identical messages.',
      });
    }

    // 3. Gemini AI Content Moderation
    const moderation = await moderateChatMessage(trimmed);
    if (!moderation.allowed) {
      return res.status(400).json({
        message: moderation.reason || 'Message blocked by AI chat moderation.',
        moderated: true,
      });
    }

    lastUserMessage.set(req.user.id, { text: trimmed.toLowerCase(), ts: Date.now() });

    const saved = await prisma.chat.create({
      data: {
        userId: req.user.id,
        matchId,
        message: trimmed,
      },
      include: {
        user: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    broadcastMatchEvent(matchId, {
      type: 'CHAT_MESSAGE',
      chatMessage: saved,
    });

    return res.status(201).json({ chatMessage: saved });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getChatMessages,
  postChatMessage,
  resetChatRateLimits,
};
