// Shared helpers for pond.html and day.html
const GOOGLE_CLIENT_ID = '462994089015-28hidkmv3766l9u48rahub11g12invea.apps.googleusercontent.com';
const NS = 'http://www.w3.org/2000/svg';
const LOTUS = ['#E8452A', '#E6197F', '#F5B51E', '#17B5AB', '#1C4FAA'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function api(path, body) {
  let r;
  try {
    r = await fetch('/api' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  } catch { return { status: 0, error: 'No connection. Check your internet and try again.' }; }
  let j = {};
  try { j = await r.json(); } catch {}
  j.status = r.status;
  return j;
}

let toastTimer;
function toast(msg) {
  let t = $('toast');
  if (!t) { t = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'toast', role: 'status' })); }
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 3500);
}

function countdown(ms) {
  if (ms <= 0) return 'now';
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, sec = s % 60;
  const p = n => String(n).padStart(2, '0');
  return d ? `${d}d ${h}h ${p(m)}m` : `${h}h ${p(m)}m ${p(sec)}s`;
}

// lily pad: a circle with a notch cut out
function padPath(r) {
  const a = 0.32;
  return `M0 0L${r * Math.cos(a)} ${r * Math.sin(a)}A${r} ${r} 0 1 1 ${r * Math.cos(-a)} ${r * Math.sin(-a)}Z`;
}

// the frog, top-down, centred on 0,0 (same art as the landing page)
const FROG = `<g stroke="#14295A" stroke-width="2.6" stroke-linejoin="round">
<ellipse cx="-21" cy="17" rx="8" ry="13" transform="rotate(-35 -21 17)" fill="#5FAE2E"/><ellipse cx="21" cy="17" rx="8" ry="13" transform="rotate(35 21 17)" fill="#5FAE2E"/>
<ellipse cx="-19" cy="-6" rx="5" ry="8" transform="rotate(30 -19 -6)" fill="#5FAE2E"/><ellipse cx="19" cy="-6" rx="5" ry="8" transform="rotate(-30 19 -6)" fill="#5FAE2E"/>
<ellipse cx="0" cy="4" rx="19" ry="22" fill="#8BD346"/><circle cx="-6" cy="12" r="3" fill="#5FAE2E" stroke="none"/><circle cx="6" cy="17" r="2.4" fill="#5FAE2E" stroke="none"/>
<circle cx="-10" cy="-15" r="8.5" fill="#8BD346"/><circle cx="10" cy="-15" r="8.5" fill="#8BD346"/><circle cx="-10" cy="-16" r="5" fill="#fff" stroke-width="1.6"/><circle cx="10" cy="-16" r="5" fill="#fff" stroke-width="1.6"/>
<circle cx="-9" cy="-17" r="2.4" fill="#14295A" stroke="none"/><circle cx="11" cy="-17" r="2.4" fill="#14295A" stroke="none"/><path d="M-6 -4 Q0 1 6 -4" fill="none" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="-12" cy="-4" r="2.6" fill="#F59CB8" stroke="none"/><circle cx="12" cy="-4" r="2.6" fill="#F59CB8" stroke="none"/></g>`;
// the frog dresses up as it levels: 2 bow, 3 shades, 4 shades + cape, 5 shades + cape + crown
const OUTFIT_BACK = { 4: '<path d="M-11 -10 Q-30 -2 -38 26 Q-26 20 -18 26 Q0 16 18 26 Q26 20 38 26 Q30 -2 11 -10 Z" fill="#E8452A" stroke="#14295A" stroke-width="2.4" stroke-linejoin="round"/>' };
OUTFIT_BACK[5] = OUTFIT_BACK[4];
const SHADES = '<g stroke="#14295A" stroke-width="1.6"><rect x="-17" y="-20" width="14" height="8" rx="3" fill="#14295A"/><rect x="3" y="-20" width="14" height="8" rx="3" fill="#14295A"/><path d="M-3 -17h6" stroke-width="2"/></g><path d="M-14 -18l4 0M6 -18l4 0" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>';
const OUTFIT_FRONT = {
  2: '<g stroke="#14295A" stroke-width="1.8" stroke-linejoin="round"><path d="M0 -26 L-11 -33 L-11 -19 Z" fill="#E6197F"/><path d="M0 -26 L11 -33 L11 -19 Z" fill="#E6197F"/><circle cx="0" cy="-26" r="3" fill="#F59CB8"/></g>',
  3: SHADES, 4: SHADES,
  5: SHADES + '<path d="M-13 -24 L-15 -36 L-7 -30 L0 -39 L7 -30 L15 -36 L13 -24 Z" fill="#F5B51E" stroke="#14295A" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-34" r="1.8" fill="#E8452A"/>',
};
// skins recolour the frog (body, legs + spots, cheeks); the outfit still comes from the level. Four are free, the rest unlock by level.
const SKINS = [
  ['classic', 'Classic', 1, '#8BD346', '#5FAE2E', '#F59CB8'], ['lagoon', 'Lagoon', 1, '#7CCDF2', '#3A93C9', '#F59CB8'],
  ['berry', 'Berry', 1, '#F9AECF', '#E06D9F', '#E6197F'], ['peach', 'Peach', 1, '#FFC08F', '#E68A4F', '#E8452A'],
  ['tomato', 'Tomato', 2, '#F47A5C', '#BF4129', '#FFD1C2'], ['grape', 'Grape', 3, '#B998F5', '#7E57CF', '#F59CB8'],
  ['night', 'Night', 4, '#5A6FB0', '#34457E', '#F59CB8'], ['gold', 'Gold', 5, '#F7CB45', '#C98F1E', '#E8452A'],
];
// ponytail: the pick lives in this browser only; add a users.skin column if people want it on every device
const mySkin = lvl => { const s = SKINS.find(k => k[0] === ls.get('leap:skin')); return s && lvl >= s[2] ? s[0] : 'classic'; };
const frogSvg = (size, lvl = 1, skin = 'classic') => {
  const [, , , b, d, c] = SKINS.find(k => k[0] === skin) || SKINS[0];
  return `<svg viewBox="-40 -40 80 80" width="${size}" height="${size}" aria-hidden="true" style="overflow:visible">${OUTFIT_BACK[lvl] || ''}${FROG.replaceAll('#8BD346', b).replaceAll('#5FAE2E', d).replaceAll('#F59CB8', c)}${OUTFIT_FRONT[lvl] || ''}</svg>`;
};

