// routes/interview.js — generates question sets & records session results
const router = require('express').Router();
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { CAREERS, HR_QUESTIONS, TECH_QUESTIONS } = require('../utils/career-data');

// Fisher–Yates shuffle (unbiased)
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── GET /api/interview/questions?career=web-developer ────────
router.get('/questions', requireAuth, (req, res) => {
  const career = req.query.career;
  if (!CAREERS[career]) return res.status(400).json({ error: 'Unknown career track.' });

  const technical = shuffle(TECH_QUESTIONS[career]).slice(0, 5)
    .map(q => ({ type: 'Technical', q }));
  const hr = shuffle(HR_QUESTIONS).slice(0, 3)
    .map(q => ({ type: 'HR', q }));

  // interleave: tech-heavy start, HR sprinkled in
  const questions = shuffle([...technical, ...hr]);
  res.json({ career: CAREERS[career].name, questions });
});

// ── POST /api/interview/complete — save result ───────────────
router.post('/complete', requireAuth, async (req, res) => {
  const { career, score, totalQ } = req.body;
  if (!CAREERS[career]) return res.status(400).json({ error: 'Unknown career track.' });

  const safeScore = Math.max(0, Math.min(100, parseInt(score, 10) || 0));
  await db.query(
    'INSERT INTO interview_sessions (user_id, career, score, total_q) VALUES (?,?,?,?)',
    [req.user.id, career, safeScore, parseInt(totalQ, 10) || 0]);
  await db.query('INSERT INTO activities (user_id, action, icon) VALUES (?,?,?)',
    [req.user.id, `Completed a ${CAREERS[career].name} mock interview — scored ${safeScore}%`, '🎤']);

  res.json({ ok: true });
});

module.exports = router;
