const express = require('express');
const authRoutes = require('./routes/auth');
const keyRoutes = require('./routes/keys');
const protectedRoutes = require('./routes/protected');

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', mode: 'demo' });
});

app.use('/auth', authRoutes);
app.use('/keys', keyRoutes);
app.use('/protected', protectedRoutes);

app.use((err, req, res, _next) => {
  // Fallback error handler to avoid leaking stack traces.
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
