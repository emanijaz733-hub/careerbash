/* app.js — logic for the four logged-in pages.
   The page identifies itself via <body data-page="...">;
   shared.js fires `cb:ready` once the session check is done. */

document.addEventListener('cb:ready', () => {
  const page = document.body.dataset.page;
  if (page === 'dashboard') loadDashboard();
  if (page === 'profile') initProfile();
  if (page === 'recommendations') initRecommendations();
  if (page === 'interview') initInterview();
});

/* ════════════════════ DASHBOARD ═══════════════════════════ */
async function loadDashboard() {
  try {
    const d = await api('/api/dashboard');
    $('#dashName').textContent = d.user.full_name.split(' ')[0];

    // stat cards
    $('#statSkills').textContent = d.skills.length;
    $('#statDocs').textContent = d.uploads.length;
    $('#statProjects').textContent = d.projects.length;
    $('#statInterviews').textContent = d.interviews.sessions;
    $('#statBest').textContent = d.interviews.sessions ? `best score ${d.interviews.best}%` : 'no attempts yet';

    // readiness ring
    if (d.readiness) {
      $('#readinessWrap').innerHTML = `
        <div class="ring-chart" style="--p:0" id="ring"><b>0%</b></div>
        <p style="text-align:center;margin-top:.9rem;font-size:.88rem">
          ${d.readiness.icon} <b>${esc(d.readiness.career)}</b><br>
          <span style="color:var(--muted);font-size:.8rem">${d.readiness.have}/${d.readiness.total} core skills detected</span>
        </p>`;
      // animate the ring from 0 → value
      requestAnimationFrame(() => {
        let cur = 0; const target = d.readiness.percent;
        const t = setInterval(() => {
          cur = Math.min(cur + 2, target);
          const ring = $('#ring');
          if (!ring) return clearInterval(t);
          ring.style.setProperty('--p', cur);
          ring.querySelector('b').textContent = cur + '%';
          if (cur >= target) clearInterval(t);
        }, 18);
      });
    } else {
      $('#readinessWrap').innerHTML = `<div class="empty"><span class="e-icon">🎯</span>
        Pick a career goal on your <a href="/profile" style="color:var(--accent)">Profile</a> to unlock your readiness score.</div>`;
    }

    // skills list
    $('#skillList').innerHTML = d.skills.length
      ? `<div class="pill-row">${d.skills.map(s =>
          `<span class="pill" title="from ${s.source}">${esc(s.skill)}</span>`).join('')}</div>`
      : `<div class="empty"><span class="e-icon">🧠</span>No skills detected yet — upload a resume and run the analysis on your Profile.</div>`;

    // uploads
    $('#docList').innerHTML = d.uploads.length
      ? d.uploads.map(u => `
        <div class="file-row">
          <span>${u.file_type === 'resume' ? '📄' : '🏅'}</span>
          <div class="grow"><div class="name">${esc(u.original_name)}</div>
            <div class="meta">${u.file_type} · ${u.size_kb} KB · ${timeAgo(u.uploaded_at)}</div></div>
        </div>`).join('')
      : `<div class="empty"><span class="e-icon">📂</span>Nothing uploaded yet.</div>`;

    // activity feed
    $('#activityFeed').innerHTML = d.activities.length
      ? d.activities.map(a => `<li><span>${a.icon}</span><span>${esc(a.action)}</span>
          <span class="when">${timeAgo(a.created_at)}</span></li>`).join('')
      : `<li class="empty">Your story starts here ✨</li>`;
  } catch (err) { toast(err.message, 'error'); }
}

