const { prisma } = require('../config/prisma');
const { computeScorecard } = require('../services/cricketEngine');
const { askCricketAI } = require('../services/geminiService');

const askAssistant = async (req, res, next) => {
  try {
    const { matchId, question } = req.body || {};
    let scorecard = null;

    if (matchId) {
      const parsedId = Number(matchId);
      if (Number.isInteger(parsedId) && parsedId > 0) {
        const match = await prisma.match.findUnique({ where: { id: parsedId } });
        if (match) {
          const balls = await prisma.ball.findMany({
            where: { matchId: parsedId },
            orderBy: { seq: 'asc' },
          });
          scorecard = computeScorecard(match, balls);
        }
      }
    }

    const result = await askCricketAI({ question, scorecard });
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = { askAssistant };
