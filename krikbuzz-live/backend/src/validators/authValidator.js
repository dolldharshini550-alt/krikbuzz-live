const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateSignupInput = ({ name, email, password, confirmPassword }) => {
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return 'Full name must be at least 2 characters.';
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return 'Please provide a valid email address.';
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
};

const validateLoginInput = ({ email, password }) => {
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return 'Please provide a valid email address.';
  }
  if (!password || typeof password !== 'string') {
    return 'Password is required.';
  }
  return null;
};

const validateMatchInput = ({ teamA, teamB, venue, status }) => {
  if (!teamA || typeof teamA !== 'string' || teamA.trim().length < 2) {
    return 'Team A name is required.';
  }
  if (!teamB || typeof teamB !== 'string' || teamB.trim().length < 2) {
    return 'Team B name is required.';
  }
  if (!venue || typeof venue !== 'string' || venue.trim().length < 2) {
    return 'Venue is required.';
  }
  if (status && !['UPCOMING', 'LIVE', 'COMPLETED', 'ABANDONED'].includes(status)) {
    return 'Invalid match status.';
  }
  return null;
};

module.exports = {
  validateSignupInput,
  validateLoginInput,
  validateMatchInput,
};
