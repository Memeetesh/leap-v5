let me, offset = 0, ticks = [];
const DAYS = 30, START = () => Date.parse(me.start);
const now = () => Date.now() - offset;              // server-corrected clock
const unlockAt = d => START() + (d - 1) * 864e5;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const phone = () => matchMedia('(max-width:899px)').matches;
const dateIST = (t, opts) => new Date(t).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', ...opts });
const when = t => dateIST(t, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + dateIST(t, { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();

(async () => {
  me = await api('/me');
  if (me.status === 401 && watching()) me = await spectatorMe();
  if (me.status === 401) { document.body.classList.add('gated'); return showGate($('gate')); }
  if (me.status !== 200) { $('gate').hidden = false; $('gate').innerHTML = `<div class="card gate">${frogSvg(80)}<h1 class="display">Hmm, the pond is foggy</h1><p>${esc(me.error || 'Something went wrong while loading your pond.')}</p><button class="btn" onclick="location.reload()">Try again</button></div>`; return; }
  offset = Date.now() - me.now;
  fillBar(me);
  // the pond page shows stats in the bar instead of navigation links
  const nav = document.querySelector('.bar nav');
  if (!me.spectator) {
    nav.querySelectorAll('a').forEach(a => a.remove());
    nav.insertAdjacentHTML('afterbegin', `<span class="chip hot" title="Day streak" aria-label="${me.streak} day streak">${flameIcon(18)}${me.streak}</span><button class="chip" id="ptschip" title="Lotus points: see your frog and badges" aria-label="${me.points} lotus points, see your frog and badges">${lotusIcon(18)}${me.points}</button>`);
    $('ptschip').onclick = () => phone() ? selectTab('badges') : $('badgesbox').scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
    drawBadges();
  } else view = 'all';
  $('app').hidden = false; $('tabs').hidden = false;
  drawPond();
  let w = innerWidth;
  addEventListener('resize', debounce(() => { if (innerWidth !== w) { w = innerWidth; drawPond(); } }, 150)); // phones fire resize on scroll (URL bar), ignore those
  drawToday();
  setInterval(() => ticks.forEach(f => f()), 1000);
  setupTabs();
  const want = { '#frog': 'badges', '#leaders': 'leaders' }[location.hash]; // links from the videos page's tab bar
  if (want) { history.replaceState(null, '', '/pond'); if (phone()) selectTab(want); else $(want === 'badges' ? 'badgesbox' : 'leaders').scrollIntoView({ block: 'start' }); }
  loadBoard();
  setInterval(() => document.visibilityState === 'visible' && loadBoard(), 120e3);
  if (!want) scrollToFocus();
  if (!want && !me.spectator && !store.get('leap:welcome')) setTimeout(welcome, 700); // a tab picked from the videos page wins over the tour
})();

// first visit: a short guided tour of the pond (once per device; the admin dashboard can replay it)
function welcome() {
  const first = me.user.name.split(/\s+/)[0], pre = me.today === 0, ph = phone();
  selectTab('pond');
  runTour([
    { center: true, title: `Welcome to the pond, ${esc(first)}`, body: 'LEAP v5 is 30 days of DSA: one lily pad, one problem, every day. Here’s a quick look around. It takes about 20 seconds.', primary: ['Show me around', null] },
    pre ? { sel: '.bubble', title: 'The pond wakes up soon', body: `All 30 pads are underwater for now. The first one surfaces at <b>${esc(when(unlockAt(1)))}</b> IST, and one more comes up every morning after that.` }
        : { sel: '.pad.today', title: 'Today’s pad', body: 'A new pad surfaces at 6:00 AM every day. Solve its problem to hop onto it and make a lotus bloom.' },
    { sel: '[data-day="1"]', title: 'Tap any pad', body: pre ? 'It tells you what’s coming and exactly when it surfaces. Missed a day later on? Late solves still count toward your streak.' : 'Open its problem, or see when it surfaces. Late solves still count toward your streak.' },
    { sel: '.rock', title: 'Warm up on the practice rock', body: `${warmIds(me).length} short warm-ups for beginners, always open and never scored. Start here to learn the editor, <b>Run</b> and <b>Submit</b>.` },
    { sel: ph ? '#tabs [data-t=videos]' : '#videobox', title: 'Warm-up videos, picked for you', body: 'Short YouTube lessons in the language you code in, in English or Hindi, in the order that suits your level.' },
    { sel: () => document.querySelector('.bar nav'), title: 'Streak and lotus points', body: `${flameIcon(15)} counts the days you’ve solved in a row. ${lotusIcon(15)} lotus points grow with every solve, with extra for solving the same day, on your first try, or without hints.` },
    { sel: ph ? '#tabs [data-t=badges]' : '#badgesbox', title: 'Level up your frog', body: 'Points take your frog from Tadpole to Pond Legend (it gets a new outfit at every level), and you collect badges along the way.' },
    { sel: ph ? '#tabs [data-t=leaders]' : '#leaders', title: 'Race your league', body: 'The leaderboard puts you with frogs at your level, so beginners race beginners.' },
    { sel: ph ? '#help' : '#help-d', title: 'Forget something?', body: 'This button explains what every pad means, when they surface and how points work. You can replay this tour from there too.' },
    { center: true, lvl: 2, title: 'You’re all set', body: pre ? 'Come back when the first pad surfaces. Until then, the warm-ups on the practice rock are waiting for you.' : 'Today’s pad is waiting. Good luck, and have fun.',
      primary: pre ? ['Start the warm-ups →', () => location.href = '/day?n=' + nextWarm(me)] : ['Solve today’s problem →', () => location.href = '/day?n=' + me.today], secondary: 'Explore the pond' },
  ], { key: 'leap:welcome', done: scrollToFocus });
}

function debounce(f, ms) { let t; return () => { clearTimeout(t); t = setTimeout(f, ms); }; }

// ---------- the pond ----------
const STEP = 104, TOP = 150, BOTTOM = 190; // bottom room keeps the practice rock clear of the floating button
const padSize = d => d === DAYS ? 92 : d % 7 === 0 ? 80 : 70;
function layout() {
  const W = $('path').clientWidth || innerWidth, H = TOP + DAYS * STEP + BOTTOM;
  const amp = Math.min(W * .27, 150);
  // node 0 is the practice rock, 1..30 the days; a gentle snake that turns once a week
  // the finish island is the biggest pad, so it gets a little extra water above Day 29
  const pts = Array.from({ length: DAYS + 1 }, (_, i) => ({ x: W / 2 + amp * Math.sin(i * Math.PI / 3.5), y: H - BOTTOM - i * STEP - (i === DAYS ? 24 : 0) }));
  return { W, H, pts };
}
const state = d => {
  if (d > me.today) return 'locked';            // underwater always wins (matters when the admin previews an earlier day)
  if (me.solved.includes(d)) return 'solved';
  return d === me.today ? 'today' : 'open';
};
const solvedOpen = () => me.solved.filter(d => d <= me.today);
const LOT = ['#E8452A', '#E6197F', '#1C4FAA', '#F5B51E', '#17B5AB'];
const lotusSvg = (d, cls = 'lotus') => `<svg class="${cls}" viewBox="-20 -20 40 40" aria-hidden="true">${Array.from({ length: 6 }, (_, k) => `<ellipse rx="5" ry="11" cy="-8" transform="rotate(${k * 60})" fill="${LOT[d % 5]}" stroke="#14295A" stroke-width="2"/>`).join('')}<circle r="5" fill="#FFE17A" stroke="#14295A" stroke-width="2"/></svg>`;
const lockSvg = '<svg viewBox="0 0 12 12"><rect x="2" y="5" width="8" height="6" rx="1.5" fill="#7FA59B"/><path d="M4 5V3.5a2 2 0 0 1 4 0V5" stroke="#7FA59B" stroke-width="1.8" fill="none"/></svg>';

function drawPond() {
  const box = $('path'), { W, H, pts } = layout();
  box.style.height = H + 'px';
  ticks = ticks.filter(f => !f.pond);
  let route = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; route += `C${a.x} ${a.y - STEP / 2} ${b.x} ${b.y + STEP / 2} ${b.x} ${b.y}`; }
  // last day this device saw open; newer ones rise out of the water (first visit: only today's pad rises)
  const seen = +(store.get('leap:seen') ?? Math.max(0, me.today - 1));
  // background: ink wave squiggles in open water only (seeded, so they don't jump around on redraw)
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let waves = '';
  for (let i = 0, n = 0; i < 200 && n < Math.round(H / 75); i++) {
    const x = 12 + rnd() * (W - 72), y = 40 + rnd() * (H - 80);
    if (pts.some(p => Math.abs(p.x - (x + 24)) < 76 && Math.abs(p.y - y) < 62)) continue;
    waves += `<path class="wave" d="M${x.toFixed(1)} ${y.toFixed(1)}q8 -6 16 0t16 0t16 0"/>`; n++;
  }
  let html = `<svg class="route" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#DDEFE9"/><path d="M0 0V8" stroke="#A9CEC3" stroke-width="3"/></pattern></defs>
    ${waves}<path class="trail" d="${route}"/></svg>`;
  const wt = warmIds(me).length, wd = me.warmups.length;
  html += `<button class="rock" style="left:${pts[0].x}px;top:${pts[0].y}px" data-day="0" aria-label="Practice rock: ${wt} warm-ups, ${wd} solved, always open">
    <svg viewBox="-46 -34 92 68" aria-hidden="true"><path transform="translate(4 5)" d="M-40 6C-42-14-24-30 0-30S42-16 40 4 24 30 0 30-38 24-40 6z" fill="#14295A"/><path d="M-40 6C-42-14-24-30 0-30S42-16 40 4 24 30 0 30-38 24-40 6z" fill="#E7EDE9" stroke="#14295A" stroke-width="3"/><path d="M-22-12q10-8 22-6" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>
    <span class="lbl">${me.spectator ? 'Warm-ups' : wd && wd >= wt ? 'Warm-ups ✓' : `Warm-ups ${wd}/${wt}`}</span></button>`;
  for (let d = 1; d <= DAYS; d++) {
    const p = pts[d], st = state(d), island = d % 7 === 0, last = d === DAYS, s = padSize(d);
    const rise = st !== 'locked' && d > seen;
    const cls = ['pad', st === 'locked' ? 'locked' : 'open', st, (island || last) && 'island', rise && 'rise'].filter(Boolean).join(' ');
    const title = me.days[d]?.title;
    const label = `Day ${d}${title ? ': ' + title : ''}, ${st === 'locked' ? 'underwater, surfaces ' + when(unlockAt(d)) : st === 'solved' ? 'solved' : st === 'today' ? "today's problem" : me.spectator ? 'open' : 'open, not solved yet'}`;
    const ribbon = [st === 'today' && 'Today', island && `Week ${d / 7}`, last && st !== 'today' && 'Finish'].filter(Boolean).join(' · ');
    const rot = (d * 67) % 360, leaf = padPath(46);
    html += `<button class="${cls}" style="left:${p.x}px;top:${p.y}px;--s:${s}px" data-day="${d}" aria-label="${esc(label)}">
      ${island || last ? '<span class="sand"></span>' : ''}${st === 'today' ? '<span class="sun"></span>' : ''}
      <svg viewBox="-50 -50 100 100" aria-hidden="true"><path class="shadow" d="${leaf}" transform="translate(5 6) rotate(${rot})"/>
        <g transform="rotate(${rot})"><path class="leaf" d="${leaf}"/>${st !== 'locked' ? [-2.2, -1.1, .9, 2, 3].map(a => `<path class="vein" d="M${10 * Math.cos(a)} ${10 * Math.sin(a)}L${33 * Math.cos(a)} ${33 * Math.sin(a)}"/>`).join('') : ''}</g></svg>
      <span class="num" aria-hidden="true">${d}</span>
      ${st === 'solved' ? lotusSvg(d) : ''}
      ${st === 'locked' ? `<span class="badge lock" aria-hidden="true">${lockSvg}</span>` : ''}
      ${st === 'open' && !me.spectator ? '<span class="badge warn" aria-hidden="true">!</span>' : ''}
      ${last ? `<svg class="flag" viewBox="0 0 40 60" aria-hidden="true"><path d="M5 58V5" stroke="#14295A" stroke-width="4.5" stroke-linecap="round"/><path d="M7 5h28l-7 11 7 11H7z" fill="#E8452A" stroke="#14295A" stroke-width="3" stroke-linejoin="round"/></svg>` : ''}
      ${ribbon ? `<span class="ribbon" aria-hidden="true">${ribbon}</span>` : ''}
    </button>`;
    if (rise) html += `<span class="splash" style="left:${p.x}px;top:${p.y}px" aria-hidden="true"></span>`;
  }
  // the frog sits on the rim of the furthest solved pad, or on the practice rock
  const far = me.spectator ? me.today : Math.max(0, ...solvedOpen()), f = pts[far], fs = far ? padSize(far) : 0, frogPx = Math.round(Math.min(58, Math.max(48, W * .13)));
  html += `<div class="frog" data-on="${far}" style="left:${f.x - fs * .32}px;top:${f.y - fs * .26}px" aria-hidden="true">${frogSvg(frogPx, me.level.n, myLook(me.level.n))}</div>`;
  // countdown bubble beside the next pad to surface
  const next = me.today + 1;
  if (next <= DAYS) {
    html += `<div class="bubble" id="bubble" role="timer" aria-live="off"><small>Day ${next} surfaces in</small><b id="bubble-cd">&nbsp;</b>${me.today === 0 ? `<small>${esc(when(unlockAt(1)))}</small>` : ''}</div>`;
    const tick = () => { const ms = unlockAt(next) - now(); if (ms <= 0) return location.reload(); const el = $('bubble-cd'); if (el) el.textContent = countdown(ms); };
    tick.pond = true; ticks.push(tick);
  }
  box.innerHTML = html;
  box.querySelectorAll('[data-day]').forEach(b => b.onclick = () => openSheet(+b.dataset.day));
  if (next <= DAYS) { ticks.find(t => t.pond)(); placeBubble(box, pts[next], padSize(next)); }
  if (me.today > seen) store.set('leap:seen', me.today);
}

// put the bubble next to its pad where it covers nothing (pads, rings, frog, rock), and aim its tail at the pad
function placeBubble(box, p, s) {
  const b = $('bubble'), bw = b.offsetWidth, bh = b.offsetHeight, W = box.clientWidth, base = box.getBoundingClientRect();
  const rect = e => { const r = e.getBoundingClientRect(); return { l: r.left - base.left - 6, t: r.top - base.top - 6, r: r.right - base.left + 6, b: r.bottom - base.top + 6 }; };
  const blockers = [...box.querySelectorAll('.pad, .rock, .frog, .pad .sand, .pad .sun, .pad .ribbon, .pad .flag, .pad .lotus')].map(rect);
  const gap = s / 2 + 22, cands = [];
  for (const dy of [-bh / 2, -bh * .8, -bh * .2, -bh - 6, 6]) { cands.push({ side: 'right', x: p.x + gap, y: p.y + dy }); cands.push({ side: 'left', x: p.x - gap - bw, y: p.y + dy }); }
  const area = c => { if (c.x < 8 || c.x + bw > W - 8) return Infinity; let a = 0; for (const k of blockers) { const w = Math.min(c.x + bw, k.r) - Math.max(c.x, k.l), h = Math.min(c.y + bh, k.b) - Math.max(c.y, k.t); if (w > 0 && h > 0) a += w * h; } return a; };
  let best = cands[0], bestA = Infinity;
  for (const c of cands) { const a = area(c); if (a < bestA) { best = c; bestA = a; } if (a === 0) break; }
  if (bestA === Infinity) best = { side: p.x > W / 2 ? 'left' : 'right', x: Math.min(Math.max(8, p.x - bw / 2), W - bw - 8), y: p.y - s / 2 - bh - 26 };
  Object.assign(b.style, { left: best.x + 'px', top: best.y + 'px' });
  b.dataset.side = best.side;
  b.style.setProperty('--ty', Math.min(Math.max(p.y - best.y, 16), bh - 16) + 'px');
  b.classList.add('placed');
}

function scrollToFocus() {
  if (phone() && document.body.dataset.tab && document.body.dataset.tab !== 'pond') return;
  // centre today's pad (before Day 1: the rock and Pad 1 together) in the part of the screen you can actually see
  const pick = d => $('path').querySelector(`[data-day="${d}"]`);
  const els = me.today ? [pick(Math.min(me.today, DAYS))] : [pick(0), pick(1)];
  if (els.some(e => !e)) return;
  const rs = els.map(e => e.getBoundingClientRect()), mid = (Math.min(...rs.map(r => r.top)) + Math.max(...rs.map(r => r.bottom))) / 2;
  const top = document.querySelector('.bar').getBoundingClientRect().bottom;
  const bottoms = [$('cta'), $('tabs')].filter(e => e && !e.hidden && getComputedStyle(e).display !== 'none').map(e => e.getBoundingClientRect().top);
  const bottom = Math.min(innerHeight, ...bottoms);
  scrollTo({ top: Math.max(0, scrollY + mid - (top + bottom) / 2), behavior: 'instant' });
}

// ---------- pad sheet ----------
function openSheet(d) {
  const sh = $('sheet'), body = $('sheetbody'), info = me.days[d];
  ticks = ticks.filter(f => !f.sheet);
  if (d === 0) {
    const ids = warmIds(me), nx = nextWarm(me), all = ids.every(w => me.warmups.includes(w));
    body.innerHTML = `<div class="k">Practice rock · always open</div><h2 id="sh-t">Warm-ups</h2>
      <p>Short problems that teach the basics, one idea each. They never count toward points or streaks.</p>
      <ol class="warmlist">${ids.map(w => `<li><a href="/day?n=${w}"${me.warmups.includes(w) ? ' class="done"' : ''}><span class="n">${me.warmups.includes(w) ? '✓' : 1 - w}</span><span class="t">${esc(me.days[w]?.title || 'Warm-up ' + (1 - w))}</span></a></li>`).join('')}</ol>
      <div class="row"><a class="btn" href="/day?n=${nx}">${all ? 'Warm-up 1' : `Warm-up ${1 - nx} →`}</a>${me.spectator ? '' : '<a class="btn ghost" href="/learn">Videos</a>'}</div>`;
  } else if (state(d) === 'locked') {
    body.innerHTML = `<div class="k">Day ${d}${d % 7 === 0 ? ` · Week ${d / 7} island` : ''}</div><h2 id="sh-t">Still underwater</h2>
      <p>This pad surfaces on <b>${esc(when(unlockAt(d)))}</b> IST.</p>
      <div class="cd" id="sheet-cd" role="timer"></div>
      <div class="row" style="margin-top:16px"><button class="btn ghost" onclick="$('sheet').close()">Got it</button></div>`;
    const tick = () => { const el = $('sheet-cd'); if (el) el.textContent = 'in ' + countdown(unlockAt(d) - now()); };
    tick.sheet = true; ticks.push(tick); tick();
  } else {
    const st = state(d);
    const n = boardData?.per_day?.[d] || 0;
    const msg = me.spectator ? `${n ? `${n} frog${n === 1 ? ' has' : 's have'} solved it so far.` : 'No one has solved it yet.'}${st === 'today' ? ' A new pad surfaces every morning at 6:00 AM IST.' : ''}` : { solved: 'Solved. Your lotus is blooming here.', today: `Today’s problem, surfaced at ${esc(dateIST(unlockAt(d), { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase())}. Solve it to hop onto this pad.`, open: 'Not solved yet. Late solves still count toward your streak, so go for it.' }[st];
    body.innerHTML = `<div class="k">Day ${d}${d % 7 === 0 ? ` · Week ${d / 7} island` : ''}${d === DAYS ? ' · the finish' : ''}</div>
      <h2 id="sh-t">${esc(info?.title || 'Day ' + d)}</h2>
      <div class="tags">${info ? `<span class="diff ${esc(info.difficulty)}">${esc(info.difficulty)}</span>` : ''}${st === 'solved' ? '<span class="v AC">Solved</span>' : ''}</div>
      <p>${msg}</p>
      <div class="row"><a class="btn ${st === 'solved' ? 'ghost' : ''}" href="/day?n=${d}">${me.spectator ? 'See the problem →' : st === 'solved' ? 'Open problem' : 'Solve Day ' + d + ' →'}</a></div>`;
  }
  sh.showModal();
}
$('sheet').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); }); // tap outside closes
$('sheet-x').onclick = () => $('sheet').close();

