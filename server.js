// server.js — CareerBash entry point
require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const app = express();

// ── core middleware ──────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// static frontend
app.use(express.static(path.join(__dirname, 'public')));

// ── API routes ───────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/analyze', require('./routes/analyze'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/interview', require('./routes/interview'));

// simple health check
app.get('/api/health', (req, res) => res.json({ ok: true, app: 'CareerBash' }));

// clean URLs → HTML pages (e.g. /dashboard → dashboard.html)
const pages = ['about', 'contact', 'login', 'signup', 'dashboard', 'profile', 'recommendations', 'interview'];
pages.forEach(p =>
  app.get('/' + p, (req, res) => res.sendFile(path.join(__dirname, 'public', p + '.html'))));

// 404 for unknown API routes
app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint not found' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 CareerBash running → http://localhost:${PORT}`));
