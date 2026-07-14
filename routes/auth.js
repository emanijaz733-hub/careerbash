// routes/auth.js — signup, login, logout, current-user
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { passwordIssues, isValidEmail, isValidName } = require('../utils/validators');
const { requireAuth } = require('../middleware/auth');

// helper — sign a JWT and set it as an httpOnly cookie
function setAuthCookie(res, user) {
  const token = jwt.sign(
    { id: user.id, name: user.full_name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '7d' }
  );
  res.cookie('cb_token', token, {
    httpOnly: true,               // JS on the page can't read it → XSS-safe
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

// ── POST /api/auth/signup ────────────────────────────────────
router.post('/signup', async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // server-side validation (client validation can be bypassed)
    if (!isValidName(fullName)) return res.status(400).json({ error: 'Please enter your full name.' });
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
    const issues = passwordIssues(password);
    if (issues.length) return res.status(400).json({ error: 'Password needs ' + issues.join(', ') + '.' });

    // unique email check
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length) return res.status(409).json({ error: 'An account with this email already exists.' });

    // hash & store
    const hash = await bcrypt.hash(password, 12);
    const [result] = await db.query(
      'INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)',
      [fullName.trim(), email.trim().toLowerCase(), hash]
    );

    const user = { id: result.insertId, full_name: fullName.trim(), email: email.trim().toLowerCase() };
    await db.query('INSERT INTO activities (user_id, action, icon) VALUES (?, ?, ?)',
      [user.id, 'Joined CareerBash 🎉', '🚀']);

    setAuthCookie(res, user);
    res.status(201).json({ ok: true, user: { id: user.id, name: user.full_name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// ── POST /api/auth/login ─────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!isValidEmail(email) || !password)
      return res.status(400).json({ error: 'Email and password are required.' });

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    // same message for both cases — don't reveal which one failed
    if (!rows.length) return res.status(401).json({ error: 'Incorrect email or password.' });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Incorrect email or password.' });

    setAuthCookie(res, user);
    res.json({ ok: true, user: { id: user.id, name: user.full_name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// ── POST /api/auth/logout ────────────────────────────────────
router.post('/logout', (req, res) => {
  res.clearCookie('cb_token');
  res.json({ ok: true });
});

// ── GET /api/auth/me — who am I? ─────────────────────────────
router.get('/me', requireAuth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT id, full_name, email, career_goal, github_url, created_at FROM users WHERE id = ?',
    [req.user.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'User not found' });
  res.json({ user: rows[0] });
});

module.exports = router;