// ---------- "How the pond works": legend, timing, points ----------
const miniPad = st => {
  const fill = { solved: '#3F9A4A', today: '#8BD346', open: '#8BD346', locked: 'url(#hatch-mini)' }[st], stroke = st === 'locked' ? '#7FA59B' : '#14295A';
  return `<svg width="44" height="44" viewBox="-30 -30 60 60" aria-hidden="true">${st === 'locked' ? '<defs><pattern id="hatch-mini" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#DDEFE9"/><path d="M0 0V6" stroke="#A9CEC3" stroke-width="2.4"/></pattern></defs>' : ''}
    ${st === 'today' ? '<circle r="28" fill="#F5B51E" stroke="#14295A" stroke-width="2.5"/>' : ''}<path d="${padPath(20)}" transform="translate(3 3) rotate(20)" fill="${st === 'locked' ? '#A9CEC3' : '#14295A'}"/><path d="${padPath(20)}" transform="rotate(20)" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
    ${st === 'solved' ? '<g transform="translate(11 -12) scale(.5)">' + Array.from({ length: 6 }, (_, k) => `<ellipse rx="5" ry="11" cy="-8" transform="rotate(${k * 60})" fill="#E6197F" stroke="#14295A" stroke-width="2"/>`).join('') + '<circle r="5" fill="#FFE17A" stroke="#14295A" stroke-width="2"/></g>' : ''}
    ${st === 'open' ? '<circle cx="-16" cy="-16" r="8" fill="#F5B51E" stroke="#14295A" stroke-width="2.2"/><text x="-16" y="-12.5" text-anchor="middle" font-size="11" font-weight="700" fill="#14295A">!</text>' : ''}</svg>`;
};
const legendHtml = () => `<ul class="legend">
  <li>${miniPad('today')}<div><b>Today’s pad</b><span>Surfaced at 6:00 AM IST today</span></div></li>
  <li>${miniPad('solved')}<div><b>Solved</b><span>You hopped on, and a lotus bloomed</span></div></li>
  <li>${miniPad('open')}<div><b>Not solved yet</b><span>Still open. Late solves count toward your streak</span></div></li>
  <li>${miniPad('locked')}<div><b>Underwater</b><span>Surfaces at 6:00 AM IST on its day</span></div></li></ul>`;
