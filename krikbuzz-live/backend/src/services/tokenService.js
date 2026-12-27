const jwt = require('jsonwebtoken');

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new Error('JWT_SECRET must be configured and at least 16 characters long.');
  }
  return secret;
};

const signAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};

module.exports = {
  signAccessToken,
  verifyAccessToken,
};
