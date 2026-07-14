// routes/analyze.js
// ─────────────────────────────────────────────────────────────
// The "AI" core: parses the uploaded resume PDF, pulls public
// GitHub repo data, detects skills, computes the skill gap for
// the chosen career, and serves recommendations + roadmap.
// ─────────────────────────────────────────────────────────────
const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const pdfjs = require('pdfjs-dist/legacy/build/pdf.js');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { SKILL_KEYWORDS, GITHUB_LANG_MAP, CAREERS } = require('../utils/career-data');

// ── extract all text from a PDF buffer (pdfjs-dist legacy) ──
async function extractPdfText(buffer) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
  let text = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map(it => it.str).join(' ') + '\n';
  }
  return text;
}

// ── skill detection over raw text ────────────────────────────
// Word-boundary matching so 'ux' can't fire inside "Linux",
// or 'ml' inside "html". Special regex chars in aliases (c++,
// node.js) are escaped first.
function detectSkills(text) {
  const lower = text.toLowerCase();
  const found = new Set();
  for (const { label, aliases } of SKILL_KEYWORDS) {
    const hit = aliases.some(a => {
      const escaped = a.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i').test(lower);
    });
    if (hit) found.add(label);
  }
  return [...found];
}

// ── fetch public GitHub data (no token needed for public info) ─
async function fetchGithubSkills(githubUrl) {
  const username = githubUrl.replace(/\/+$/, '').split('/').pop();
  const resp = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
    headers: { 'User-Agent': 'CareerBash', 'Accept': 'application/vnd.github+json' }
  });
  if (resp.status === 404) throw new Error('GitHub user not found — check the URL.');
  if (resp.status === 403) throw new Error('GitHub API rate limit hit — try again in a few minutes.');
  if (!resp.ok) throw new Error('GitHub profile could not be fetched right now.');
  const repos = await resp.json();

  const skills = new Set();
  const languages = {};
  for (const repo of repos) {
    if (repo.language) {
      languages[repo.language] = (languages[repo.language] || 0) + 1;
      if (GITHUB_LANG_MAP[repo.language]) skills.add(GITHUB_LANG_MAP[repo.language]);
    }
    // repo names/descriptions also carry signal (e.g. "yolo", "react")
    detectSkills(`${repo.name} ${repo.description || ''} ${(repo.topics || []).join(' ')}`)
      .forEach(s => skills.add(s));
  }
  if (repos.length > 0) skills.add('Git/GitHub');

  return {
    username,
    repoCount: repos.length,
    topLanguages: Object.entries(languages).sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([lang, count]) => ({ lang, count })),
    skills: [...skills]
  };
}

// ── POST /api/analyze — run full analysis ─────────────────────
router.post('/', requireAuth, async (req, res) => {
  try {
    const detected = { resume: [], github: [] };
    let githubMeta = null;

    // 1) Resume text extraction
    const [resumeRows] = await db.query(
      "SELECT stored_name FROM uploads WHERE user_id = ? AND file_type = 'resume' ORDER BY uploaded_at DESC LIMIT 1",
      [req.user.id]);
    if (resumeRows.length) {
      const filePath = path.join(__dirname, '..', 'uploads', resumeRows[0].stored_name);
      if (fs.existsSync(filePath)) {
        try {
          const text = await extractPdfText(fs.readFileSync(filePath));
          detected.resume = detectSkills(text || '');
        } catch (pdfErr) {
          console.error('PDF parse error:', pdfErr.message);
          // don't kill the whole analysis — GitHub can still be analyzed
        }
      }
    }

    // 2) GitHub analysis
    const [userRows] = await db.query('SELECT github_url, career_goal FROM users WHERE id = ?', [req.user.id]);
    const user = userRows[0];
    if (user.github_url) {
      try {
        githubMeta = await fetchGithubSkills(user.github_url);
        detected.github = githubMeta.skills;
      } catch (e) {
        githubMeta = { error: e.message };
      }
    }

    if (!resumeRows.length && !user.github_url) {
      return res.status(400).json({ error: 'Upload a resume or link your GitHub first — I need something to analyze.' });
    }

    // 3) Persist detected skills (upsert)
    await db.query('DELETE FROM user_skills WHERE user_id = ? AND source IN ("resume","github")', [req.user.id]);
    const inserts = [
      ...detected.resume.map(s => [req.user.id, s, 'resume']),
      ...detected.github.map(s => [req.user.id, s, 'github'])
    ];
    if (inserts.length) {
      await db.query('INSERT IGNORE INTO user_skills (user_id, skill, source) VALUES ?', [inserts]);
    }
    await db.query('INSERT INTO activities (user_id, action, icon) VALUES (?,?,?)',
      [req.user.id, `Ran skill analysis — ${new Set([...detected.resume, ...detected.github]).size} skills detected`, '🧠']);

    // 4) Skill gap vs career goal
    const allSkills = [...new Set([...detected.resume, ...detected.github])];
    let gap = null;
    if (user.career_goal && CAREERS[user.career_goal]) {
      const required = CAREERS[user.career_goal].requiredSkills;
      const have = required.filter(s => allSkills.includes(s));
      const missing = required.filter(s => !allSkills.includes(s));
      gap = {
        career: CAREERS[user.career_goal].name,
        have, missing,
        readiness: Math.round((have.length / required.length) * 100)
      };
    }

    res.json({ ok: true, detected, githubMeta, gap });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

// ── GET /api/analyze/recommendations ─────────────────────────
// Personalized: courses & projects that target MISSING skills first.
router.get('/recommendations', requireAuth, async (req, res) => {
  const [userRows] = await db.query('SELECT career_goal FROM users WHERE id = ?', [req.user.id]);
  const careerKey = userRows[0].career_goal;
  if (!careerKey || !CAREERS[careerKey])
    return res.status(400).json({ error: 'Pick a career goal on your Profile page first.' });

  const [skillRows] = await db.query('SELECT DISTINCT skill FROM user_skills WHERE user_id = ?', [req.user.id]);
  const mySkills = skillRows.map(r => r.skill);

  const career = CAREERS[careerKey];
  const missing = career.requiredSkills.filter(s => !mySkills.includes(s));
  const have = career.requiredSkills.filter(s => mySkills.includes(s));

  // Rank courses: ones that teach a missing skill float to the top
  const courses = career.courses.map(c => ({
    ...c,
    priority: missing.includes(c.skill) ? 'high' : 'explore',
    reason: missing.includes(c.skill)
      ? `Fills your gap in ${c.skill}`
      : `Deepens your existing ${c.skill}`
  })).sort((a, b) => (a.priority === 'high' ? -1 : 1) - (b.priority === 'high' ? -1 : 1));

  const projects = career.projects.map(p => ({
    ...p,
    priority: p.skills.some(s => missing.includes(s)) ? 'high' : 'explore'
  })).sort((a, b) => (a.priority === 'high' ? -1 : 1) - (b.priority === 'high' ? -1 : 1));

  res.json({
    career: { key: careerKey, name: career.name, icon: career.icon, tagline: career.tagline },
    skills: { have, missing, readiness: Math.round((have.length / career.requiredSkills.length) * 100) },
    courses, projects,
    roadmap: career.roadmap
  });
});

// ── GET /api/analyze/careers — list of tracks for pickers ────
router.get('/careers', (req, res) => {
  res.json({
    careers: Object.entries(CAREERS).map(([key, c]) =>
      ({ key, name: c.name, icon: c.icon, tagline: c.tagline }))
  });
});

module.exports = router;
