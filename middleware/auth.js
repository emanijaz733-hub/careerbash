// middleware/auth.js — verifies the JWT stored in an httpOnly cookie
const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies.cb_token;
  if (!token) return res.status(401).json({ error: 'Not logged in' });

  try {
    // payload: { id, name, email }
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.clearCookie('cb_token');
    return res.status(401).json({ error: 'Session expired, please log in again' });
  }
}

module.exports = { requireAuth };