// badges: ids come from the API; looks live here
const BADGES = [
  ['first_hop', '🪨', 'First Hop', 'Solve a warm-up on the practice rock'],
  ['early_bird', '🌅', 'Early Bird', 'Solve within 1 hour of a pad surfacing'],
  ['clean_leap', '🎯', 'Clean Leap', 'Accepted on your first try'],
  ['no_peeking', '🙈', 'No Peeking', 'Solve a day without opening hints'],
  ['comeback', '↩️', 'Comeback Croak', 'Go back and solve a day you missed'],
  ['night_owl', '🦉', 'Night Owl', 'Solve between midnight and 5 AM'],
  ['polyglot', '🗣️', 'Polyglot', 'Solve in two different languages'],
  ['scholar', '📖', 'Pond Scholar', 'Read 7 lessons'],
  ['streak_7', '🔥', 'Week on Fire', 'Solve 7 days in a row'],
  ['week1', '🏝️', 'Week 1 Island', 'Solve every day of Week 1'],
  ['week2', '🏝️', 'Week 2 Island', 'Solve every day of Week 2'],
  ['week3', '🏝️', 'Week 3 Island', 'Solve every day of Week 3'],
  ['week4', '🏝️', 'Week 4 Island', 'Solve every day of Week 4'],
  ['pad30', '🏁', 'Pad 30', 'Reach the final pad'],
];
const LEVEL_NAMES = ['Tadpole', 'Froglet', 'Hopper', 'Leaper', 'Pond Legend'];
function levelCard(me) {
  const L = me.level, pct = L.next ? Math.round((me.points - L.min) / (L.next - L.min) * 100) : 100;
  return `<div class="lvl">${frogSvg(64, L.n, mySkin(L.n))}<div class="lvl-t"><div class="lvl-k">Level ${L.n} · <b>${esc(L.name)}</b></div>
    <div class="lvl-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    <div class="lvl-s">${me.points} 🪷${L.next ? ` · ${L.next - me.points} to ${esc(L.nextName)}` : ' · max level!'}</div></div></div>`;
}

