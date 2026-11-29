/* CS2030 in 30 Days — app logic (no dependencies) */
(function () {
  'use strict';
  const C = window.CURRICULUM, X = window.EXAMS, R = window.REFERENCE, D = window.DIAGNOSTIC;
  const LESSONS = (window.LESSONS = window.LESSONS || {});
  window.registerLesson = (n, obj) => { LESSONS[n] = obj; };
  const app = document.getElementById('app');
  const KEY = 'cs2030.progress.v1';

  /* ---------- storage (localStorage with in-memory fallback) ---------- */
  const blank = () => ({ version: 1, created: new Date().toISOString(), days: {}, quiz: {}, ex: {}, check: {}, scores: [], errors: [], revision: {}, diag: null, mock: null });
  let mem = null;
  function load() {
    if (mem) return mem;
    try { const raw = localStorage.getItem(KEY); mem = raw ? Object.assign(blank(), JSON.parse(raw)) : blank(); }
    catch (e) { mem = blank(); }
    return mem;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* storage unavailable: keep in memory */ }
  }
  const S = () => load();

  /* ---------- helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content; };
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
  const dayById = (n) => C.days.find((d) => d.day === n);
  const statusOf = (n) => (S().days[n] && S().days[n].status) || 'todo';
  function setStatus(n, st) {
    const s = S(); s.days[n] = s.days[n] || {}; s.days[n].status = st;
    if (st === 'done') s.days[n].completed = new Date().toISOString();
    if (st === 'prog' && !s.days[n].started) s.days[n].started = new Date().toISOString();
    save();
  }
  function currentDay() { const d = C.days.find((x) => statusOf(x.day) !== 'done'); return d ? d.day : 30; }
  function pct() { return Math.round((C.days.filter((d) => statusOf(d.day) === 'done').length / C.days.length) * 100); }
  function hoursLeft() { return C.days.filter((d) => statusOf(d.day) !== 'done').reduce((a, d) => a + d.hours, 0); }
  function flagConcept(tag, wrong) {
    if (!tag) return; const s = S(); const r = (s.revision[tag] = s.revision[tag] || { wrong: 0, right: 0 });
    if (wrong) r.wrong++; else r.right++; save();
  }
  function conceptName(tag) { const ch = R.chapters.find((c) => c.id === tag); return ch ? ch.title : tag; }

  /* ---------- Java / shell highlighter ---------- */
  const KW = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public record return short static strictfp super switch synchronized this throw throws transient try var void volatile while true false null yield sealed permits non-sealed'.split(' '));
  function hlJava(src) {
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(@[A-Za-z]+)|\b(\d[\d_]*\.?\d*[dDfFlL]?)\b|\b([A-Za-z_$][\w$]*)\b/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1]) out += '<span class="tk-com">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tk-str">' + esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="tk-ann">' + esc(m[3]) + '</span>';
      else if (m[4]) out += '<span class="tk-num">' + esc(m[4]) + '</span>';
      else if (m[5]) {
        const w = m[5];
        if (KW.has(w)) out += '<span class="tk-kw">' + w + '</span>';
        else if (/^[A-Z]/.test(w)) out += '<span class="tk-type">' + w + '</span>';
        else out += w;
      }
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }
  function hlShell(src) {
    return src.split('\n').map((line) => {
      const m = line.match(/^(jshell>|\s+\.\.\.>|\$|>|PS [^>]*>|C:\\[^>]*>)(.*)$/);
      if (m) return '<span class="tk-prompt">' + esc(m[1]) + '</span>' + (/jshell|\.\.\./.test(m[1]) ? hlJava(m[2]) : esc(m[2]));
      if (/^\|/.test(line)) return '<span class="tk-com">' + esc(line) + '</span>';
      return '<span class="tk-out">' + esc(line) + '</span>';
    }).join('\n');
  }
  function codeBlock(code, lang, cap) {
    const body = lang === 'java' ? hlJava(code) : lang === 'shell' || lang === 'jshell' ? hlShell(code) : esc(code);
    const label = { java: 'Java', shell: 'Terminal', jshell: 'JShell', python: 'Python', text: 'Text' }[lang] || lang || 'Code';
    return '<div class="codewrap"><div class="codebar"><span>' + label + '</span><span><button type="button" data-wrap>Wrap</button> <button type="button" data-copy>Copy</button></span></div><pre class="code">' + body + '</pre></div>' + (cap ? '<p class="codecap">' + cap + '</p>' : '');
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy],[data-wrap]'); if (!b) return;
    const pre = b.closest('.codewrap').querySelector('pre');
    if (b.hasAttribute('data-wrap')) { pre.classList.toggle('wrap'); return; }
    const txt = pre.innerText;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('Copied'), () => toast('Copy failed'));
  });

  /* ---------- block renderers ---------- */
  function renderBlocks(blocks, ctx) {
    const frag = document.createDocumentFragment();
    blocks.forEach((b) => frag.appendChild(renderBlock(b, ctx)));
    return frag;
  }
  function renderBlock(b, ctx) {
    switch (b.type) {
      case 'p': return h('<p>' + b.html + '</p>');
      case 'html': return h('<div>' + b.html + '</div>');
      case 'h': return h('<h3>' + esc(b.text) + '</h3>');
      case 'list': return h('<' + (b.ordered ? 'ol' : 'ul') + ' class="obj">' + b.items.map((i) => '<li>' + i + '</li>').join('') + '</' + (b.ordered ? 'ol' : 'ul') + '>');
      case 'code': return h(codeBlock(b.code, b.lang || 'java', b.caption));
      case 'note': return h('<div class="note ' + (b.kind || '') + '"><span class="nt">' + esc(b.title || { tip: 'Tip', warn: 'Watch out', exam: 'Exam connection', py: 'Python vs Java' }[b.kind] || 'Note') + '</span>' + b.html + '</div>');
      case 'table': return h('<div class="tablewrap"><table><thead><tr>' + b.head.map((x) => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + b.rows.map((r) => '<tr>' + r.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>');
      case 'diagram': return h('<div class="diagram">' + b.svg + '</div>' + (b.caption ? '<p class="codecap">' + b.caption + '</p>' : ''));
      case 'steps': return stepsBlock(b);
      case 'mcq': return mcqBlock(b, ctx);
      case 'predict': return predictBlock(b, ctx);
      case 'exercise': return exerciseBlock(b, ctx);
      case 'checklist': return checklistBlock(b, ctx);
      default: return h('<p class="muted">[unknown block ' + esc(b.type) + ']</p>');
    }
  }
  function stepsBlock(b) {
    const el = h('<div class="steps card"><div class="eyebrow">Worked example</div><h3>' + esc(b.title) + '</h3>' + (b.intro ? '<p>' + b.intro + '</p>' : '') +
      b.steps.map((s, i) => '<div class="step"><b>Step ' + (i + 1) + '.</b> ' + s.html + (s.code ? codeBlock(s.code, s.lang || 'java') : '') + '</div>').join('') +
      '<div class="btn-row"><button type="button" class="btn-primary" data-next>Show step 1</button><button type="button" data-all>Show all</button></div><div class="counter">0 / ' + b.steps.length + ' steps shown</div></div>').firstElementChild;
    const steps = el.querySelectorAll('.step'); let i = 0;
    const upd = () => { el.querySelector('.counter').textContent = i + ' / ' + steps.length + ' steps shown'; const nb = el.querySelector('[data-next]'); if (i >= steps.length) { nb.disabled = true; nb.textContent = 'All steps shown'; } else nb.textContent = 'Show step ' + (i + 1); };
    el.querySelector('[data-next]').onclick = () => { if (i < steps.length) steps[i++].classList.add('shown'); upd(); };
    el.querySelector('[data-all]').onclick = () => { steps.forEach((s) => s.classList.add('shown')); i = steps.length; upd(); };
    return el;
  }
  function mcqBlock(b) {
    const prev = S().quiz[b.id];
    const el = h('<div class="quiz"><div class="qh">' + esc(b.label || 'Check') + (b.concept ? ' · ' + esc(conceptName(b.concept)) : '') + '</div><div class="q">' + b.q + '</div>' + (b.code ? codeBlock(b.code, b.lang || 'java') : '') +
      '<div class="opts">' + b.options.map((o, i) => '<button type="button" data-i="' + i + '">' + String.fromCharCode(65 + i) + '. ' + o + '</button>').join('') + '</div><div class="fb"></div></div>').firstElementChild;
    const show = (i, record) => {
      const ok = i === b.answer;
      el.querySelectorAll('.opts button').forEach((bt, j) => { bt.classList.toggle('right', j === b.answer); bt.classList.toggle('wrong', j === i && !ok); });
      el.querySelector('.fb').innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? 'Correct.' : 'Not quite.') + '</b> ' + b.explain + '</div>';
      if (record) { const s = S(); const q = (s.quiz[b.id] = s.quiz[b.id] || { attempts: 0 }); q.attempts++; if (q.first === undefined) { q.first = ok; flagConcept(b.concept, !ok); } q.last = ok; save(); }
    };
    el.querySelectorAll('.opts button').forEach((bt) => (bt.onclick = () => show(+bt.dataset.i, true)));
    if (prev && prev.last !== undefined) el.querySelector('.fb').innerHTML = '<div class="hint small">Previously attempted (' + (prev.first ? 'right first time' : 'missed first time') + '). Answer again to review.</div>';
    return el;
  }
  const norm = (s) => String(s).replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trim();
  function predictBlock(b) {
    const el = h('<div class="quiz"><div class="qh">' + esc(b.label || 'Predict the output') + (b.concept ? ' · ' + esc(conceptName(b.concept)) : '') + '</div><div class="q">' + b.q + '</div>' + (b.code ? codeBlock(b.code, b.lang || 'java') : '') +
      '<textarea rows="' + (b.rows || 3) + '" placeholder="Type exactly what is printed" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea><div class="btn-row"><button type="button" class="btn-primary" data-chk>Check</button><button type="button" data-rev>Reveal</button></div><div class="fb"></div></div>').firstElementChild;
    const ta = el.querySelector('textarea');
    const accepted = [b.answer].concat(b.accept || []).map(norm);
    el.querySelector('[data-chk]').onclick = () => {
      const ok = accepted.includes(norm(ta.value));
      el.querySelector('.fb').innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? 'Correct.' : 'Not matching yet.') + '</b> ' + (ok ? b.explain : 'Check spacing, line breaks and every character. Try again, or reveal.') + '</div>';
      const s = S(); const q = (s.quiz[b.id] = s.quiz[b.id] || { attempts: 0 }); q.attempts++; if (q.first === undefined) { q.first = ok; flagConcept(b.concept, !ok); } q.last = ok; save();
    };
    el.querySelector('[data-rev]').onclick = () => { el.querySelector('.fb').innerHTML = '<div class="feedback"><b>Expected:</b>' + codeBlock(b.answer, 'text') + b.explain + '</div>'; const s = S(); if (!s.quiz[b.id]) { s.quiz[b.id] = { attempts: 1, first: false, last: false }; flagConcept(b.concept, true); save(); } };
    return el;
  }
  function exerciseBlock(b) {
    const st = S().ex[b.id] || {};
    const el = h('<div class="quiz"><div class="qh"><span class="level l' + b.level + '">L' + b.level + ' ' + ['', 'Recognition', 'Guided', 'Independent', 'Exam transfer'][b.level] + '</span>' + esc(b.title) + '</div><div class="q">' + b.prompt + '</div>' + (b.code ? codeBlock(b.code, b.lang || 'java') : '') +
      '<div class="hints"></div><div class="btn-row">' + (b.hints && b.hints.length ? '<button type="button" data-hint>Hint 1 of ' + b.hints.length + '</button>' : '') + (b.solution ? '<button type="button" data-sol>Show solution</button>' : '') +
      '<button type="button" data-done class="' + (st.done ? 'btn-primary' : '') + '">' + (st.done ? '✓ Done' : 'Mark done') + '</button></div><div class="sol"></div></div>').firstElementChild;
    let hi = 0;
    const hb = el.querySelector('[data-hint]');
    if (hb) hb.onclick = () => { if (hi < b.hints.length) { el.querySelector('.hints').insertAdjacentHTML('beforeend', '<div class="hint"><b>Hint ' + (hi + 1) + ':</b> ' + b.hints[hi] + '</div>'); hi++; } if (hi >= b.hints.length) { hb.disabled = true; hb.textContent = 'No more hints'; } else hb.textContent = 'Hint ' + (hi + 1) + ' of ' + b.hints.length; const s = S(); s.ex[b.id] = Object.assign(s.ex[b.id] || {}, { hints: Math.max(hi, (s.ex[b.id] || {}).hints || 0) }); save(); };
    const sb = el.querySelector('[data-sol]');
    if (sb) sb.onclick = () => {
      if (!el.dataset.confirmed && !confirm('Have you made a real attempt first? Seeing the solution early weakens practice.')) return;
      el.dataset.confirmed = 1;
      el.querySelector('.sol').innerHTML = '<div class="feedback"><b>Solution</b>' + codeBlock(b.solution, b.solLang || 'java') + (b.explain || '') + '</div>';
      const s = S(); s.ex[b.id] = Object.assign(s.ex[b.id] || {}, { sawSolution: true }); save();
    };
    el.querySelector('[data-done]').onclick = (e) => { const s = S(); s.ex[b.id] = Object.assign(s.ex[b.id] || {}, { done: !((s.ex[b.id] || {}).done) }); save(); e.target.classList.toggle('btn-primary', s.ex[b.id].done); e.target.textContent = s.ex[b.id].done ? '✓ Done' : 'Mark done'; };
    return el;
  }
  function checklistBlock(b) {
    const st = S().check[b.id] || [];
    const el = h('<div class="card"><div class="eyebrow">' + esc(b.title || 'Mastery checkpoint') + '</div>' + (b.intro ? '<p class="small muted">' + b.intro + '</p>' : '') + b.items.map((it, i) => '<label class="check"><input type="checkbox" data-i="' + i + '"' + (st[i] ? ' checked' : '') + '><span>' + it + '</span></label>').join('') + '<p class="small muted cs"></p></div>').firstElementChild;
    const upd = () => { const a = S().check[b.id] || []; const n = a.filter(Boolean).length; el.querySelector('.cs').textContent = n + ' / ' + b.items.length + ' demonstrated' + (b.pass ? ' · pass mark ' + b.pass + '/' + b.items.length : ''); };
    el.querySelectorAll('input').forEach((cb) => (cb.onchange = () => { const s = S(); const a = (s.check[b.id] = s.check[b.id] || []); a[+cb.dataset.i] = cb.checked; save(); upd(); }));
    upd();
    return el;
  }

  /* ---------- views ---------- */
  function setNav(name) { document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === name)); }
  function phaseOf(n) { return C.phases.find((p) => n >= p.from && n <= p.to); }
  function roadmapHTML() {
    const cur = currentDay();
    return C.phases.map((p) => '<div class="phase-label">Phase ' + p.id + ' · ' + esc(p.title) + ' (Days ' + p.from + '–' + p.to + ')</div><div class="roadmap">' +
      C.days.filter((d) => d.day >= p.from && d.day <= p.to).map((d) => { const st = statusOf(d.day); return '<a href="#/day/' + d.day + '" class="' + (st !== 'todo' ? st : '') + (d.day === cur ? ' current' : '') + '" aria-label="Day ' + d.day + ': ' + esc(d.title) + ' (' + st + ')">' + d.day + (d.ready ? '<span class="dot" title="Lesson content ready"></span>' : '') + '</a>'; }).join('') + '</div>').join('') +
      '<div class="legend"><span><i style="background:var(--surface2)"></i>Not started</span><span><i style="background:var(--prog)"></i>In progress</span><span><i style="background:var(--done)"></i>Done</span><span><i style="background:var(--rev)"></i>Needs revision</span><span><i style="background:var(--accent);border-radius:50%"></i>Full lesson ready</span></div>';
  }
  function viewHome() {
    setNav('home');
    const s = S(), cur = dayById(currentDay()), p = pct();
    const weak = Object.entries(s.revision).filter(([, r]) => r.wrong > 0).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 5);
    const revDays = C.days.filter((d) => statusOf(d.day) === 'rev');
    const recent = s.scores.slice(-3).reverse();
    const upcoming = C.days.filter((d) => d.day > cur.day).slice(0, 2);
    app.innerHTML = '' +
      '<div class="card hero"><div class="eyebrow">Day ' + cur.day + ' of 30 · Phase ' + phaseOf(cur.day).id + '</div><h2>' + esc(cur.title) + '</h2><p class="muted small">' + esc(cur.topics.slice(0, 3).join(' · ')) + '</p><div class="bar" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + p + '%"></span></div><p class="small">' + p + '% complete · ~' + hoursLeft() + ' h of study left</p><div class="btn-row"><a class="btn btn-primary" href="#/day/' + cur.day + '">' + (statusOf(cur.day) === 'prog' ? 'Continue' : 'Start') + ' Day ' + cur.day + '</a>' + (!s.diag ? '<a class="btn" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.6)" href="#/diagnostic">Take diagnostic</a>' : '') + '</div></div>' +
      '<div class="grid2"><div class="stat"><div class="v">' + C.days.filter((d) => statusOf(d.day) === 'done').length + '/30</div><div class="l">days completed</div></div><div class="stat"><div class="v">' + examCountdown() + '</div><div class="l">days to CS2030 final (27 Apr 2027)</div></div></div>' +
      '<div class="card"><h3>Today\'s objectives</h3><ul class="obj">' + cur.objectives.map((o) => '<li>' + o + '</li>').join('') + '</ul></div>' +
      '<div class="card"><h3>30-day roadmap</h3>' + roadmapHTML() + '</div>' +
      '<div class="card"><h3>Needs revision</h3>' + (weak.length || revDays.length ? '<ul class="obj">' + revDays.map((d) => '<li><a href="#/day/' + d.day + '">Day ' + d.day + ': ' + esc(d.title) + '</a> (marked for revision)</li>').join('') + weak.map(([t, r]) => '<li>' + esc(conceptName(t)) + ' — ' + r.wrong + ' missed, ' + r.right + ' right first time · <a href="#/ref?c=' + encodeURIComponent(t) + '">review</a></li>').join('') + '</ul>' : '<p class="muted small">Nothing flagged yet. Questions you miss on the first try will appear here automatically.</p>') + '</div>' +
      '<div class="card"><h3>Recent assessments</h3>' + (recent.length ? '<ul class="obj">' + recent.map((r) => '<li>' + esc(r.label) + ': <b>' + r.score + '/' + r.max + '</b> <span class="muted small">' + r.date.slice(0, 10) + '</span></li>').join('') + '</ul>' : '<p class="muted small">No scores yet. Checkpoints and mock papers record scores in Progress.</p>') + '</div>' +
      '<div class="card"><h3>Coming up</h3><ul class="obj">' + upcoming.map((d) => '<li><a href="#/day/' + d.day + '">Day ' + d.day + ': ' + esc(d.title) + '</a> <span class="muted small">~' + d.hours + ' h</span></li>').join('') + '</ul></div>' +
      '<p class="foot">Progress is saved in this browser only. Back it up from <a href="#/progress">Progress → Export</a>.</p>';
  }
  function examCountdown() { const ms = new Date('2027-04-27T09:00:00+08:00') - new Date(); return Math.max(0, Math.ceil(ms / 86400000)); }
  function viewPlan() {
    setNav('plan');
    app.innerHTML = '<h1>30-day curriculum</h1><p class="muted">' + esc(C.summary) + '</p>' +
      '<div class="card"><dl class="kv"><dt>Budget</dt><dd>' + C.budget + '</dd><dt>Planned</dt><dd>' + C.days.reduce((a, d) => a + d.hours, 0) + ' h over 30 days</dd><dt>Realism</dt><dd>' + C.realism + '</dd></dl></div>' +
      C.phases.map((p) => '<h2>Phase ' + p.id + ': ' + esc(p.title) + '</h2><p class="muted small">' + esc(p.why) + '</p><ul class="daylist">' +
        C.days.filter((d) => d.day >= p.from && d.day <= p.to).map((d) => { const st = statusOf(d.day); return '<li><a href="#/day/' + d.day + '"><span class="num ' + st + '">' + d.day + '</span><span><span class="t">' + esc(d.title) + ' ' + (d.ready ? '<span class="pill acc">lesson ready</span>' : '') + (d.checkpoint ? ' <span class="pill">checkpoint</span>' : '') + '</span><span class="s">' + esc(d.topics.join(' · ')) + ' · ~' + d.hours + ' h</span></span></a></li>'; }).join('') + '</ul>').join('') +
      '<h2>Full schedule table</h2><div class="tablewrap"><table><thead><tr><th>Day</th><th>Topics</th><th>Prerequisites</th><th>Learning objectives</th><th>Practice</th><th>Exam connection</th><th>Hours</th><th>Mastery checkpoint</th></tr></thead><tbody>' +
      C.days.map((d) => '<tr><td><a href="#/day/' + d.day + '">' + d.day + '</a></td><td>' + esc(d.topics.join('; ')) + '</td><td>' + esc(d.prereq.join(', ') || '—') + '</td><td>' + d.objectives.join('<br>') + '</td><td>' + d.practice.join('<br>') + '</td><td>' + (d.exam.join('<br>') || '—') + '</td><td>' + d.hours + '</td><td>' + d.mastery + '</td></tr>').join('') + '</tbody></table></div>';
  }
  function loadLesson(n) {
    return new Promise((res) => {
      if (LESSONS[n]) return res(LESSONS[n]);
      const d = dayById(n); if (!d || !d.ready) return res(null);
      const sc = document.createElement('script'); sc.src = 'data/lessons/day' + String(n).padStart(2, '0') + '.js';
      sc.onload = () => res(LESSONS[n] || null); sc.onerror = () => res(null); document.head.appendChild(sc);
    });
  }
  async function viewDay(n) {
    setNav('plan');
    const d = dayById(n); if (!d) return viewNotFound();
    app.innerHTML = '<p class="loading">Loading Day ' + n + '…</p>';
    const L = await loadLesson(n);
    const st = statusOf(n);
    if (st === 'todo' && L) setStatus(n, 'prog');
    const refs = (d.ref || []).map((id) => R.chapters.find((c) => c.id === id)).filter(Boolean);
    const head = '<div class="lesson-head"><div class="eyebrow"><span>Day ' + n + ' · Phase ' + phaseOf(n).id + ' · ~' + d.hours + ' h</span><span class="pill ' + (statusOf(n) !== 'todo' ? statusOf(n) : '') + '">' + ({ todo: 'not started', prog: 'in progress', done: 'completed', rev: 'needs revision' }[statusOf(n)]) + '</span></div><h1>' + esc(d.title) + '</h1></div>';
    const meta = '<details class="sec" open><summary><span><span class="secno">0</span>Objectives &amp; prerequisites</span></summary><div class="body"><h4>By the end of today you can:</h4><ul class="obj">' + d.objectives.map((o) => '<li>' + o + '</li>').join('') + '</ul><h4>Prerequisites</h4><p>' + (d.prereq.length ? d.prereq.map(esc).join(', ') : 'None — this is the starting point.') + '</p>' + (refs.length ? '<h4>Reference chapters</h4><p>' + refs.map((c) => '<a href="#/ref?c=' + c.id + '">' + esc(c.title) + '</a>').join(' · ') + '</p>' : '') + (d.exam.length ? '<h4>Exam connection</h4><ul class="obj">' + d.exam.map((x) => '<li>' + x + '</li>').join('') + '</ul>' : '') + '</div></details>';
    app.innerHTML = head + meta;
    if (L) {
      L.sections.forEach((sec, i) => {
        const det = h('<details class="sec"' + (i === 0 ? ' open' : '') + '><summary><span><span class="secno">' + (i + 1) + '</span>' + esc(sec.title) + '</span>' + (sec.mins ? '<span class="pill">' + sec.mins + ' min</span>' : '') + '</summary><div class="body"></div></details>').firstElementChild;
        det.querySelector('.body').appendChild(renderBlocks(sec.blocks));
        app.appendChild(det);
      });
    } else {
      app.appendChild(h('<div class="card"><div class="eyebrow">Planned lesson</div><p>The full lesson for this day is released progressively as you reach it, so it can adapt to your checkpoint results. The plan below is fixed.</p><h3>Topics</h3><ul class="obj">' + d.topics.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul><h3>Practice</h3><ul class="obj">' + d.practice.map((t) => '<li>' + t + '</li>').join('') + '</ul><h3>Mastery checkpoint</h3><p>' + d.mastery + '</p></div>'));
    }
    const ctl = h('<div class="card"><h3>Finish the day</h3><p class="small muted">Mark complete only when the mastery checkpoint is met. Use "Needs revision" if you could follow along but could not reproduce it alone.</p><div class="btn-row"><button type="button" class="btn-primary" data-st="done">✓ Mark complete</button><button type="button" data-st="rev">Needs revision</button><button type="button" data-st="prog">In progress</button><button type="button" data-st="todo">Reset</button></div><div class="btn-row">' + (n > 1 ? '<a class="btn" href="#/day/' + (n - 1) + '">← Day ' + (n - 1) + '</a>' : '') + (n < 30 ? '<a class="btn" href="#/day/' + (n + 1) + '">Day ' + (n + 1) + ' →</a>' : '') + '</div></div>').firstElementChild;
    ctl.querySelectorAll('[data-st]').forEach((b) => (b.onclick = () => { setStatus(n, b.dataset.st); toast('Day ' + n + ': ' + b.textContent.replace('✓ ', '')); viewDay(n); }));
    app.appendChild(ctl);
    window.scrollTo(0, 0);
  }
  /* ---------- exams ---------- */
  function viewExams(sub) {
    setNav('exams');
    if (sub === 'types') return viewTypes();
    if (sub === 'mock') return viewMock();
    if (sub && sub.startsWith('mcq-')) return viewMcqKey(sub.slice(4));
    const s = S();
    app.innerHTML = '<h1>Exam preparation</h1><p class="muted">' + X.intro + '</p>' +
      '<div class="btn-row"><a class="btn btn-primary" href="#/exams/types">Question-type catalogue</a><a class="btn" href="#/exams/mock">Timed mock</a><a class="btn" href="#/exams/mcq-2425S2">2425S2 MCQ checker</a></div>' +
      '<h2>What the final looks like</h2><div class="card">' + X.format + '</div>' +
      '<h2>Past-year paper index</h2><div class="tablewrap"><table><thead><tr><th>Paper</th><th>Lecturer style</th><th>Format</th><th>Marks</th><th>Use in plan</th></tr></thead><tbody>' +
      X.papers.map((p) => '<tr><td><b>' + p.id + '</b><br><span class="small muted">' + p.when + '</span></td><td>' + p.style + '</td><td>' + p.format + '</td><td>' + p.marks + '</td><td>' + (p.reserved ? '<span class="pill rev">reserved: Day ' + p.reserved + '</span>' : '<span class="pill acc">' + p.use + '</span>') + '</td></tr>').join('') + '</tbody></table></div>' +
      '<p class="small muted">' + X.papersNote + '</p>' +
      '<h2>Coverage matrix</h2><p class="small muted">Frequency = number of the 6 papers containing the question type. Priority combines frequency, marks and how many later topics depend on it.</p><div class="tablewrap"><table><thead><tr><th>Type</th><th>Prerequisites</th><th>Past-year questions</th><th>Freq.</th><th>Difficulty</th><th>Priority</th><th>Required mastery</th><th>Days</th></tr></thead><tbody>' +
      X.types.map((t) => '<tr><td><a href="#/exams/types#' + t.id + '"><b>' + t.id + '</b> ' + esc(t.name) + '</a></td><td>' + esc(t.prereq) + '</td><td class="small">' + t.questions.join('; ') + '</td><td>' + t.freq + '/6</td><td>' + t.difficulty + '</td><td>' + t.priority + '</td><td class="small">' + t.mastery + '</td><td>' + t.days.join(', ') + '</td></tr>').join('') + '</tbody></table></div>' +
      '<h2>Terminal competencies</h2><div class="card"><ol class="obj">' + X.competencies.map((c) => '<li>' + c + '</li>').join('') + '</ol></div>' +
      '<h2>Concept dependency graph</h2><div class="diagram">' + X.depgraph + '</div><p class="codecap">Read top to bottom: an arrow means "needed before". Day numbers are in brackets.</p>' +
      '<h2>Error log</h2><div class="card"><p class="small muted">Record every exam-style mistake. These feed the targeted revision sessions.</p><div class="btn-row"><a class="btn" href="#/progress">Open error log</a></div><p class="small">' + s.errors.length + ' mistakes logged.</p></div>';
  }
  function viewTypes() {
    app.innerHTML = '<p><a href="#/exams">← Exams</a></p><h1>Question-type catalogue</h1><p class="muted">Each type has a reusable reasoning framework. Learn the framework, not a single answer.</p>' +
      X.types.map((t) => '<details class="sec" id="' + t.id + '"><summary><span><span class="secno">' + t.id + '</span>' + esc(t.name) + '</span><span class="pill">' + t.priority + '</span></summary><div class="body"><p><b>Recognise it:</b> ' + t.recognise + '</p><p><b>Concept tested:</b> ' + t.concept + '</p><h4>Approach</h4><ol class="obj">' + t.approach.map((a) => '<li>' + a + '</li>').join('') + '</ol><h4>Common mistakes</h4><ul class="obj">' + t.mistakes.map((a) => '<li>' + a + '</li>').join('') + '</ul>' + (t.example ? '<h4>Worked example (original)</h4><p>' + t.example.q + '</p><details><summary class="btn btn-small">Reveal reasoning</summary>' + codeBlock(t.example.code, t.example.lang || 'java') + '<p>' + t.example.why + '</p></details>' : '') + '<h4>Variations to expect</h4><ul class="obj">' + t.variations.map((a) => '<li>' + a + '</li>').join('') + '</ul><p class="small muted">Appears in: ' + t.questions.join('; ') + '</p></div></details>').join('');
    if (location.hash.includes('#T')) { const id = location.hash.split('#').pop(); const el = document.getElementById(id); if (el) { el.open = true; el.scrollIntoView(); } }
  }
  function viewMcqKey(pid) {
    const K = X.mcq[pid]; if (!K) return viewNotFound();
    const s = S(); s.mcq = s.mcq || {}; const mine = (s.mcq[pid] = s.mcq[pid] || {});
    app.innerHTML = '<p><a href="#/exams">← Exams</a></p><h1>' + pid + ' Section A checker</h1><p class="muted">' + K.note + '</p><div class="card mcqgrid">' +
      K.items.map((it, i) => '<div><div class="mcqrow"><span class="qn">Q' + (i + 1) + '</span>' + ['A', 'B', 'C', 'D', 'E'].map((L) => '<button type="button" data-q="' + i + '" data-l="' + L + '" class="' + (mine[i] === L ? 'sel' : '') + '">' + L + '</button>').join('') + '<span class="small muted">' + esc(it.topic) + ' · unlocks Day ' + it.day + '</span></div><div class="fb small" id="fb' + i + '"></div></div>').join('') +
      '</div><div class="btn-row"><button type="button" class="btn-primary" id="mark">Mark my answers</button><button type="button" id="clear">Clear</button></div><div id="tot"></div>';
    app.querySelectorAll('.mcqrow button').forEach((b) => (b.onclick = () => { mine[b.dataset.q] = b.dataset.l; save(); app.querySelectorAll('[data-q="' + b.dataset.q + '"]').forEach((x) => x.classList.toggle('sel', x === b)); }));
    app.querySelector('#clear').onclick = () => { s.mcq[pid] = {}; save(); viewMcqKey(pid); };
    app.querySelector('#mark').onclick = () => {
      let sc = 0, att = 0;
      K.items.forEach((it, i) => {
        const a = mine[i]; if (!a) return; att++;
        const ok = a === it.ans; if (ok) sc++;
        app.querySelectorAll('[data-q="' + i + '"]').forEach((x) => { x.classList.remove('sel'); if (x.dataset.l === it.ans) x.classList.add('right'); else if (x.dataset.l === a) x.classList.add('wrong'); });
        app.querySelector('#fb' + i).innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'bad') + '">' + it.why + '</div>';
        flagConcept(it.concept, !ok);
      });
      app.querySelector('#tot').innerHTML = '<div class="card"><b>' + sc + ' / ' + att + '</b> correct of those answered. <button type="button" class="btn-small" id="rec">Save score</button></div>';
      app.querySelector('#rec').onclick = () => { s.scores.push({ date: new Date().toISOString(), label: pid + ' Section A (MCQ)', score: sc, max: K.items.length }); save(); toast('Score saved'); };
    };
  }
  let tick = null;
  function viewMock() {
    const s = S(); if (tick) { clearInterval(tick); tick = null; }
    const m = s.mock;
    if (!m) {
      app.innerHTML = '<p><a href="#/exams">← Exams</a></p><h1>Timed mock</h1><p class="muted">Simulates exam conditions. The timer keeps running if you close the page.</p><div class="card"><label>Paper<select id="mp">' + X.papers.map((p) => '<option value="' + p.id + '">' + p.id + ' · ' + p.marks + ' marks</option>').join('') + '<option value="custom">Custom / original set</option></select></label><br><label>Minutes<input id="mm" type="number" value="120" min="5" max="240" inputmode="numeric"></label><div class="note"><span class="nt">Conditions</span><p>Laptop: write answers as .java files or in JShell. Closed book (latest paper format): only the Java API page. No searching. Answer in order of marks per minute (see Exam strategy in Reference).</p></div><div class="btn-row"><button type="button" class="btn-primary" id="go">Start timer</button></div></div>';
      app.querySelector('#go').onclick = () => { s.mock = { paper: app.querySelector('#mp').value, mins: +app.querySelector('#mm').value || 120, start: Date.now() }; save(); viewMock(); };
      return;
    }
    const end = m.start + m.mins * 60000;
    app.innerHTML = '<p><a href="#/exams">← Exams</a></p><h1>Mock: ' + esc(m.paper) + '</h1><div class="card"><div class="timer" id="tm">--:--</div><div class="bar"><span id="tb" style="width:0"></span></div><p class="small muted" style="text-align:center">Finish at ' + new Date(end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</p></div><div class="card"><h3>Record your result</h3><p class="small muted">Mark against the solutions provided in chat after you submit your answers to me.</p><label>Score<input id="sc" type="number" inputmode="numeric"></label><br><label>Out of<input id="mx" type="number" inputmode="numeric" value="' + ((X.papers.find((p) => p.id === m.paper) || {}).marksNum || 40) + '"></label><div class="btn-row"><button type="button" class="btn-primary" id="fin">Save &amp; finish</button><button type="button" id="ab">Abandon</button></div></div>';
    const upd = () => { const left = Math.max(0, end - Date.now()); const mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000); const el = document.getElementById('tm'); if (!el) { clearInterval(tick); return; } el.textContent = String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0'); document.getElementById('tb').style.width = (100 - (left / (m.mins * 60000)) * 100) + '%'; if (left === 0) el.textContent = 'Time!'; };
    upd(); tick = setInterval(upd, 1000);
    app.querySelector('#fin').onclick = () => { const sc = +app.querySelector('#sc').value, mx = +app.querySelector('#mx').value; if (!mx) return toast('Enter the maximum'); s.scores.push({ date: new Date().toISOString(), label: 'Mock ' + m.paper + ' (' + Math.round((Date.now() - m.start) / 60000) + ' min)', score: sc, max: mx }); s.mock = null; save(); toast('Saved'); location.hash = '#/progress'; };
    app.querySelector('#ab').onclick = () => { if (confirm('Abandon this mock?')) { s.mock = null; save(); viewMock(); } };
  }
  /* ---------- reference ---------- */
  function viewRef(q) {
    setNav('ref');
    const params = new URLSearchParams((location.hash.split('?')[1] || ''));
    const chap = params.get('c') || '';
    app.innerHTML = '<h1>Reference</h1><p class="muted">Your CS2030 knowledge base, organised by dependency. Search syntax, concepts and error messages.</p><div class="search"><input id="rq" type="search" placeholder="Search e.g. flatMap, cannot find symbol, static" autocomplete="off" value="' + esc(q || '') + '"></div><div class="filterbar" id="fb"><button type="button" data-c="" class="' + (!chap ? 'on' : '') + '">All</button>' + R.chapters.map((c) => '<button type="button" data-c="' + c.id + '" class="' + (chap === c.id ? 'on' : '') + '">' + c.n + '. ' + esc(c.short || c.title) + '</button>').join('') + '</div><div id="rl"></div>' +
      '<h2>Guide contents</h2><div class="card"><ol class="obj">' + R.chapters.map((c) => '<li><a href="#/ref?c=' + c.id + '">' + esc(c.title) + '</a> <span class="small muted">Days ' + c.days.join(', ') + '</span><br><span class="small muted">' + esc(c.covers) + '</span></li>').join('') + '</ol></div>';
    let cur = chap;
    const draw = () => {
      const term = app.querySelector('#rq').value.trim().toLowerCase();
      const list = R.entries.filter((e) => (!cur || e.ch === cur) && (!term || (e.title + ' ' + e.body + ' ' + (e.keys || '') + ' ' + (e.code || '')).toLowerCase().includes(term)));
      app.querySelector('#rl').innerHTML = (list.length ? list.map((e) => '<div class="card refentry"><div class="eyebrow">' + esc(conceptName(e.ch)) + '</div><h3>' + esc(e.title) + '</h3><p>' + e.body + '</p>' + (e.code ? codeBlock(e.code, e.lang || 'java') : '') + (e.mistake ? '<div class="note warn"><span class="nt">Common mistake</span><p>' + e.mistake + '</p></div>' : '') + '<div class="tags">' + (e.days || []).map((d) => '<a class="pill acc" href="#/day/' + d + '">Day ' + d + '</a>').join('') + (e.exam || []).map((x) => '<span class="pill">' + esc(x) + '</span>').join('') + '</div></div>').join('') : '<p class="muted">No entries match. Entries are added as each lesson is released.</p>');
    };
    app.querySelector('#rq').oninput = draw;
    app.querySelectorAll('#fb button').forEach((b) => (b.onclick = () => { cur = b.dataset.c; app.querySelectorAll('#fb button').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    draw();
  }
  /* ---------- progress ---------- */
  function viewProgress() {
    setNav('progress');
    const s = S();
    const qs = Object.values(s.quiz); const firstRight = qs.filter((q) => q.first).length;
    const exDone = Object.values(s.ex).filter((e) => e.done).length;
    const concepts = Object.entries(s.revision).map(([t, r]) => ({ t, acc: Math.round((r.right / (r.right + r.wrong)) * 100), n: r.right + r.wrong })).sort((a, b) => a.acc - b.acc);
    const readiness = readinessEstimate();
    app.innerHTML = '<h1>Progress</h1><div class="grid2"><div class="stat"><div class="v">' + pct() + '%</div><div class="l">curriculum complete</div></div><div class="stat"><div class="v">' + (qs.length ? Math.round((firstRight / qs.length) * 100) + '%' : '—') + '</div><div class="l">first-try accuracy (' + qs.length + ' questions)</div></div><div class="stat"><div class="v">' + exDone + '</div><div class="l">exercises done</div></div><div class="stat"><div class="v">' + readiness.label + '</div><div class="l">exam readiness (estimate)</div></div></div>' +
      '<div class="card"><h3>Readiness estimate</h3><p class="small">' + readiness.text + '</p></div>' +
      '<div class="card"><h3>Concept accuracy</h3>' + (concepts.length ? concepts.map((c) => '<div style="margin:.5rem 0"><div class="small"><b>' + esc(conceptName(c.t)) + '</b> · ' + c.acc + '% (' + c.n + ')</div><div class="bar"><span style="width:' + c.acc + '%;background:' + (c.acc < 60 ? 'var(--rev)' : c.acc < 80 ? 'var(--prog)' : 'var(--done)') + '"></span></div></div>').join('') : '<p class="muted small">Answer lesson questions to populate this.</p>') + '</div>' +
      '<div class="card"><h3>Assessment scores</h3>' + (s.scores.length ? '<div class="tablewrap"><table><thead><tr><th>Date</th><th>Assessment</th><th>Score</th></tr></thead><tbody>' + s.scores.slice().reverse().map((r) => '<tr><td>' + r.date.slice(0, 10) + '</td><td>' + esc(r.label) + '</td><td>' + r.score + '/' + r.max + ' (' + Math.round((r.score / r.max) * 100) + '%)</td></tr>').join('') + '</tbody></table></div>' : '<p class="muted small">None yet.</p>') + '<details><summary class="btn btn-small">Add a score manually</summary><div style="margin-top:.6rem"><input id="sl" placeholder="e.g. Checkpoint 1"><div class="grid2" style="margin-top:.5rem"><input id="ss" type="number" placeholder="Score" inputmode="numeric"><input id="sm" type="number" placeholder="Out of" inputmode="numeric"></div><div class="btn-row"><button type="button" id="sadd" class="btn-primary">Add</button></div></div></details></div>' +
      '<div class="card"><h3>Error log</h3><p class="small muted">Write down every mistake from practice or a mock. Be specific about the misconception.</p><div id="el">' + (s.errors.length ? s.errors.slice().reverse().map((e, i) => '<details class="sec"><summary><span>' + esc(e.q) + '</span><span class="pill">' + e.date.slice(0, 10) + '</span></summary><div class="body"><dl class="kv"><dt>My reasoning</dt><dd>' + esc(e.wrong) + '</dd><dt>Misconception</dt><dd>' + esc(e.mis) + '</dd><dt>Correct principle</dt><dd>' + esc(e.principle) + '</dd><dt>How to avoid</dt><dd>' + esc(e.avoid) + '</dd><dt>Follow-up</dt><dd>' + esc(e.follow) + '</dd></dl><button type="button" class="btn-small" data-del="' + (s.errors.length - 1 - i) + '">Delete</button></div></details>').join('') : '<p class="muted small">No entries yet.</p>') + '</div>' +
      '<details><summary class="btn btn-small">Log a mistake</summary><div style="margin-top:.6rem;display:grid;gap:.5rem"><input id="e1" placeholder="Question (e.g. 2425S2 Q7, Day 8 ex 3)"><input id="e2" placeholder="My incorrect reasoning"><input id="e3" placeholder="Underlying misconception"><input id="e4" placeholder="Correct principle"><input id="e5" placeholder="How to avoid it"><input id="e6" placeholder="Follow-up question to retest"><button type="button" class="btn-primary" id="eadd">Save entry</button></div></details></div>' +
      '<div class="card"><h3>Backup &amp; sync</h3><p class="small">Progress lives in <b>this browser on this device</b> (localStorage). It does not sync between your iPhone and laptop, and is lost if you clear Safari website data. Export a backup weekly, and import it on the other device to move progress across.</p><div class="btn-row"><button type="button" class="btn-primary" id="exp">Export backup (.json)</button><label class="btn" for="imp">Import backup</label><input id="imp" type="file" accept="application/json,.json" style="display:none"></div><details><summary class="btn btn-small">Copy / paste instead</summary><textarea id="raw" rows="5" style="margin-top:.6rem"></textarea><div class="btn-row"><button type="button" id="rawout">Show my data</button><button type="button" id="rawin">Load pasted data</button></div></details><hr><button type="button" id="wipe" class="btn-small">Reset all progress</button></div>';
    app.querySelector('#sadd').onclick = () => { const l = app.querySelector('#sl').value.trim(), sc = +app.querySelector('#ss').value, mx = +app.querySelector('#sm').value; if (!l || !mx) return toast('Fill label and max'); s.scores.push({ date: new Date().toISOString(), label: l, score: sc, max: mx }); save(); viewProgress(); };
    app.querySelector('#eadd').onclick = () => { const v = (i) => app.querySelector('#e' + i).value.trim(); if (!v(1)) return toast('Add the question'); s.errors.push({ date: new Date().toISOString(), q: v(1), wrong: v(2), mis: v(3), principle: v(4), avoid: v(5), follow: v(6) }); save(); viewProgress(); };
    app.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => { if (confirm('Delete entry?')) { s.errors.splice(+b.dataset.del, 1); save(); viewProgress(); } }));
    app.querySelector('#exp').onclick = () => { const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cs2030-progress-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove(); };
    const importData = (txt) => { try { const o = JSON.parse(txt); if (!o || o.version !== 1 || !o.days) throw 0; mem = Object.assign(blank(), o); save(); toast('Progress imported'); viewProgress(); } catch (e) { toast('That file is not a valid backup'); } };
    app.querySelector('#imp').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => importData(r.result); r.readAsText(f); };
    app.querySelector('#rawout').onclick = () => { app.querySelector('#raw').value = JSON.stringify(s); };
    app.querySelector('#rawin').onclick = () => importData(app.querySelector('#raw').value);
    app.querySelector('#wipe').onclick = () => { if (confirm('Erase all progress on this device? Export first if unsure.')) { mem = blank(); save(); viewProgress(); } };
  }
  function readinessEstimate() {
    const s = S(); const mocks = s.scores.filter((r) => /^Mock/.test(r.label));
    if (!mocks.length) return { label: 'n/a', text: 'Not enough evidence yet. Readiness is only estimated from timed full papers (Days 26, 28, 29), not from completed days. Until then, use concept accuracy and checkpoint scores.' };
    const last = mocks.slice(-2); const avg = Math.round(last.reduce((a, r) => a + r.score / r.max, 0) / last.length * 100);
    const band = avg >= 75 ? 'Strong' : avg >= 55 ? 'Developing' : 'Not yet';
    return { label: avg + '%', text: band + ' — average of your last ' + last.length + ' timed mock(s) is ' + avg + '%. Treat this as ±10 points: one paper is a small sample, and the April 2027 paper may follow either lecturer\'s style.' };
  }
  /* ---------- diagnostic ---------- */
  function viewDiag() {
    setNav('home');
    const s = S();
    app.innerHTML = '<h1>Diagnostic</h1><p class="muted">' + D.intro + '</p><div id="dq"></div><div class="btn-row"><button type="button" class="btn-primary" id="dsub">Score my diagnostic</button></div><div id="dres"></div>';
    const box = app.querySelector('#dq');
    const answers = {};
    D.items.forEach((it, i) => {
      const el = h('<div class="quiz"><div class="qh">Q' + (i + 1) + ' · ' + esc(it.area) + '</div><div class="q">' + it.q + '</div>' + (it.code ? codeBlock(it.code, it.lang || 'python') : '') + '<div class="opts">' + it.options.map((o, j) => '<button type="button" data-j="' + j + '">' + String.fromCharCode(65 + j) + '. ' + o + '</button>').join('') + '</div></div>').firstElementChild;
      el.querySelectorAll('button[data-j]').forEach((b) => (b.onclick = () => { answers[i] = +b.dataset.j; el.querySelectorAll('button[data-j]').forEach((x) => x.classList.toggle('sel', x === b)); el.querySelectorAll('button[data-j]').forEach((x) => (x.style.borderColor = x === b ? 'var(--accent)' : '')); }));
      box.appendChild(el);
    });
    app.querySelector('#dsub').onclick = () => {
      const by = {}; let tot = 0;
      D.items.forEach((it, i) => { if (it.answer == null) return; by[it.area] = by[it.area] || { r: 0, n: 0 }; by[it.area].n++; if (answers[i] === it.answer) { by[it.area].r++; tot++; } });
      const self = D.items.map((it, i) => (it.answer == null ? answers[i] : null)).filter((x) => x != null);
      const graded = D.items.filter((it) => it.answer != null).length;
      const recs = D.recommend(by, tot, graded, answers);
      s.diag = { date: new Date().toISOString(), by, tot, graded, answers };
      s.scores.push({ date: s.diag.date, label: 'Diagnostic', score: tot, max: graded }); save();
      app.querySelector('#dres').innerHTML = '<div class="card"><h3>Result: ' + tot + ' / ' + graded + '</h3><div class="tablewrap"><table><thead><tr><th>Area</th><th>Score</th></tr></thead><tbody>' + Object.entries(by).map(([a, v]) => '<tr><td>' + esc(a) + '</td><td>' + v.r + '/' + v.n + '</td></tr>').join('') + '</tbody></table></div><h4>What this means for your plan</h4><ul class="obj">' + recs.map((r) => '<li>' + r + '</li>').join('') + '</ul><p class="small muted">Send me this score breakdown in chat and I will adjust Days 2–6.</p></div>' +
        D.items.map((it, i) => it.answer == null ? '' : '<div class="feedback ' + (answers[i] === it.answer ? 'ok' : 'bad') + '" style="margin:.4rem 0"><b>Q' + (i + 1) + ': ' + String.fromCharCode(65 + it.answer) + '.</b> ' + it.explain + '</div>').join('');
      app.querySelector('#dres').scrollIntoView({ behavior: 'smooth' });
    };
  }
  function viewNotFound() { app.innerHTML = '<h1>Not found</h1><p><a href="#/">Back to dashboard</a></p>'; }

  /* ---------- router ---------- */
  function route() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const path = hash.split('?')[0].split('#')[0];
    const parts = path.split('/').filter(Boolean);
    if (tick && parts[0] !== 'exams') { clearInterval(tick); tick = null; }
    if (!parts.length) viewHome();
    else if (parts[0] === 'plan') viewPlan();
    else if (parts[0] === 'day') viewDay(+parts[1]);
    else if (parts[0] === 'exams') viewExams(parts[1]);
    else if (parts[0] === 'ref') viewRef();
    else if (parts[0] === 'progress') viewProgress();
    else if (parts[0] === 'diagnostic') viewDiag();
    else viewNotFound();
    if (parts[0] !== 'day' && !(parts[0] === 'exams' && parts[1] === 'types' && location.hash.split('#').length > 2)) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
