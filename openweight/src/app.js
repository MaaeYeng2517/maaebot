const express = require('express');
const cors = require('cors');
const path = require('path');
const { corsOrigins } = require('./config');
const authRouter = require('./modules/auth/router');
const recordsRouter = require('./modules/records/router');
const goalsRouter = require('./modules/goals/router');

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: corsOrigins }));
app.use(express.json({ limit: '32kb' }));
app.use(express.static(path.join(__dirname, '..')));

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'OpenWeight API' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'OpenWeight API' }));
app.get('/api/v1/health', (req, res) => res.json({ status: 'ok', service: 'OpenWeight API' }));

// Keep /api paths available for the existing frontend and older clients.
for (const prefix of ['/api', '/api/v1']) {
  app.use(`${prefix}/auth`, authRouter);
  app.use(`${prefix}/weight`, recordsRouter);
  app.use(`${prefix}/weight`, goalsRouter);
}

app.use((req, res) => res.status(404).json({ error: 'Endpoint not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  return res.status(500).json({ error: 'เกิดข้อผิดพลาดภายในระบบ' });
});

module.exports = app;