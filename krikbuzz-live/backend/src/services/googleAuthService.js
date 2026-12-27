const { OAuth2Client } = require('google-auth-library');

const verifyGoogleIdToken = async (idToken) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    const error = new Error('Google OAuth is not configured on the server (GOOGLE_CLIENT_ID missing).');
    error.statusCode = 500;
    throw error;
  }

  const client = new OAuth2Client(clientId);
  let ticket;
  try {
    ticket = await client.verifyIdToken({
      idToken,
      audience: clientId,
    });
  } catch (err) {
    const error = new Error('Invalid or expired Google token.');
    error.statusCode = 401;
    throw error;
  }

  const payload = ticket.getPayload();
  if (!payload || !payload.email || !payload.sub) {
    const error = new Error('Invalid Google token payload.');
    error.statusCode = 401;
    throw error;
  }

  if (!payload.email_verified) {
    const error = new Error('Google email address is not verified.');
    error.statusCode = 401;
    throw error;
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || payload.email.split('@')[0],
    picture: payload.picture || null,
  };
};

module.exports = { verifyGoogleIdToken };
