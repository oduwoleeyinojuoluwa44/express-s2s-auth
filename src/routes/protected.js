const express = require('express');
const { authenticate, requireUser, requireService } = require('../middleware/auth');

const router = express.Router();

router.get('/user', authenticate, requireUser, (req, res) => {
  res.json({ message: 'User access granted', email: req.auth.user.email });
});

router.get('/service', authenticate, requireService, (req, res) => {
  res.json({ message: 'Service access granted', apiKeyId: req.auth.apiKey.id });
});

router.get('/either', authenticate, (req, res) => {
  res.json({ message: 'Access granted', type: req.auth.type });
});

module.exports = router;
