/* auth.js — login & signup: client-side validation + live password strength.
   (Server re-validates everything — client checks are UX, not security.) */

const RULES = [
  { key: 'len',   test: p => p.length >= 8,        label: '8+ characters' },
  { key: 'upper', test: p => /[A-Z]/.test(p),      label: 'Uppercase letter' },
  { key: 'lower', test: p => /[a-z]/.test(p),      label: 'Lowercase letter' },
  { key: 'num',   test: p => /[0-9]/.test(p),      label: 'Number' },
  { key: 'spec',  test: p => /[^A-Za-z0-9]/.test(p), label: 'Special character' }
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setFieldError(input, msg) {
  const field = input.closest('.field');
  field.classList.toggle('invalid', !!msg);
  const err = field.querySelector('.error-msg');
  if (err) err.textContent = msg || '';
}

/* ── live password strength meter ─────────────────────────── */
function initPwMeter(pwInput) {
  const bars = $$('.pw-meter span');
  const label = $('.pw-label');
  const checks = $$('.pw-checks li');
  const COLORS = ['#fb7185', '#fb923c', '#fbbf24', '#a3e635', '#4ade80'];
  const WORDS  = ['Very weak', 'Weak', 'Okay', 'Strong', 'Excellent 🔥'];

  pwInput.addEventListener('input', () => {
    const pw = pwInput.value;
    const passed = RULES.map(r => r.test(pw));
    const score = passed.filter(Boolean).length;

    bars.forEach((b, i) => b.style.background = i < score ? COLORS[score - 1] : '');
    label.textContent = pw ? WORDS[Math.max(0, score - 1)] : '';
    label.style.color = pw ? COLORS[Math.max(0, score - 1)] : '';
    checks.forEach((li, i) => li.classList.toggle('ok', passed[i]));
  });
}

/* ── signup ───────────────────────────────────────────────── */
function initSignup() {
  const form = $('#signupForm');
  if (!form) return;
  initPwMeter($('#password'));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('#fullName'), email = $('#email'), pw = $('#password'), confirm = $('#confirm');
    let ok = true;

    setFieldError(name,  name.value.trim().length < 2 ? 'Please enter your full name.' : '');
    setFieldError(email, !EMAIL_RE.test(email.value) ? 'That doesn\u2019t look like a valid email.' : '');
    const failed = RULES.filter(r => !r.test(pw.value));
    setFieldError(pw, failed.length ? 'Password still needs: ' + failed.map(r => r.label.toLowerCase()).join(', ') : '');
    setFieldError(confirm, confirm.value !== pw.value ? 'Passwords don\u2019t match.' : '');
    ok = !$$('.field.invalid').length;
    if (!ok) return;

    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Creating your launchpad…';
    try {
      await api('/api/auth/signup', { method: 'POST', body: {
        fullName: name.value.trim(), email: email.value.trim(), password: pw.value } });
      toast('Welcome aboard! 🚀', 'success');
      setTimeout(() => location.href = '/profile', 800);   // land on profile to set things up
    } catch (err) {
      toast(err.message, 'error');
      btn.disabled = false; btn.textContent = 'Create account';
    }
  });
}

/* ── login ────────────────────────────────────────────────── */
function initLogin() {
  const form = $('#loginForm');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('#email'), pw = $('#password');
    setFieldError(email, !EMAIL_RE.test(email.value) ? 'Enter a valid email address.' : '');
    setFieldError(pw, !pw.value ? 'Password is required.' : '');
    if ($$('.field.invalid').length) return;

    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Logging in…';
    try {
      await api('/api/auth/login', { method: 'POST', body: { email: email.value.trim(), password: pw.value } });
      toast('Welcome back! ✨', 'success');
      const next = new URLSearchParams(location.search).get('next') || 'dashboard';
      setTimeout(() => location.href = '/' + next, 700);
    } catch (err) {
      toast(err.message, 'error');
      btn.disabled = false; btn.textContent = 'Log in';
    }
  });
}

document.addEventListener('cb:ready', () => { initSignup(); initLogin(); });
