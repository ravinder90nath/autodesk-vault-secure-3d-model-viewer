const express = require('express');
const cors    = require('cors');
const path    = require('path');

const authRoutes  = require('./routes/authRoutes');
const modelRoutes = require('./routes/modelRoutes');

const app = express();

// ── CORS ──
const allowed = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(s => s.trim());
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowed.includes(origin)) return cb(null, true);
    cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));

// ── Body parsers ──
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static uploads with CORS so frontend fetch() works ──
app.use('/uploads', (req, res, next) => {
  const origin = req.headers.origin || allowed[0];
  res.header('Access-Control-Allow-Origin',  origin);
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Vary', 'Origin');
  next();
}, express.static(path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads')));

// ── Routes ──
app.use('/api/auth',   authRoutes);
app.use('/api/models', modelRoutes);

// ── Health ──
app.get('/api/health', (_req, res) =>
  res.json({ status: 'OK', ts: new Date().toISOString() })
);

// ── 404 ──
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// ── Global error handler ──
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

module.exports = app;