/* ════════════════════ PROFILE ═════════════════════════════ */
async function initProfile() {
  // greet + prefill
  const me = (await api('/api/auth/me')).user;
  $('#pfName').textContent = me.full_name;
  $('#pfEmail').textContent = me.email;
  if (me.github_url) $('#githubUrl').value = me.github_url;

  // career picker
  const { careers } = await api('/api/analyze/careers');
  $('#careerPick').innerHTML = careers.map(c => `
    <button class="career-card ${me.career_goal === c.key ? 'selected' : ''}" data-key="${c.key}">
      <span class="cc-icon">${c.icon}</span><h3>${c.name}</h3><p>${c.tagline}</p>
    </button>`).join('');
  $$('#careerPick .career-card').forEach(btn => btn.addEventListener('click', async () => {
    try {
      await api('/api/profile/career', { method: 'PUT', body: { career: btn.dataset.key } });
      $$('#careerPick .career-card').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      toast('Career goal locked in 🎯', 'success');
    } catch (e) { toast(e.message, 'error'); }
  }));

  // ── uploads (resume + certificates share one handler) ──
  function wireDropzone(zoneId, inputId, fileType) {
    const zone = $(zoneId), input = $(inputId);
    zone.addEventListener('click', () => input.click());
    ['dragover', 'dragleave', 'drop'].forEach(ev =>
      zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.toggle('drag', ev === 'dragover'); }));
    zone.addEventListener('drop', e => { if (e.dataTransfer.files[0]) upload(e.dataTransfer.files[0]); });
    input.addEventListener('change', () => { if (input.files[0]) upload(input.files[0]); });

    async function upload(file) {
      if (file.type !== 'application/pdf') return toast('PDF files only.', 'error');
      if (file.size > 5 * 1024 * 1024) return toast('Max file size is 5 MB.', 'error');
      const fd = new FormData();
      fd.append('file', file); fd.append('fileType', fileType);
      zone.innerHTML = 'Uploading… ⏳';
      try {
        const res = await fetch('/api/profile/upload', { method: 'POST', body: fd, credentials: 'same-origin' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        toast(data.message, 'success');
        loadUploads();
      } catch (e) { toast(e.message, 'error'); }
      zone.innerHTML = zone.dataset.label;
      input.value = '';
    }
  }
  wireDropzone('#resumeZone', '#resumeInput', 'resume');
  wireDropzone('#certZone', '#certInput', 'certificate');

  async function loadUploads() {
    const { uploads } = await api('/api/profile/uploads');
    $('#uploadList').innerHTML = uploads.length
      ? uploads.map(u => `
        <div class="file-row">
          <span>${u.file_type === 'resume' ? '📄' : '🏅'}</span>
          <div class="grow"><div class="name">${esc(u.original_name)}</div>
            <div class="meta">${u.file_type} · ${u.size_kb} KB · ${timeAgo(u.uploaded_at)}</div></div>
          <button class="icon-btn" data-id="${u.id}" title="Delete">🗑️</button>
        </div>`).join('')
      : `<div class="empty"><span class="e-icon">📂</span>No files yet — drop your resume above.</div>`;
    $$('#uploadList .icon-btn').forEach(b => b.addEventListener('click', async () => {
      await api('/api/profile/uploads/' + b.dataset.id, { method: 'DELETE' });
      toast('File removed.', 'success'); loadUploads();
    }));
  }
  loadUploads();

  // ── GitHub link ──
  $('#githubForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await api('/api/profile/github', { method: 'PUT', body: { githubUrl: $('#githubUrl').value } });
      toast('GitHub linked 🐙', 'success');
    } catch (err) { toast(err.message, 'error'); }
  });

  // ── projects ──
  async function loadProjects() {
    const { projects } = await api('/api/profile/projects');
    $('#projectList').innerHTML = projects.length
      ? projects.map(p => `
        <div class="file-row">
          <span>🛠️</span>
          <div class="grow"><div class="name">${esc(p.title)}</div>
            <div class="meta">${esc(p.tech_stack || '')} ${p.link ? `· <a href="${esc(p.link)}" target="_blank" rel="noopener" style="color:var(--accent)">link ↗</a>` : ''}</div></div>
          <button class="icon-btn" data-id="${p.id}" title="Delete">🗑️</button>
        </div>`).join('')
      : `<div class="empty"><span class="e-icon">🛠️</span>Add your first project — it counts more than you think.</div>`;
    $$('#projectList .icon-btn').forEach(b => b.addEventListener('click', async () => {
      await api('/api/profile/projects/' + b.dataset.id, { method: 'DELETE' });
      loadProjects();
    }));
  }
  loadProjects();

  $('#projectForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await api('/api/profile/projects', { method: 'POST', body: {
        title: $('#pjTitle').value, description: $('#pjDesc').value,
        techStack: $('#pjStack').value, link: $('#pjLink').value } });
      toast('Project added 🛠️', 'success');
      e.target.reset(); loadProjects();
    } catch (err) { toast(err.message, 'error'); }
  });

  // ── run analysis ──
  $('#analyzeBtn').addEventListener('click', async () => {
    const btn = $('#analyzeBtn');
    btn.disabled = true; btn.textContent = 'Analyzing… 🧠';
    try {
      const r = await api('/api/analyze', { method: 'POST' });
      const all = [...new Set([...r.detected.resume, ...r.detected.github])];
      let html = `<div class="pill-row" style="margin-bottom:1rem">${all.map(s => `<span class="pill have">${esc(s)}</span>`).join('') || '<span class="empty">No known skills detected — try adding more detail to your resume.</span>'}</div>`;
      if (r.githubMeta && !r.githubMeta.error) {
        html += `<p style="font-size:.85rem;color:var(--muted)">🐙 <b>${esc(r.githubMeta.username)}</b> — ${r.githubMeta.repoCount} public repos · top languages: ${r.githubMeta.topLanguages.map(l => esc(l.lang)).join(', ') || '—'}</p>`;
      } else if (r.githubMeta && r.githubMeta.error) {
        html += `<p style="font-size:.85rem;color:var(--danger)">GitHub: ${esc(r.githubMeta.error)}</p>`;
      }
      if (r.gap) {
        html += `<p style="margin-top:.8rem;font-size:.9rem"><b>${r.gap.readiness}% ready</b> for ${esc(r.gap.career)} — head to <a href="/recommendations" style="color:var(--accent)">Recommendations</a> to close the gap.</p>`;
      }
      $('#analysisResult').innerHTML = html;
      toast(`Analysis complete — ${all.length} skills detected`, 'success');
    } catch (err) { toast(err.message, 'error'); }
    btn.disabled = false; btn.textContent = '🧠 Analyze my skills';
  });
}