// lotus-petal confetti over the whole screen (skipped with reduced motion)
function confetti(n = 60) {
  if (reduceMotion) return;
  const box = document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:fixed;inset:0;pointer-events:none;z-index:80;overflow:hidden' }));
  for (let i = 0; i < n; i++) {
    const p = box.appendChild(document.createElement('i')), s = 10 + Math.random() * 12;
    p.style.cssText = `position:absolute;left:${Math.random() * 100}%;top:-30px;width:${s}px;height:${s * 1.6}px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:${LOTUS[i % 5]};border:2px solid #14295A`;
    p.animate([{ transform: `translateY(0) rotate(0deg)` }, { transform: `translate(${(Math.random() - .5) * 200}px, ${innerHeight + 60}px) rotate(${Math.random() * 720 - 360}deg)` }],
      { duration: 1800 + Math.random() * 1600, delay: Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
  }
  setTimeout(() => box.remove(), 4200);
}

// shareable "I hopped" card, 1080x1350, same sticker look as the registration pass
async function shareCard({ day, title, streak, level, points, name }) {
  await Promise.all(["100px 'Bagel Fat One'", "700 40px 'Familjen Grotesk'"].map(f => document.fonts.load(f)));
  const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const frog = await img('data:image/svg+xml,' + encodeURIComponent(frogSvg(420, level.n, mySkin(level.n)).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')));
  const logo = await img('logo.png');
  const W = 1080, H = 1350, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d');
  const font = (w, sz, bagel) => x.font = `${w} ${sz}px ${bagel ? "'Bagel Fat One'" : "'Familjen Grotesk'"}`;
  const box = (X, Y, w, h, r, fill, stroke) => { x.beginPath(); x.roundRect(X, Y, w, h, r); x.fillStyle = fill; x.fill(); if (stroke) { x.lineWidth = 7; x.strokeStyle = stroke; x.stroke(); } };
  x.fillStyle = '#BFE5DB'; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(20,41,90,.16)'; x.lineWidth = 6; x.lineCap = 'round';
  [[90, 120], [820, 300], [120, 1120], [860, 1180], [700, 90]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 22, b - 16, a + 44, b); x.quadraticCurveTo(a + 66, b + 16, a + 88, b); x.stroke(); });
  font(400, 190, 1); x.textAlign = 'center';
  x.fillStyle = '#F5B51E'; x.fillText(`DAY ${day}`, W / 2 + 12, 262); x.fillStyle = '#14295A'; x.fillText(`DAY ${day}`, W / 2, 250);
  font(400, 84, 1); x.fillStyle = '#3F9A4A'; x.fillText('solved ✓', W / 2, 360);
  font(700, 48); x.fillStyle = '#14295A'; x.fillText(title.length > 30 ? title.slice(0, 29) + '…' : title, W / 2, 440);
  if (frog) x.drawImage(frog, W / 2 - 210, 470, 420, 420);
  box(150 + 10, 920 + 12, W - 300, 220, 40, '#14295A'); box(150, 920, W - 300, 220, 40, '#FFFFFF', '#14295A');
  [[`${streak}🔥`, 'day streak', 300], [level.name, 'level', 540], [`${points}🪷`, 'points', 780]].forEach(([v, k, X]) => {
    font(400, 58, 1); x.fillStyle = '#14295A'; x.fillText(v, X, 1030); font(700, 32); x.fillStyle = '#4A5B82'; x.fillText(k, X, 1085);
  });
  font(700, 38); x.fillStyle = '#14295A'; x.fillText(`${name} is taking a leap. Join LEAP v5`, W / 2, 1230);
  if (logo) x.drawImage(logo, W / 2 - 110, 1262, 220, 220 * logo.height / logo.width);
  return c.toDataURL('image/png');
}
async function shareImage(url, text) {
  const file = new File([await (await fetch(url)).blob()], 'leap-hop.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file], text }).catch(() => {});
  const a = Object.assign(document.createElement('a'), { href: url, download: 'leap-hop.png' }); a.click();
}

// top bar: links + who is signed in
function fillBar(me) {
  const nav = document.querySelector('.bar nav');
  if (!me) { nav.innerHTML = ''; return; }
  if (me.admin) adminBar(me);
  const today = me.today || 0;
  nav.innerHTML = `<a class="pill ghost" href="/pond">Pond</a>
    ${today ? `<a class="pill sun" href="/day?n=${today}">Day ${today}</a>` : `<a class="pill" href="/day?n=${nextWarm(me)}">Warm-ups</a>`}
    <a class="pill ghost wide" href="/learn">Videos</a>
    <button class="pill" id="out" title="Sign out ${esc(me.user.email)}" aria-label="Sign out"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"/></svg><span>Sign out</span></button>`;
  $('out').onclick = async () => { await api('/logout', {}); location.href = '/pond'; };
}

// ---------- warm-ups: the practice rock holds problems 0, -1, -2 ... (warm-up 1, 2, 3 ...) ----------
const warmIds = me => Object.keys(me.days || {}).map(Number).filter(d => d <= 0).sort((a, b) => b - a);
const nextWarm = me => warmIds(me).find(d => !me.warmups.includes(d)) ?? 0;

// ---------- warm-up videos (public/videos.json): picked by coding language, level and English / Hindi ----------
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const CODES = { cpp: 'C++', java: 'Java', py: 'Python' };
let VID = null;
const loadVideos = async () => VID || (VID = await fetch('/videos.json').then(r => r.ok ? r.json() : null).catch(() => null));
const vCode = me => ls.get('leap:vcode') || { 'C++': 'cpp', Java: 'java', Python: 'py' }[me.user.lang] || 'py';
const vMed = () => ls.get('leap:vmed') || 'en';
const vPath = me => VID.paths[me.user.level] || VID.paths.Beginner;
const watched = () => { try { return new Set(JSON.parse(ls.get('leap:watched') || '[]')); } catch { return new Set(); } };
const topicTitle = (t, code) => ((code === 'py' && VID.topics[t].title_py) || VID.topics[t].title).replace('{L}', CODES[code]);
const topicWhy = (t, code) => (code === 'py' && VID.topics[t].why_py) || VID.topics[t].why;
// the video for a topic in this language (or the language-free one), in the chosen medium if there is one
function pickVideo(t, code, med) {
  const c = VID?.videos[t]?.[code] || VID?.videos[t]?.any;
  if (!c) return null;
  const m = c[med] ? med : Object.keys(c)[0];
  return { ...c[m], med: m, t };
}
const fmtMins = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`;
function videoCard(v) {
  const seen = watched().has(v.id);
  return `<a class="vcard${seen ? ' seen' : ''}" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener" data-vid="${esc(v.id)}">
    <span class="vthumb"><img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span class="vlen">${fmtMins(v.mins)}</span><span class="vseen">✓ Watched</span></span>
    <span class="vtext"><b>${esc(v.title)}</b><span>${esc(v.channel)} · ${v.med === 'hi' ? 'Hindi' : 'English'}</span></span></a>`;
}
// opening a video ticks it as watched on this device and plays it over the page (ctrl/cmd/shift or middle click still opens YouTube)
function openVideo(e) {
  const a = e.target.closest && e.target.closest('a[data-vid]');
  if (!a || (e.type === 'auxclick' && e.button !== 1)) return; // right-click menus don't count
  const w = watched(); w.add(a.dataset.vid); ls.set('leap:watched', JSON.stringify([...w]));
  document.querySelectorAll(`a[data-vid="${a.dataset.vid}"]`).forEach(x => x.classList.add('seen'));
  dispatchEvent(new Event('leap:watched'));
  if (e.type !== 'click' || e.ctrlKey || e.metaKey || e.shiftKey || !window.HTMLDialogElement) return;
  e.preventDefault();
  openPlayer(a.dataset.vid, a.querySelector('.vtext b')?.textContent || 'Video');
}
document.addEventListener('click', openVideo);
document.addEventListener('auxclick', openVideo);
// the player is a dialog with its own history entry, so a phone's back button closes it instead of leaving the page
let player, backing = false; // backing: our history.back() hasn't landed yet
function openPlayer(id, title) {
  if (!player) {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="player" id="player" aria-label="Video player"><div class="pl-frame"></div>
      <div class="pl-bar"><b class="pl-t"></b><a class="pl-yt" target="_blank" rel="noopener">Open in YouTube ↗</a><button class="pl-x" autofocus aria-label="Close video">×</button></div></dialog>`);
    player = $('player');
    const close = () => { if (!player.open) return; player.close(); if (history.state?.player && !backing) { backing = true; history.back(); } }; // close now, then drop our history entry
    player.querySelector('.pl-x').onclick = close;
    player.addEventListener('click', e => { if (e.target === player) close(); });   // tap outside
    player.addEventListener('cancel', e => { e.preventDefault(); close(); });      // Esc
    player.addEventListener('close', () => {
      player.querySelector('.pl-frame').innerHTML = '';                            // stops playback
      document.querySelector(`a[data-vid="${player.dataset.vid}"]`)?.focus();      // the card was redrawn behind the player
    });
    addEventListener('popstate', () => {
      if (backing) { backing = false; if (player.open) history.pushState({ player: 1 }, ''); return; } // a video reopened before our back landed
      if (player.open) player.close();
    });
  }
  player.dataset.vid = id;
  player.querySelector('.pl-frame').innerHTML = `<img src="https://i.ytimg.com/vi/${esc(id)}/mqdefault.jpg" alt=""><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0&playsinline=1" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  player.querySelector('.pl-t').textContent = title;
  player.querySelector('.pl-yt').href = 'https://www.youtube.com/watch?v=' + id;
  if (!history.state?.player && !backing) history.pushState({ player: 1 }, '');
  player.showModal();
}

// Google sign-in gate. Resolves never: on success the page reloads.
function showGate(box, reason) {
  box.hidden = false;
  box.innerHTML = `<div class="card gate">
    ${frogSvg(96)}
    <h1 class="display">Hop in</h1>
    <p>${reason || 'Sign in with the Google account you registered with to see your pond and solve problems.'}</p>
    <div class="gbtn" id="gbtn"><span class="ripple"></span></div>
    <p class="note" id="gnote" role="alert"></p>
    <p class="note">Not registered yet? <a href="/#panel">Register for LEAP v5</a></p></div>`;
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.onload = () => {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: async ({ credential }) => {
        $('gnote').textContent = 'Signing you in…';
        const r = await api('/login', { credential });
        if (r.registered) return location.reload();
        $('gnote').innerHTML = r.email
          ? `There is no registration for <b>${esc(r.email)}</b>. <a href="/?email=${encodeURIComponent(r.email)}&name=${encodeURIComponent(r.name || '')}#panel">Register with this email</a>, or sign in with the account you registered with.`
          : esc(r.error || 'Sign-in failed, try again.');
      },
    });
    $('gbtn').innerHTML = '';
    google.accounts.id.renderButton($('gbtn'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with' });
  };
  s.onerror = () => { $('gbtn').textContent = 'Could not load Google sign-in. Check your connection and refresh.'; };
  document.head.appendChild(s);
}


// ---------- admin strip: shows on every page while signed in as admin, with the "view as" clock ----------
function adminBar(me) {
  if ($('adminbar')) return;
  const bar = document.createElement('div');
  bar.id = 'adminbar';
  const as = String(me.as ?? 'live');
  bar.innerHTML = `<span>🛠 <b>Admin</b> · viewing as</span>
    <select id="asday" aria-label="View the contest as of">${[['live', 'Live clock'], ['0', 'Before Day 1'], ...Array.from({ length: 30 }, (_, i) => [String(i + 1), 'Day ' + (i + 1)])]
      .map(([v, t]) => `<option value="${v}"${v === as ? ' selected' : ''}>${t}</option>`).join('')}</select>
    <a href="/admin">Dashboard</a>`;
  document.querySelector('.bar')?.after(bar) ?? document.body.prepend(bar);
  $('asday').onchange = e => { document.cookie = `as=${e.target.value}; Path=/; SameSite=Lax; Max-Age=43200`; location.reload(); };
}

// ---------- guided tour: spotlight + talking frog, used by the pond welcome and the problem page ----------
// steps: { sel (selector or fn), title, body, center, before(), primary: [label, fn] }
function runTour(steps, { done, key } = {}) {
  let T = $('tour');
  if (!T) {
    T = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'tour' }));
    T.innerHTML = '<div class="t-dim"></div><div class="ring"></div><div class="tip" role="dialog" aria-modal="true" aria-live="polite"></div>';
  }
  const ring = T.querySelector('.ring'), tip = T.querySelector('.tip'), dim = T.querySelector('.t-dim');
  let i = -1, el = null;
  const finish = () => { T.hidden = true; removeEventListener('resize', place); removeEventListener('keydown', keys); if (key) { try { localStorage.setItem(key, '1'); } catch {} } done && done(); };
  const visible = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  // header, tab bar and desktop side columns don't move with the page: never scroll the page for them,
  // only the side column they sit in (sc), and only when the target's top is out of sight
  const pinned = e => { let sc = null; for (; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (!sc && /auto|scroll/.test(c.overflowY) && e.scrollHeight > e.clientHeight) sc = e; if (/fixed|sticky/.test(c.position)) return { sc }; } return null; };
  function place() {
    const s = steps[i], tw = Math.min(430, innerWidth - 32);
    // wide screens: keep the card under the thing it talks about instead of mid-screen
    const cx = s.center || !el ? innerWidth / 2 : (r => r.left + r.width / 2)(el.getBoundingClientRect());
    Object.assign(tip.style, { width: tw + 'px', right: 'auto', margin: 0, left: Math.max(16, Math.min(cx - tw / 2, innerWidth - tw - 16)) + 'px' });
    if (s.center || !el) {
      ring.style.opacity = 0; dim.style.opacity = 1;
      Object.assign(tip.style, { top: '50%', bottom: 'auto', transform: 'translateY(-50%)' });
      return;
    }
    const r = el.getBoundingClientRect(), pad = 8;
    dim.style.opacity = 0; ring.style.opacity = 1;
    const top = Math.max(r.top - pad, 4), bot = Math.min(r.bottom + pad, innerHeight - 4);   // tall targets: keep the whole ring on screen
    Object.assign(ring.style, { left: r.left - pad + 'px', top: top + 'px', width: r.width + pad * 2 + 'px', height: bot - top + 'px' });
    const below = r.bottom + 230 < innerHeight || r.top < 230;
    Object.assign(tip.style, below ? { top: Math.min(r.bottom + 18, innerHeight - 220) + 'px', bottom: 'auto', transform: 'none' } : { top: 'auto', bottom: innerHeight - r.top + 18 + 'px', transform: 'none' });
  }
  function keys(e) { if (e.key === 'Escape') finish(); if (e.key === 'ArrowRight') next(); }
  async function next() {
    i++;
    if (i >= steps.length) return finish();
    const s = steps[i];
    s.before && s.before();
    el = s.center ? null : (typeof s.sel === 'function' ? s.sel() : document.querySelector(s.sel));
    if (!s.center && !visible(el)) return next();                       // skip steps whose target isn't on this layout
    tip.classList.add('out');
    if (el) {
      const r = el.getBoundingClientRect(), p = pinned(el), b = p?.sc?.getBoundingClientRect(), behavior = reduceMotion ? 'instant' : 'smooth';
      const settle = () => new Promise(r => setTimeout(r, reduceMotion ? 30 : 480));
      if (b && (r.top < b.top || r.top > b.bottom - 60)) { p.sc.scrollTo({ top: p.sc.scrollTop + r.top - b.top - Math.max(12, (b.height - r.height) / 2), behavior }); await settle(); }
      else if (!p && (r.top < 70 || r.bottom > innerHeight - 90)) { el.scrollIntoView({ block: 'center', behavior }); await settle(); }
    } else await new Promise(r => setTimeout(r, 160));
    const last = i === steps.length - 1, [pl, pf] = s.primary || [last ? 'Done' : 'Next', null];
    tip.innerHTML = `<div class="t-head">${frogSvg(s.center ? 72 : 44, s.lvl || 1)}<div><b>${s.title}</b>${!s.center ? `<span class="t-k">${steps.filter(x => !x.center).indexOf(s) + 1} / ${steps.filter(x => !x.center).length}</span>` : ''}</div></div>
      <p>${s.body}</p><div class="t-row${last ? ' last' : ''}"><button class="linkbtn" id="t-skip">${last ? (s.secondary || 'Close') : 'Skip tour'}</button><button class="btn" id="t-next">${pl}</button></div>`;
    $('t-skip').onclick = finish;
    $('t-next').onclick = () => pf ? (finish(), pf()) : next();
    place();
    requestAnimationFrame(() => { tip.classList.remove('out'); $('t-next').focus({ preventScroll: true }); });
  }
  T.hidden = false;
  addEventListener('resize', place); addEventListener('keydown', keys);
  next();
}
