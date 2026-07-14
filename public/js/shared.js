/* shared.js — navbar, theme, toasts, API helper, scroll reveals
   Loaded on every page. Pages declare themselves via <body data-page="..."> */

// ── tiny API helper (cookies ride along automatically) ──────
async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options,
    body: options.body && typeof options.body !== 'string'
      ? JSON.stringify(options.body) : options.body
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: res.status });
  return data;
}

// ── toast notifications ──────────────────────────────────────
function toast(msg, type = 'info') {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icon = type === 'success' ? '✅' : type === 'error' ? '⚠️' : '💡';
  el.innerHTML = `<span>${icon}</span><span></span>`;
  el.lastElementChild.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => { el.classList.add('hide'); setTimeout(() => el.remove(), 350); }, 3800);
}

// ── theme (persisted in localStorage) ────────────────────────
function initTheme() {
  const saved = localStorage.getItem('cb-theme') || 'dark';
  document.documentElement.dataset.theme = saved;
}
function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('cb-theme', next);
  const btn = document.querySelector('.theme-toggle');
  if (btn) btn.textContent = next === 'dark' ? '🌙' : '☀️';
}

// ── navbar (rendered by JS so every page stays in sync) ─────
function renderNav(loggedIn, page) {
  const publicLinks = [
    ['Home', '/'], ['About', '/about'], ['Contact', '/contact']
  ];
  const appLinks = [
    ['Dashboard', '/dashboard'], ['Profile', '/profile'],
    ['Recommendations', '/recommendations'], ['Mock Interview', '/interview'],
    ['Contact', '/contact']
  ];
  const links = (loggedIn ? appLinks : publicLinks)
    .map(([label, href]) => {
      const active = (href === '/' ? page === 'home' : href === '/' + page) ? 'class="active"' : '';
      return `<li><a href="${href}" ${active}>${label}</a></li>`;
    }).join('');

  const actions = loggedIn
    ? `<button class="btn btn-ghost btn-sm" id="logoutBtn">Log out</button>`
    : `<a href="/login" class="btn btn-ghost btn-sm">Log in</a>
       <a href="/signup" class="btn btn-primary btn-sm">Get started</a>`;

  const theme = document.documentElement.dataset.theme;
  document.getElementById('navbar').innerHTML = `
    <nav class="navbar">
      <div class="container">
        <a class="logo" href="${loggedIn ? '/dashboard' : '/'}">
          <span class="logo-mark">◆</span> Career<span class="dawn-text">Bash</span>
        </a>
        <ul class="nav-links" id="navLinks">${links}</ul>
        <div class="nav-actions">
          <button class="theme-toggle" title="Toggle theme" aria-label="Toggle theme">${theme === 'dark' ? '🌙' : '☀️'}</button>
          ${actions}
          <button class="hamburger" aria-label="Menu">☰</button>
        </div>
      </div>
    </nav>`;

  document.querySelector('.theme-toggle').addEventListener('click', toggleTheme);
  document.querySelector('.hamburger').addEventListener('click', () =>
    document.getElementById('navLinks').classList.toggle('open'));

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST' });
    toast('Logged out. See you soon 👋', 'success');
    setTimeout(() => location.href = '/', 700);
  });
}

// ── footer ───────────────────────────────────────────────────
function renderFooter() {
  const mount = document.getElementById('footer');
  if (!mount) return;
  mount.innerHTML = `
    <footer>
      <div class="container">
        <p>© ${new Date().getFullYear()} CareerBash — built to launch careers.</p>
        <div class="foot-links">
          <a href="/about">About</a><a href="/contact">Contact</a><a href="/signup">Join</a>
        </div>
      </div>
    </footer>`;
}

// ── reveal-on-scroll animations ──────────────────────────────
function initReveals() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

// ── boot sequence for every page ─────────────────────────────
initTheme();

document.addEventListener('DOMContentLoaded', async () => {
  const page = document.body.dataset.page || 'home';
  const isProtected = ['dashboard', 'profile', 'recommendations', 'interview'].includes(page);

  // check session (cheap call; also powers navbar state)
  let user = null;
  try { user = (await api('/api/auth/me')).user; } catch { /* not logged in */ }

  if (isProtected && !user) {
    location.href = '/login?next=' + page;   // guard protected pages
    return;
  }
  window.CB_USER = user;

  renderNav(!!user, page);
  renderFooter();
  initReveals();
  document.dispatchEvent(new CustomEvent('cb:ready', { detail: { user } }));
});

// tiny helpers used across pages
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function timeAgo(d) {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}
