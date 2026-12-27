const bcrypt = require('bcryptjs');
const { prisma } = require('../config/prisma');
const { signAccessToken } = require('../services/tokenService');
const { verifyGoogleIdToken } = require('../services/googleAuthService');
const { sanitizeUser } = require('../utils/sanitizeUser');
const { validateSignupInput, validateLoginInput } = require('../validators/authValidator');

const BCRYPT_ROUNDS = 12;

/**
 * POST /api/auth/signup
 * Registers a new FAN account. Public signup never allows ADMIN creation.
 */
const signup = async (req, res, next) => {
  try {
    const payload = req.body || {};
    const validationError = validateSignupInput(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(payload.password, BCRYPT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        name: payload.name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: 'FAN',
      },
    });

    const token = signAccessToken(user);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates email/password credentials and returns JWT + sanitized user.
 */
const login = async (req, res, next) => {
  try {
    const payload = req.body || {};
    const validationError = validateLoginInput(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.password) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(payload.password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const token = signAccessToken(user);
    return res.status(200).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/google
 * Verifies Google ID token on the backend and logs in or provisions a FAN user.
 */
const googleAuth = async (req, res, next) => {
  try {
    const { idToken } = req.body || {};
    if (!idToken || typeof idToken !== 'string') {
      return res.status(400).json({ message: 'Google ID token is required.' });
    }

    const googleProfile = await verifyGoogleIdToken(idToken);

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId: googleProfile.googleId }, { email: googleProfile.email }],
      },
    });

    if (user) {
      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId: googleProfile.googleId },
        });
      }
    } else {
      user = await prisma.user.create({
        data: {
          name: googleProfile.name,
          email: googleProfile.email,
          googleId: googleProfile.googleId,
          role: 'FAN',
        },
      });
    }

    const token = signAccessToken(user);
    return res.status(200).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error.message?.includes('Token used too late') || error.message?.includes('Wrong number of segments')) {
      return res.status(401).json({ message: 'Invalid or expired Google token.' });
    }
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user.
 */
const getMe = async (req, res) => {
  return res.status(200).json({
    user: req.user,
  });
};

/**
 * PATCH /api/auth/profile
 * Updates the authenticated user's display name.
 */
const updateProfile = async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ message: 'Full name must be between 2 and 100 characters.' });
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: { name },
    });

    return res.status(200).json({ user: sanitizeUser(updated) });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 * Confirms logout for client session cleanup.
 */
const logout = async (_req, res) => {
  return res.status(200).json({
    message: 'Logged out successfully.',
  });
};

module.exports = {
  signup,
  login,
  googleAuth,
  getMe,
  updateProfile,
  logout,
};
