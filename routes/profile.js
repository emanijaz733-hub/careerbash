// routes/profile.js — resume/certificate uploads, projects, GitHub link, career goal
const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { isValidGithubUrl } = require('../utils/validators');
const { CAREERS } = require('../utils/career-data');

// ── Multer config: PDFs only, 5 MB max, random filenames ────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) =>
    cb(null, crypto.randomBytes(12).toString('hex') + '.pdf')
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed.'));
  }
});

// ── POST /api/profile/upload  (field: file, body: fileType) ─
router.post('/upload', requireAuth, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No file received.' });

    const fileType = req.body.fileType === 'certificate' ? 'certificate' : 'resume';
    try {
      // Keep only one resume: replace the old one
      if (fileType === 'resume') {
        const [old] = await db.query(
          "SELECT stored_name FROM uploads WHERE user_id = ? AND file_type = 'resume'", [req.user.id]);
        for (const row of old) {
          const p = path.join(__dirname, '..', 'uploads', row.stored_name);
          if (fs.existsSync(p)) fs.unlinkSync(p);
        }
        await db.query("DELETE FROM uploads WHERE user_id = ? AND file_type = 'resume'", [req.user.id]);
      }

      await db.query(
        'INSERT INTO uploads (user_id, file_type, original_name, stored_name, size_kb) VALUES (?,?,?,?,?)',
        [req.user.id, fileType, req.file.originalname, req.file.filename, Math.round(req.file.size / 1024)]
      );
      await db.query('INSERT INTO activities (user_id, action, icon) VALUES (?,?,?)',
        [req.user.id, `Uploaded ${fileType}: ${req.file.originalname}`, '📄']);

      res.json({ ok: true, message: `${fileType === 'resume' ? 'Resume' : 'Certificate'} uploaded.` });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Upload failed on our side. Try again.' });
    }
  });
});

// ── GET /api/profile/uploads ─────────────────────────────────
router.get('/uploads', requireAuth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT id, file_type, original_name, size_kb, uploaded_at FROM uploads WHERE user_id = ? ORDER BY uploaded_at DESC',
    [req.user.id]);
  res.json({ uploads: rows });
});

// ── DELETE /api/profile/uploads/:id ──────────────────────────
router.delete('/uploads/:id', requireAuth, async (req, res) => {
  const [rows] = await db.query('SELECT stored_name FROM uploads WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id]);
  if (!rows.length) return res.status(404).json({ error: 'File not found.' });
  const p = path.join(__dirname, '..', 'uploads', rows[0].stored_name);
  if (fs.existsSync(p)) fs.unlinkSync(p);
  await db.query('DELETE FROM uploads WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.json({ ok: true });
});

// ── Projects CRUD ────────────────────────────────────────────
router.post('/projects', requireAuth, async (req, res) => {
  const { title, description, techStack, link } = req.body;
  if (!title || title.trim().length < 3)
    return res.status(400).json({ error: 'Project title must be at least 3 characters.' });

  await db.query(
    'INSERT INTO projects (user_id, title, description, tech_stack, link) VALUES (?,?,?,?,?)',
    [req.user.id, title.trim(), (description || '').trim(), (techStack || '').trim(), (link || '').trim()]);
  await db.query('INSERT INTO activities (user_id, action, icon) VALUES (?,?,?)',
    [req.user.id, `Added project: ${title.trim()}`, '🛠️']);
  res.status(201).json({ ok: true });
});

router.get('/projects', requireAuth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT id, title, description, tech_stack, link, created_at FROM projects WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id]);
  res.json({ projects: rows });
});

router.delete('/projects/:id', requireAuth, async (req, res) => {
  await db.query('DELETE FROM projects WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.json({ ok: true });
});

// ── PUT /api/profile/github ──────────────────────────────────
router.put('/github', requireAuth, async (req, res) => {
  const { githubUrl } = req.body;
  if (!isValidGithubUrl(githubUrl))
    return res.status(400).json({ error: 'Enter a valid GitHub profile URL, e.g. https://github.com/username' });

  await db.query('UPDATE users SET github_url = ? WHERE id = ?', [githubUrl.trim(), req.user.id]);
  await db.query('INSERT INTO activities (user_id, action, icon) VALUES (?,?,?)',
    [req.user.id, 'Linked GitHub profile', '🐙']);
  res.json({ ok: true });
});

// ── PUT /api/profile/career ──────────────────────────────────
router.put('/career', requireAuth, async (req, res) => {
  const { career } = req.body;
  if (!CAREERS[career]) return res.status(400).json({ error: 'Unknown career track.' });

  await db.query('UPDATE users SET career_goal = ? WHERE id = ?', [career, req.user.id]);
  await db.query('INSERT INTO activities (user_id, action, icon) VALUES (?,?,?)',
    [req.user.id, `Set career goal: ${CAREERS[career].name}`, '🎯']);
  res.json({ ok: true });
});

module.exports = router;
