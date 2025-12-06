const express = require('express');
const { authenticate, requireUser } = require('../middleware/auth');
const { addApiKey, findApiKeyForOwner } = require('../store');
const { DEFAULT_API_KEY_TTL_HOURS } = require('../config');
const { generateId } = require('../utils/id');
const { generateApiKey, hashApiKey } = require('../utils/apiKeys');
const { nowIso } = require('../utils/time');

const router = express.Router();

router.post('/create', authenticate, requireUser, (req, res) => {
  const { name, expiresInHours } = req.body || {};
  const ttlHours = Number.isFinite(Number(expiresInHours)) ? Number(expiresInHours) : DEFAULT_API_KEY_TTL_HOURS;
  const expiresAt = ttlHours > 0 ? new Date(Date.now() + ttlHours * 60 * 60 * 1000).toISOString() : null;

  const plainKey = generateApiKey();
  const record = {
    id: generateId('key_'),
    name: name || 'default',
    ownerId: req.auth.user.id,
    hash: hashApiKey(plainKey),
    createdAt: nowIso(),
    expiresAt,
    revoked: false,
    lastUsedAt: null,
  };
  addApiKey(record);
  return res.status(201).json({ apiKey: plainKey, expiresAt, id: record.id });
});

router.post('/revoke', authenticate, requireUser, (req, res) => {
  const { id } = req.body || {};
  if (!id) {
    return res.status(400).json({ error: 'id is required to revoke a key' });
  }
  const record = findApiKeyForOwner(id, req.auth.user.id);
  if (!record) {
    return res.status(404).json({ error: 'API key not found' });
  }
  record.revoked = true;
  record.revokedAt = nowIso();
  return res.json({ revoked: true, id: record.id });
});

module.exports = router;