function openHelp() {
  ticks = ticks.filter(f => !f.sheet);
  $('sheetbody').innerHTML = `<div class="k">LEAP v5</div><h2 id="sh-t">How the pond works</h2>${legendHtml()}
    <div class="rules"><p><b>One pad a day.</b> Day 1 surfaces ${esc(when(unlockAt(1)))} IST, then one more every morning at 6:00 AM, up to Day 30.</p>
      <p><b>Warm-ups:</b> short practice problems on the rock at the bottom. Always open, never scored.</p>
      <p><b>Videos:</b> warm-up lessons picked for your language and level, in English or Hindi.</p>
      <p>${flameIcon(15)} <b>Streak:</b> the days you’ve solved in a row. Solving a missed day later fills the gap back in.</p>
      <p>${lotusIcon(15)} <b>Lotus points</b> for every day you solve:</p>
      <div class="pts"><span>Solve it</span><span>+100</span><span>Solve it on the same day</span><span>+20</span><span>Accepted on your first try</span><span>+20</span><span>No hints used</span><span>+30</span><span>Read the day’s lesson</span><span>+5</span></div></div>
    <div class="row" style="margin-top:14px"><button class="btn ghost" id="replay">Replay tour</button><button class="btn" onclick="$('sheet').close()">Got it</button></div>`;
  $('replay').onclick = () => { $('sheet').close(); welcome(); };
  $('replay').hidden = !!me.spectator;
  $('sheet').showModal();
}

