// routes/dashboard.js — aggregated stats for the dashboard page
const router = require('express').Router();
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { CAREERS } = require('../utils/career-data');

// GET /api/dashboard — one call, everything the dashboard needs
router.get('/', requireAuth, async (req, res) => {
  try {
    const uid = req.user.id;

    const [[user]] = await db.query(
      'SELECT full_name, email, career_goal, github_url, created_at FROM users WHERE id = ?', [uid]);
    const [uploads] = await db.query(
      'SELECT id, file_type, original_name, size_kb, uploaded_at FROM uploads WHERE user_id = ? ORDER BY uploaded_at DESC', [uid]);
    const [skills] = await db.query(
      'SELECT skill, source FROM user_skills WHERE user_id = ? ORDER BY skill', [uid]);
    const [projects] = await db.query(
      'SELECT id, title, tech_stack FROM projects WHERE user_id = ? ORDER BY created_at DESC LIMIT 6', [uid]);
    const [activities] = await db.query(
      'SELECT action, icon, created_at FROM activities WHERE user_id = ? ORDER BY created_at DESC LIMIT 8', [uid]);
    const [[interviewAgg]] = await db.query(
      'SELECT COUNT(*) AS sessions, COALESCE(MAX(score),0) AS best FROM interview_sessions WHERE user_id = ?', [uid]);

    // Skill readiness vs chosen career
    let readiness = null;
    if (user.career_goal && CAREERS[user.career_goal]) {
      const required = CAREERS[user.career_goal].requiredSkills;
      const mine = skills.map(s => s.skill);
      const have = required.filter(s => mine.includes(s));
      readiness = {
        career: CAREERS[user.career_goal].name,
        icon: CAREERS[user.career_goal].icon,
        percent: Math.round((have.length / required.length) * 100),
        have: have.length,
        total: required.length
      };
    }

    res.json({ user, uploads, skills, projects, activities, readiness, interviews: interviewAgg });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load dashboard.' });
  }
});

module.exports = router;
