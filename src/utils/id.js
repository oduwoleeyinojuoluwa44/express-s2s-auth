const crypto = require('crypto');

const generateId = (prefix = '') => `${prefix}${crypto.randomBytes(8).toString('hex')}`;

module.exports = {
  generateId,
};