/* ═══════════════ RECOMMENDATIONS ══════════════════════════ */
async function initRecommendations() {
  let data;
  try { data = await api('/api/analyze/recommendations'); }
  catch (err) {
    $('#recBody').innerHTML = `<div class="glass empty" style="padding:3rem">
      <span class="e-icon">🎯</span>${esc(err.message)}<br><br>
      <a class="btn btn-primary btn-sm" href="/profile">Go to Profile</a></div>`;
    return;
  }

  $('#recCareer').innerHTML = `${data.career.icon} ${esc(data.career.name)} — <span class="dawn-text">${data.skills.readiness}% ready</span>`;

  // skill gap pills
  $('#gapWrap').innerHTML = `
    <div class="pill-row" style="margin-bottom:.6rem">${data.skills.have.map(s => `<span class="pill have">✓ ${esc(s)}</span>`).join('') || '<span class="empty">No matching skills yet — run the analysis on your Profile.</span>'}</div>
    <div class="pill-row">${data.skills.missing.map(s => `<span class="pill missing">+ ${esc(s)}</span>`).join('')}</div>`;

  // course + project cards (searchable)
  function courseCard(c) {
    return `<div class="glass hover-lift rec-card" data-search="${esc((c.title + ' ' + c.provider + ' ' + c.skill).toLowerCase())}">
      <div class="rc-top"><h3>${esc(c.title)}</h3><span class="tag ${c.priority}">${c.priority === 'high' ? 'closes a gap' : 'level up'}</span></div>
      <div class="provider">${esc(c.provider)}</div>
      <div class="why">${esc(c.reason)}</div>
      <div class="rc-foot"><span class="level">${esc(c.level)} · ${esc(c.skill)}</span>
        <a class="btn btn-ghost btn-sm" href="${esc(c.url)}" target="_blank" rel="noopener">Open ↗</a></div>
    </div>`;
  }
  function projectCard(p) {
    return `<div class="glass hover-lift rec-card" data-search="${esc((p.title + ' ' + p.skills.join(' ')).toLowerCase())}">
      <div class="rc-top"><h3>${esc(p.title)}</h3><span class="tag ${p.priority}">${p.priority === 'high' ? 'closes a gap' : 'portfolio+'}</span></div>
      <p style="font-size:.86rem;color:var(--muted)">${esc(p.desc)}</p>
      <div class="rc-foot"><span class="level">${p.skills.map(esc).join(' · ')}</span></div>
    </div>`;
  }
  $('#courseGrid').innerHTML = data.courses.map(courseCard).join('');
  $('#projectGrid').innerHTML = data.projects.map(projectCard).join('');

  // roadmap
  $('#roadmap').innerHTML = data.roadmap.map(ph => `
    <div class="rm-phase reveal in">
      <span class="months">Months ${ph.months}</span>
      <h3>${esc(ph.phase)}</h3>
      <ul>${ph.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
    </div>`).join('');

  // live search across both grids
  $('#recSearch').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    let visible = 0;
    $$('[data-search]').forEach(card => {
      const show = !q || card.dataset.search.includes(q);
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    $('#noResults').style.display = visible ? 'none' : 'block';
  });
}