// ---------- today: desktop card, phone floating button ----------
function drawToday() {
  if (me.spectator) return drawWatchToday();
  const t = me.today, info = me.days[t], done = me.solved.includes(t);
  const missed = Array.from({ length: Math.max(0, t - 1) }, (_, i) => i + 1).filter(d => !me.solved.includes(d));
  const next = t < DAYS ? t + 1 : null;
  $('todaybox').innerHTML = `<section class="panel">
    ${t ? `<h2>Today: Day ${t}</h2>${info ? `<div class="today-t">${esc(info.title)} <span class="diff ${esc(info.difficulty)}">${esc(info.difficulty)}</span></div>` : ''}
      <p class="sub">${done ? 'Solved. See you on the next pad.' : 'Solve it to land on today’s pad.'}</p>
      <a class="btn ${done ? 'ghost' : ''}" href="/day?n=${t}">${done ? 'Open Day ' + t : 'Solve Day ' + t + ' →'}</a>
      ${missed.length ? `<div class="miss"><span>Not solved yet:</span>${missed.slice(0, 6).map(d => `<a href="/day?n=${d}">Day ${d}</a>`).join('')}${missed.length > 6 ? `<span>+${missed.length - 6} more</span>` : ''}</div>` : ''}`
    : `<h2>The pond is asleep</h2><p class="sub">Day 1 surfaces <b>${esc(when(unlockAt(1)))}</b> IST. Warm up on the practice rock until then: ${me.warmups.length} of ${warmIds(me).length} warm-ups done.</p><a class="btn" href="/day?n=${nextWarm(me)}">${me.warmups.length ? 'Next warm-up →' : 'Start the warm-ups →'}</a>`}
    ${next ? `<p class="cd-line">Day ${next} surfaces in <b id="today-cd"></b></p>` : ''}
    <p class="linkrow"><button class="linkbtn" id="help-d">How the pond works →</button></p>
  </section>`;
  $('help-d').onclick = openHelp;
  if (next) { const tick = () => { const el = $('today-cd'); if (el) el.textContent = countdown(unlockAt(next) - now()); }; ticks.push(tick); tick(); }
  // phones: one obvious next step, plus help
  const cta = $('cta');
  cta.hidden = false;
  cta.innerHTML = t && !done ? `<a class="btn" href="/day?n=${t}">Solve today: Day ${t} →</a>`
    : !t ? `<a class="btn ghost" href="/day?n=${nextWarm(me)}">${me.warmups.length ? 'Next warm-up →' : 'Start the warm-ups →'}</a>`
    : `<a class="btn ghost" href="/day?n=${t}">✓ Day ${t} solved · open it</a>`;
  cta.insertAdjacentHTML('beforeend', '<button class="btn ghost help" id="help" aria-label="How the pond works" title="How the pond works">?</button>');
  $('help').onclick = openHelp;
  drawVideos();
}

