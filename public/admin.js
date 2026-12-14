let me;
(async () => {
  me = await api('/me');
  if (me.status !== 200 || !me.admin) return loginForm();
  fillBar(me);
  dashboard();
})();

function loginForm() {
  $('app').innerHTML = `<form class="card login" id="f">
    ${frogSvg(80, 5)}
    <h1 class="display">Admin login</h1>
    <p class="sub">${me.status === 200 ? `You're signed in as ${esc(me.user.name)}. Logging in as admin replaces that session on this browser.` : 'For the organisers: test the contest and check that it’s running smoothly.'}</p>
    <label for="id">Admin ID</label><input id="id" autocomplete="username" required autocapitalize="off" spellcheck="false">
    <label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required>
    <button class="btn" id="go">Log in</button>
    <p class="err" id="err" role="alert"></p></form>`;
  $('f').onsubmit = async e => {
    e.preventDefault(); $('go').disabled = true; $('err').textContent = '';
    const r = await api('/admin/login', { id: $('id').value.trim(), password: $('pw').value });
    $('go').disabled = false;
    if (r.ok) return location.reload();
    $('err').textContent = r.error || 'Login failed.';
  };
}

let unsDay = null, unsData = null, unsQ = '';
// "Not solved yet": each number opens a WhatsApp chat (10-digit numbers get India's 91)
const digits = s => String(s || '').replace(/\D/g, '');
const wa = p => { const d = digits(p); return d.length === 10 ? '91' + d : d; };
// the phone search matches any part of a number; a pasted +91 number is cut to its last 10 digits
const unsQuery = () => { const q = digits(unsQ); return q.length > 10 ? q.slice(-10) : q; };
const unsShown = () => (unsData?.rows || []).filter(u => digits(u.phone).includes(unsQuery()));
async function loadUnsolved() {
  const r = await api('/admin/unsolved?day=' + unsDay), box = $('uns');
  if (!box) return;
  if (r.status !== 200 || r.error) { box.innerHTML = `<p class="bad">${esc(r.error || 'Could not load the list.')}</p>`; return; }
  unsData = r; drawUnsolved();
}
function drawUnsolved() {
  const r = unsData, box = $('uns'), q = unsQuery();
  if (!r || !box) return;
  const rows = unsShown(), tried = r.rows.filter(u => u.tried).length;
  box.innerHTML = `<p class="muted">${r.rows.length} of ${r.total} registered haven’t solved Day ${r.day}${tried ? `, ${tried} of them tried and haven’t got it Accepted yet` : ''}.${q ? ` <b>${rows.length} ${rows.length === 1 ? 'number contains' : 'numbers contain'} ${esc(q)}.</b>` : ''}</p>
    ${!rows.length && q ? `<p class="muted" style="margin-top:8px">No one on this list has a number containing ${esc(q)}. They may have solved Day ${r.day} already, or registered with another number.</p>` : ''}
    ${rows.length ? `<div class="scroll tall" style="margin-top:8px"><table><thead><tr><th>Name</th><th>Phone (WhatsApp)</th><th>Year · Branch</th><th>Lang</th><th>Day ${r.day}</th></tr></thead><tbody>
    ${rows.map(u => `<tr><td>${esc(u.name)}</td><td><a href="https://wa.me/${wa(u.phone)}" target="_blank" rel="noopener">${esc(u.phone)}</a></td><td>${esc(u.year)} · ${esc(u.branch)}</td><td>${esc(u.lang)}</td><td>${u.tried ? '<span class="amber">Tried</span>' : '<span class="muted">No submission</span>'}</td></tr>`).join('')}
    </tbody></table></div>` : ''}`;
}

const fmt = t => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
async function dashboard() {
  const S = await api('/admin/status');
  if (S.status !== 200) { $('app').innerHTML = `<p class="bad">${esc(S.error || 'Could not load the status.')}</p>`; return; }
  const sum = (kind, v) => S.last24h.filter(r => r.kind === kind && (!v || r.verdict === v)).reduce((a, r) => a + r.n, 0);
  const judgeErr = S.last24h.filter(r => r.verdict === 'IE').reduce((a, r) => a + r.n, 0);
  const missing = Array.from({ length: 30 }, (_, d) => d + 1).filter(d => !S.problems_loaded.includes(d));
  const maxSolves = Math.max(1, ...S.solves_per_day.map(r => r.n));
  const as = String(me.as ?? 'live');
  $('app').innerHTML = `
    <h1 class="display">Event control</h1>
    <p class="sub">Updated ${fmt(S.now)} · refreshes every minute</p>
    <div class="grid">
      <section class="card"><h2>Judge</h2>
        <div class="big ${S.judge.all ? 'ok' : S.judge.ok ? 'amber' : 'bad'}">${S.judge.all ? 'Online' : S.judge.ok ? 'Running on backup' : 'DOWN'}</div>
        <p class="muted">${S.judge.servers.map(s => `${s.name}: ${s.ok ? `<span class="ok">✓</span> ${s.ms} ms` : '<span class="bad">✗ not answering</span>'}`).join(' · ')}</p>
        <div class="row"><button class="btn ghost" id="selftest">Run a test submission</button></div>
        <p class="muted" id="st-out" style="margin-top:8px"></p></section>
      <section class="card"><h2>Contest clock (real time)</h2>
        <div class="big">${S.today ? 'Day ' + S.today : 'Not started'}</div>
        <p class="muted">${S.next_unlock ? `Day ${S.today + 1} surfaces ${fmt(S.next_unlock)} · in <b id="cd"></b>` : 'All 30 days are open.'}</p>
        <p class="muted">Day 1: ${fmt(Date.parse(S.start))}</p></section>
      <section class="card"><h2>Problems loaded</h2>
        <div class="big">${S.problems_loaded.filter(d => d >= 1).length}/30</div>
        <p class="muted">Plus ${S.problems_loaded.filter(d => d <= 0).length} warm-ups on the practice rock.</p>
        <p class="muted">${missing.length ? 'Not loaded yet:' : 'Every day is loaded.'}</p>
        <div class="days">${missing.map(d => `<b class="miss">${d}</b>`).join('')}</div>
        <div class="row"><a class="btn" href="/edit">Add or change questions</a></div></section>
    </div>
    <div class="stats">
      <div class="stat"><div class="big">${S.registrations}</div><span>Registered (+${S.registrations_24h} in 24 h)</span></div>
      <div class="stat"><div class="big">${S.active}</div><span>Have used the site</span></div>
      <div class="stat"><div class="big">${sum('submit')}</div><span>Submissions (24 h)</span></div>
      <div class="stat"><div class="big">${sum('submit', 'AC')}</div><span>Accepted (24 h)</span></div>
      <div class="stat"><div class="big">${sum('run')}</div><span>Runs (24 h)</span></div>
      <div class="stat ${judgeErr ? 'warn' : ''}"><div class="big">${judgeErr}</div><span>Judge errors (24 h)</span></div>
      <div class="stat ${S.stuck_pending ? 'warn' : ''}"><div class="big">${S.stuck_pending}</div><span>Stuck in judging</span></div>
    </div>
    <section class="card" style="margin-top:16px"><h2>Not solved yet</h2>
      ${S.today ? `<div class="row"><select id="unsday" aria-label="Day">${Array.from({ length: S.today }, (_, i) => S.today - i).map(d => `<option value="${d}">Day ${d}${d === S.today ? ' (today)' : ''}</option>`).join('')}</select>
        <input class="search" type="search" id="unsq" inputmode="numeric" autocomplete="off" placeholder="Search by phone number" aria-label="Search by phone number">
        <button class="btn ghost" id="unscopy">Copy numbers</button></div><div id="uns" style="margin-top:10px"><span class="ripple"></span></div>`
      : '<p class="muted">The contest hasn’t started yet.</p>'}</section>
    <div class="grid">
      <section class="card"><h2>Test it as a participant</h2>
        <p class="muted">Pick a moment in the contest. The pond, problems, hints, solutions and countdowns behave as they would then, and your submissions go through the real judge. Your admin account never shows on the leaderboard.</p>
        <div class="row"><select id="as2">${[['live', 'Live clock'], ['0', 'Before Day 1 (what people see now)'], ...Array.from({ length: 30 }, (_, i) => [String(i + 1), 'Day ' + (i + 1)])].map(([v, t]) => `<option value="${v}"${v === as ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="row"><a class="btn" href="/pond">Open the pond</a><a class="btn ghost" href="/day?n=0">Warm-ups</a><a class="btn ghost" href="/learn">Videos</a></div>
        <div class="row"><button class="btn ghost" id="replay">Replay the welcome tours</button><button class="btn ghost" id="reset">Reset my admin progress</button></div>
        <p class="muted" id="ad-out"></p></section>
      <section class="card"><h2>Solves per day</h2>
        ${S.solves_per_day.length ? `<div class="bars">${S.solves_per_day.map(r => `<div><span>${r.day >= 1 ? 'Day ' + r.day : 'Warm-up ' + (1 - r.day)}</span><i style="width:${Math.round(r.n / maxSolves * 100)}%"></i><span>${r.n}</span></div>`).join('')}</div>` : '<p class="muted">No solves yet.</p>'}</section>
      <section class="card"><h2>Exports</h2>
        <p class="muted">CSV files for the WhatsApp group, certificates and plagiarism checks.</p>
        <div class="row"><a class="btn ghost" href="/api/admin/export?what=users">Registrations</a><a class="btn ghost" href="/api/admin/export?what=submissions">Submissions + code</a></div></section>
    </div>
    <section class="card" style="margin-top:16px"><h2>Latest activity</h2><div class="scroll"><table>
      <thead><tr><th>When</th><th>Who</th><th>Day</th><th>Kind</th><th>Lang</th><th>Verdict</th><th>Tests</th><th>ms</th></tr></thead>
      <tbody>${S.recent.map(r => `<tr><td>${fmt(r.at)}</td><td>${esc(r.name)}</td><td>${r.day >= 1 ? r.day : 'W' + (1 - r.day)}</td><td>${esc(r.kind)}</td><td>${esc(r.lang)}</td><td><span class="v ${esc(r.verdict)}">${esc(r.verdict)}</span></td><td>${r.total ? r.passed + '/' + r.total : ''}</td><td>${r.time_ms ?? ''}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">Nothing yet.</td></tr>'}</tbody></table></div></section>`;

  if (S.next_unlock) { const off = Date.now() - S.now, tick = () => { const el = $('cd'); if (el) el.textContent = countdown(S.next_unlock - (Date.now() - off)); }; tick(); clearInterval(window._cd); window._cd = setInterval(tick, 1000); }
  if (S.today) {
    unsDay = unsDay && unsDay <= S.today ? unsDay : S.today;
    $('unsday').value = unsDay;
    $('unsday').onchange = e => { unsDay = +e.target.value; $('uns').innerHTML = '<span class="ripple"></span>'; loadUnsolved(); };
    $('unsq').value = unsQ;
    $('unsq').oninput = e => { unsQ = e.target.value; drawUnsolved(); };
    $('unscopy').onclick = async () => {
      const rows = unsShown(); // copies only the people shown, so a search narrows the copy too
      try { await navigator.clipboard.writeText(rows.map(u => u.phone).join('\n')); $('unscopy').textContent = `Copied ${rows.length} number${rows.length === 1 ? '' : 's'}`; }
      catch { $('unscopy').textContent = 'Copy failed'; }
      setTimeout(() => $('unscopy') && ($('unscopy').textContent = 'Copy numbers'), 2000);
    };
    loadUnsolved();
  }
  $('as2').onchange = e => { document.cookie = `as=${e.target.value}; Path=/; SameSite=Lax; Max-Age=43200`; location.reload(); };
  $('selftest').onclick = async () => {
    $('selftest').disabled = true; $('st-out').textContent = 'Submitting a known-good solution to warm-up 1…';
    const r = await api('/admin/selftest', {});
    $('selftest').disabled = false;
    $('st-out').innerHTML = r.runs ? r.runs.map(x => x.ok ? `<span class="ok">✓ ${x.name} accepted</span> all tests in ${(x.ms / 1000).toFixed(1)} s` : `<span class="bad">✗ ${x.name}: ${esc(x.message)}</span>`).join('<br>') : `<span class="bad">✗ ${esc(r.error || 'Failed')}</span>`;
  };
  $('replay').onclick = () => { ['leap:welcome', 'leap:tour', 'leap:seen'].forEach(k => { try { localStorage.removeItem(k); } catch {} }); $('ad-out').textContent = 'Done. Open the pond to see the welcome tour again.'; };
  $('reset').onclick = async () => {
    if (!confirm('Delete your admin submissions, solves, hints and lesson reads?')) return;
    const r = await api('/admin/reset', {}); $('ad-out').textContent = r.ok ? 'Your admin progress is cleared.' : 'Could not reset.';
  };
}
setInterval(() => me?.admin && document.visibilityState === 'visible' && !document.activeElement?.matches('select, input') && dashboard(), 60e3);
