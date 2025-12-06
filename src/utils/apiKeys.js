const crypto = require('crypto');

const generateApiKey = () => crypto.randomBytes(32).toString('hex');
const hashApiKey = (key) => crypto.createHash('sha256').update(key).digest('hex');
const isExpired = (record) => record.expiresAt && new Date(record.expiresAt) <= new Date();

module.exports = {
  generateApiKey,
  hashApiKey,
  isExpired,
};
