const { prisma } = require('../config/prisma');
const { getDemoSimulatorStatus } = require('../services/demoSimulator');
const { attachScoreSummaries } = require('./matchController');

const getFanOverview = async (req, res, next) => {
  try {
    const [totalMatches, liveMatches, upcomingMatches, completedMatches, matches] =
      await Promise.all([
        prisma.match.count(),
        prisma.match.count({ where: { status: 'LIVE' } }),
        prisma.match.count({ where: { status: 'UPCOMING' } }),
        prisma.match.count({ where: { status: 'COMPLETED' } }),
        prisma.match.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
      ]);

    const enrichedMatches = await attachScoreSummaries(matches);

    return res.status(200).json({
      user: req.user,
      stats: { totalMatches, liveMatches, upcomingMatches, completedMatches },
      matches: enrichedMatches,
    });
  } catch (error) {
    next(error);
  }
};

const getAdminOverview = async (req, res, next) => {
  try {
    const [totalUsers, fanCount, adminCount, totalMatches, liveMatches, users, matches] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: 'FAN' } }),
        prisma.user.count({ where: { role: 'ADMIN' } }),
        prisma.match.count(),
        prisma.match.count({ where: { status: 'LIVE' } }),
        prisma.user.findMany({
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            googleId: true,
            createdAt: true,
            _count: { select: { predictions: true, chats: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 50,
        }),
        prisma.match.findMany({
          orderBy: { createdAt: 'desc' },
          include: {
            _count: { select: { balls: true, predictions: true, chats: true } },
          },
        }),
      ]);

    return res.status(200).json({
      admin: req.user,
      demoRunning: getDemoSimulatorStatus().running,
      stats: {
        totalUsers,
        fanCount,
        adminCount,
        totalMatches,
        liveMatches,
      },
      users: users.map((u) => ({
        ...u,
        authProvider: u.googleId ? 'Google' : 'Email',
        googleId: undefined,
      })),
      matches,
    });
  } catch (error) {
    next(error);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const targetId = Number(req.params.id);
    const { role } = req.body || {};

    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    if (!['FAN', 'ADMIN'].includes(role)) {
      return res.status(400).json({ message: 'Role must be FAN or ADMIN.' });
    }
    if (targetId === req.user.id && role !== 'ADMIN') {
      return res.status(400).json({ message: 'You cannot demote your own admin account.' });
    }

    const updated = await prisma.user.update({
      where: { id: targetId },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });

    return res.status(200).json({ user: updated });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'User not found.' });
    }
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    if (targetId === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    await prisma.user.delete({ where: { id: targetId } });
    return res.status(200).json({ message: 'User deleted successfully.', userId: targetId });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'User not found.' });
    }
    next(error);
  }
};

module.exports = {
  getFanOverview,
  getAdminOverview,
  updateUserRole,
  deleteUser,
};
