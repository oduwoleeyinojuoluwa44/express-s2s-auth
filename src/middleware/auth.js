const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');
const { findUserById, findApiKeyByHash } = require('../store');
const { hashApiKey, isExpired } = require('../utils/apiKeys');
const { nowIso } = require('../utils/time');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const apiKeyHeader = req.headers['x-api-key'];
  const bearerMatch = authHeader.match(/^Bearer (.+)$/i);

  if (bearerMatch) {
    try {
      const payload = jwt.verify(bearerMatch[1], JWT_SECRET);
      const user = findUserById(payload.sub);
      if (!user) {
        return res.status(401).json({ error: 'User not found for this token' });
      }
      req.auth = { type: 'user', user };
      return next();
    } catch (_err) {
      return res.status(401).json({ error: 'Invalid or expired JWT' });
    }
  }

  const apiKeyCandidate = apiKeyHeader || (authHeader.startsWith('ApiKey ') ? authHeader.slice(7).trim() : null);
  if (apiKeyCandidate) {
    const hashed = hashApiKey(apiKeyCandidate);
    const record = findApiKeyByHash(hashed);
    if (!record) {
      return res.status(401).json({ error: 'Invalid API key' });
    }
    if (record.revoked) {
      return res.status(401).json({ error: 'API key revoked' });
    }
    if (isExpired(record)) {
      return res.status(401).json({ error: 'API key expired' });
    }
    record.lastUsedAt = nowIso();
    req.auth = { type: 'service', apiKey: record };
    return next();
  }

  return res.status(401).json({ error: 'No credentials provided' });
}

const requireUser = (req, res, next) =>
  req.auth?.type === 'user' ? next() : res.status(403).json({ error: 'User bearer token required' });

const requireService = (req, res, next) =>
  req.auth?.type === 'service' ? next() : res.status(403).json({ error: 'API key required' });

module.exports = {
  authenticate,
  requireUser,
  requireService,
};
