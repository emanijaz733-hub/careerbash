// utils/validators.js — server-side validation (never trust the client)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Strong password: ≥8 chars, uppercase, lowercase, number, special char
function passwordIssues(pw = '') {
  const issues = [];
  if (pw.length < 8) issues.push('at least 8 characters');
  if (!/[A-Z]/.test(pw)) issues.push('an uppercase letter');
  if (!/[a-z]/.test(pw)) issues.push('a lowercase letter');
  if (!/[0-9]/.test(pw)) issues.push('a number');
  if (!/[^A-Za-z0-9]/.test(pw)) issues.push('a special character');
  return issues;
}

function isValidEmail(email = '') {
  return EMAIL_RE.test(email.trim());
}

function isValidName(name = '') {
  return name.trim().length >= 2 && name.trim().length <= 100;
}

function isValidGithubUrl(url = '') {
  return /^https?:\/\/(www\.)?github\.com\/[A-Za-z0-9-]{1,39}\/?$/.test(url.trim());
}

module.exports = { passwordIssues, isValidEmail, isValidName, isValidGithubUrl };