// visitors: what's live today, and a way in for participants
function drawWatchToday() {
  const t = me.today, info = me.days[t], next = t < DAYS ? t + 1 : null;
  $('todaybox').innerHTML = `<section class="panel">
    ${t ? `<h2>Today: Day ${t}</h2>${info ? `<div class="today-t">${esc(info.title)} <span class="diff ${esc(info.difficulty)}">${esc(info.difficulty)}</span></div>` : ''}
      <p class="sub">You’re watching LEAP v5 live. Read any open problem and follow the leaderboard.</p>
      <a class="btn" href="/day?n=${t}">See today’s problem →</a>`
    : `<h2>The pond is asleep</h2><p class="sub">Day 1 surfaces <b>${esc(when(unlockAt(1)))}</b> IST.</p><a class="btn" href="/day?n=0">See the warm-ups →</a>`}
    ${next ? `<p class="cd-line">Day ${next} surfaces in <b id="today-cd"></b></p>` : ''}
    <p class="cd-line">Registered for LEAP v5? <a href="${swapMode('signin')}">Sign in</a></p>
    <p class="linkrow"><button class="linkbtn" id="help-d">How the pond works →</button></p>
  </section>`;
  $('help-d').onclick = openHelp;
  if (next) { const tick = () => { const el = $('today-cd'); if (el) el.textContent = countdown(unlockAt(next) - now()); }; ticks.push(tick); tick(); }
  const cta = $('cta');
  cta.hidden = false;
  cta.innerHTML = `<a class="btn" href="/day?n=${t}">${t ? `See today’s problem: Day ${t} →` : 'See the warm-ups →'}</a><button class="btn ghost help" id="help" aria-label="How the pond works" title="How the pond works">?</button>`;
  $('help').onclick = openHelp;
}

