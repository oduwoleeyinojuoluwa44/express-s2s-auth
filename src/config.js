const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const DEFAULT_API_KEY_TTL_HOURS = Number.isFinite(parseInt(process.env.API_KEY_TTL_HOURS, 10))
  ? parseInt(process.env.API_KEY_TTL_HOURS, 10)
  : 24;

module.exports = {
  PORT,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  DEFAULT_API_KEY_TTL_HOURS,
};