/* ═══════════════ MOCK INTERVIEW ═══════════════════════════ */
async function initInterview() {
  const { careers } = await api('/api/analyze/careers');
  const me = (await api('/api/auth/me')).user;

  // ── setup screen: pick a track ──
  $('#ivPick').innerHTML = careers.map(c => `
    <button class="career-card ${me.career_goal === c.key ? 'selected' : ''}" data-key="${c.key}">
      <span class="cc-icon">${c.icon}</span><h3>${c.name}</h3><p>${c.tagline}</p>
    </button>`).join('');
  let picked = me.career_goal || null;
  $$('#ivPick .career-card').forEach(b => b.addEventListener('click', () => {
    $$('#ivPick .career-card').forEach(x => x.classList.remove('selected'));
    b.classList.add('selected'); picked = b.dataset.key;
  }));

  const QUESTION_TIME = 120; // seconds per question
  let questions = [], idx = 0, ratings = [], timer = null;

  $('#ivStart').addEventListener('click', async () => {
    if (!picked) return toast('Pick a career track first.', 'error');
    try {
      const r = await api('/api/interview/questions?career=' + picked);
      questions = r.questions; idx = 0; ratings = [];
      $('#ivSetup').style.display = 'none';
      $('#ivRun').style.display = 'block';
      showQuestion();
    } catch (e) { toast(e.message, 'error'); }
  });

  function showQuestion() {
    clearInterval(timer);
    const q = questions[idx];
    $('#ivRun').innerHTML = `
      <div class="iv-progress">${questions.map((_, i) =>
        `<span class="${i < idx ? 'done' : ''}"></span>`).join('')}</div>
      <div class="glass iv-card">
        <span class="iv-type ${q.type}">${q.type} · Question ${idx + 1} of ${questions.length}</span>
        <div class="iv-q">${esc(q.q)}</div>
        <div class="iv-timer" id="ivTimer">2:00</div>
        <textarea class="iv-answer" id="ivAnswer" placeholder="Think out loud — outline your answer here. Speaking it aloud works even better."></textarea>
        <p style="font-size:.8rem;color:var(--muted);margin:1rem 0 .2rem">How confident were you with this one?</p>
        <div class="iv-rate" id="ivRate">${[1,2,3,4,5].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div>
        <button class="btn btn-primary" id="ivNext">${idx === questions.length - 1 ? 'Finish interview 🏁' : 'Next question →'}</button>
      </div>`;

    // countdown timer
    let left = QUESTION_TIME;
    timer = setInterval(() => {
      left--;
      const el = $('#ivTimer');
      if (!el) return clearInterval(timer);
      el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      if (left <= 15) el.classList.add('low');
      if (left <= 0) { clearInterval(timer); toast('Time! In a real interview you\u2019d wrap up now.', 'info'); }
    }, 1000);

    let rating = 3;
    $$('#ivRate button').forEach(b => b.addEventListener('click', () => {
      $$('#ivRate button').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel'); rating = +b.dataset.n;
    }));
    $$('#ivRate button')[2].classList.add('sel'); // default = 3

    $('#ivNext').addEventListener('click', () => {
      ratings.push(rating);
      idx++;
      if (idx < questions.length) showQuestion();
      else finish();
    });
  }

  async function finish() {
    clearInterval(timer);
    const score = Math.round((ratings.reduce((a, b) => a + b, 0) / (ratings.length * 5)) * 100);
    try {
      await api('/api/interview/complete', { method: 'POST', body: { career: picked, score, totalQ: questions.length } });
    } catch { /* non-fatal */ }
    const verdict = score >= 80 ? 'You\u2019re interview-ready. Go get it. 🚀'
      : score >= 55 ? 'Solid base — drill the weak questions and repeat.'
      : 'Rough edges are normal. Review the roadmap, then run this again.';
    $('#ivRun').innerHTML = `
      <div class="glass iv-card">
        <span class="iv-type Technical">Session complete</span>
        <div class="iv-q">Confidence score: <span class="dawn-text">${score}%</span></div>
        <p style="color:var(--muted);font-size:.92rem">${verdict}</p>
        <div style="display:flex;gap:.8rem;justify-content:center;margin-top:1.4rem;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="location.reload()">Run it again 🔁</button>
          <a class="btn btn-ghost" href="/recommendations">Study the gaps →</a>
        </div>
      </div>`;
  }
}