// desktop: the next warm-up video on this person's path
async function drawVideos() {
  const box = $('videobox');
  if (!(await loadVideos())) return;
  const code = vCode(me), med = vMed(), seen = watched(), path = vPath(me).filter(t => pickVideo(t, code, med));
  const t = path.find(t => !seen.has(pickVideo(t, code, med).id)) || path[0];
  box.hidden = false;
  box.innerHTML = `<h2>Warm-up videos</h2><p class="sub">Up next for you: <b>${esc(topicTitle(t, code))}</b></p>${videoCard(pickVideo(t, code, med))}
    <p class="linkrow"><a class="linkbtn" href="/learn">Your whole path →</a></p>`;
}
addEventListener('leap:watched', () => setTimeout(() => me && !me.spectator && drawVideos(), 400));

// ---------- tabs (phones) ----------
function selectTab(t) {
  document.body.dataset.tab = t;
  document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.t === t));
  if (t === 'pond') { drawPond(); scrollToFocus(); } else scrollTo({ top: 0, behavior: 'instant' });
}
function setupTabs() {
  document.body.dataset.tab = 'pond';
  document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => selectTab(b.dataset.t));
}

// ---------- leaderboard ----------
// leagues follow the level picked at registration, so beginners race beginners
const LEAGUES = { beginner: 'Beginners', intermediate: 'Solved a few', advanced: 'Regulars' };
let boardData = null, view = 'mine';
async function loadBoard() {
  const b = await api('/leaderboard');
  if (b.status !== 200) { if (!boardData) $('lb').innerHTML = '<p class="empty">The leaderboard couldn’t load. It will try again in a moment.</p>'; return; }
  boardData = b;
  const pulse = $('pulse');
  if (b.today && b.pulse) { pulse.hidden = false; pulse.textContent = `${b.pulse} frog${b.pulse === 1 ? '' : 's'} solved Day ${b.today} so far${me.solved.includes(b.today) ? ', and you’re one of them' : ''}`; }
  else pulse.hidden = true;
  drawBoard();
}
function drawBoard() {
  const b = boardData; if (!b) return;
  $('seg').querySelector('[data-l=mine]').textContent = (LEAGUES[me.user.league] || 'My') + ' league';
  const rows = view === 'mine' ? b.rows.filter(r => r.league === me.user.league).map((r, i) => ({ ...r, rank: i + 1 })) : b.rows;
  if (!rows.length) { $('lb').innerHTML = `<p class="empty">${view === 'mine' ? 'No one in your league has solved a problem yet.' : 'No one has solved a problem yet.'} Be the first frog on the board.</p>`; return; }
  const mine = rows.find(r => r.id === me.user.id);
  const top = rows.slice(0, 100);
  if (mine && mine.rank > 100) top.push(mine);
  $('lb').innerHTML = `<table><thead><tr><th>#</th><th>Name</th><th class="n">Points</th><th class="n">Streak</th></tr></thead><tbody>
    ${top.map(r => `<tr class="${r.id === me.user.id ? 'mine' : ''}"><td class="rank">${r.rank}</td><td class="who">${esc(r.name)}${r.id === me.user.id ? ' (you)' : ''}<small>${esc(r.year)} · ${esc(r.branch)} · ${esc(r.level)}</small></td><td class="n">${r.points}</td><td class="n">${r.streak}</td></tr>`).join('')}
  </tbody></table>`;
}
document.querySelectorAll('#seg button').forEach(btn => btn.onclick = () => {
  view = btn.dataset.l;
  document.querySelectorAll('#seg button').forEach(x => x.setAttribute('aria-selected', x === btn));
  drawBoard();
});

function drawBadges() {
  const got = new Set(me.badges), lvl = me.level.n, look = myLook(lvl);
  const slot = (k, title) => `<h2 style="margin-top:16px">${title}</h2>
    <div class="skins" role="radiogroup" aria-label="Frog ${title.toLowerCase()}">${lookList(k).map(([id, name, lv]) => { const on = id === look[k], open = lvl >= lv;
      return `<button class="skin${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-k="${k}" data-v="${id}"${open ? '' : ` disabled title="Unlocks at ${LEVEL_NAMES[lv - 1]}"`}>${frogSvg(40, lvl, { ...look, [k]: id })}<span>${name}</span>${open ? '' : `<small>${lockSvg}Lvl ${lv}</small>`}</button>`; }).join('')}</div>`;
  $('badgesbox').innerHTML = `<h2>Your frog</h2>${levelCard(me)}
    <p class="sub">Dress your frog up. Level up to unlock more: earn lotus points by solving, +100 a day, more for solving the same day, on your first try or without hints.</p>
    <button class="btn ghost" id="surprise" style="width:auto;font-size:15px;padding:8px 16px">Surprise me</button>
    ${slot('skin', 'Skin')}${slot('hat', 'Hat')}${slot('eyes', 'Eyes')}${slot('extra', 'Extra')}
    <h2 style="margin-top:16px">Badges <span class="count">${got.size}/${BADGES.length}</span></h2>
    <div class="badges">${BADGES.map(([id, e, name, desc]) => `<div class="badge ${got.has(id) ? '' : 'off'}" title="${esc(desc)}"><span class="e" aria-hidden="true">${e}</span><b>${esc(name)}</b><small>${got.has(id) ? 'Earned!' : esc(desc)}</small></div>`).join('')}</div>`;
  const save = (changes, focus) => {
    ls.set('leap:look', JSON.stringify({ ...look, ...changes }));
    drawBadges(); drawPond();
    $('badgesbox').querySelector(focus)?.focus();
  };
  $('badgesbox').querySelectorAll('.skin:not(:disabled)').forEach(b => b.onclick = () => save({ [b.dataset.k]: b.dataset.v }, `[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`));
  $('surprise').onclick = () => {
    const pick = k => { const open = lookList(k).filter(x => lvl >= x[2]); return open[Math.floor(Math.random() * open.length)][0]; };
    save(Object.fromEntries(Object.keys(look).map(k => [k, pick(k)])), '#surprise');
  };
}
