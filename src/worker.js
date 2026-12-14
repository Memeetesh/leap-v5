// LEAP v5 API. Static pages come from public/; anything under /api lands here.
// Bindings: DB (D1), PROBLEMS (KV: "p:<day>" -> {title, difficulty, statement, time_limit, memory_mb, samples, test_count})
// Vars: START (ISO time Day 1 unlocks), GOOGLE_CLIENT_ID, JUDGE_URL (judge VMs, comma-separated; hidden tests live there), SHEET_URL
// Secrets: JUDGE_TOKEN, SESSION_SECRET, ADMIN_KEY

const DAYS = 30, DAY_MS = 864e5;
const LANGS = ['cpp', 'c', 'java', 'py', 'js']; // time multipliers live in judge/gateway.py
const VERDICTS = ['AC', 'WA', 'TLE', 'RE', 'CE', 'OK', 'IE'];

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const route = req.method + ' ' + url.pathname.replace(/\/+$/, '');
    try {
      if (req.method === 'POST' && req.headers.get('origin') && new URL(req.headers.get('origin')).host !== url.host)
        return json({ error: 'bad origin' }, 403); // cookies are SameSite=Lax, this closes the rest of CSRF
      if (route === 'POST /api/register') return await register(req, env, ctx);
      if (route === 'POST /api/login') return await login(req, env);
      if (route === 'POST /api/logout') {
        const h = new Headers({ 'content-type': 'application/json' });
        h.append('set-cookie', cookie('', 0)); h.append('set-cookie', 'in=; Path=/; Max-Age=0');
        return new Response('{"ok":true}', { headers: h });
      }
      if (route === 'GET /api/leaderboard') return json(await leaderboard(env));
      if (route === 'GET /api/spectate') return json(spectate(env, await problemIndex(env)));
      if (route === 'POST /api/admin/login') return await adminLogin(req, env);

      // visitors without an account can read open problems as user -1, who has no submissions, hints or solves
      const user = await session(req, env) || (/^GET \/api\/day\/-?\d+$/.test(route) ? { id: -1 } : null);
      if (route === 'GET /api/admin/export') return await exportCsv(req, env, url, user);
      if (!user) return json({ error: 'sign in' }, 401);
      user.now = clock(req, env, user); // the admin can view the contest as of any day; everyone else gets the real time
      if (route.startsWith('GET /api/admin/') || route.startsWith('POST /api/admin/')) {
        if (user.id !== ADMIN_ID) return json({ error: 'forbidden' }, 403);
        if (route === 'GET /api/admin/status') return json(await adminStatus(env));
        if (route === 'GET /api/admin/unsolved') return json(await adminUnsolved(env, +url.searchParams.get('day')));
        if (route === 'POST /api/admin/selftest') return json(await selfTest(env));
        if (route === 'POST /api/admin/reset') return json(await adminReset(env));
        const pm = route.match(/^(GET|POST) \/api\/admin\/(problem|tests)\/(\d+)(\/revert)?$/);
        if (pm) {
          const day = +pm[3];
          if (day < 1 || day > DAYS) return json({ error: 'Only Days 1 to 30 can be edited.' }, 400);
          if (pm[1] === 'GET' && pm[2] === 'problem' && !pm[4]) return json(await adminProblem(env, day));
          if (pm[1] === 'POST' && pm[2] === 'tests' && !pm[4]) return await adminTests(req, env, day);
          if (pm[1] === 'POST' && pm[2] === 'problem') return pm[4] ? await adminRevert(env, day) : await adminSave(req, env, day);
        }
      }
      if (route === 'GET /api/me') return json(await me(env, user));
      let m = route.match(/^GET \/api\/day\/(-?\d+)$/);
      if (m) return await getDay(env, user, +m[1]);
      if (route === 'POST /api/run') return await judgeRoute(req, env, user, 'run');
      if (route === 'POST /api/submit') return await judgeRoute(req, env, user, 'submit');
      if (route === 'POST /api/hint') return await openHint(req, env, user);
      if (route === 'POST /api/lesson') return await markLesson(req, env, user);
      return json({ error: 'not found' }, 404);
    } catch (e) {
      console.error(e.stack || e);
      return json({ error: 'server error' }, 500);
    }
  },
};

// ---------- helpers ----------
const json = (o, status = 200, headers = {}) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const unlockAt = (env, day) => Date.parse(env.START) + (day - 1) * DAY_MS;
// warm-ups (the practice rock) are ids 0, -1, -2 ...: always open, never scored, never on the board
const WARMUP_MIN = -20, isWarmup = day => day <= 0 && day >= WARMUP_MIN;
const isOpen = (env, day, now) => isWarmup(day) || (day >= 1 && day <= DAYS && now >= unlockAt(env, day));
const currentDay = (env, now) => Math.max(0, Math.min(DAYS, Math.floor((now - Date.parse(env.START)) / DAY_MS) + 1));
// a question saved in the admin editor ("pa:<day>", Days 1-30) wins over the built one ("p:<day>"); same for the titles
const problem = async (env, day) => (day >= 1 && day <= DAYS && await env.PROBLEMS.get('pa:' + day, 'json')) || env.PROBLEMS.get('p:' + day, 'json');
const problemIndex = async env => {
  const [built, edited] = await Promise.all([env.PROBLEMS.get('index', 'json'), env.PROBLEMS.get('index-admin', 'json')]);
  return { ...built, ...edited };
};

// ---------- sessions: signed cookie "uid.exp.sig" ----------
async function hmac(env, data) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data)));
}
const cookie = (v, maxAge) => `s=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
async function session(req, env) {
  const v = (req.headers.get('cookie') || '').match(/(?:^|;\s*)s=([^;]+)/)?.[1];
  if (!v) return null;
  const [uid, exp, sig] = v.split('.');
  if (!sig || +exp < Date.now() || sig !== (await hmac(env, uid + '.' + exp))) return null;
  return env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(+uid).first();
}

// ---------- Google sign-in: verify the ID token ourselves ----------
let jwks = null, jwksAt = 0;
async function verifyGoogle(env, token) {
  const [h, p, s] = token.split('.');
  const header = JSON.parse(new TextDecoder().decode(fromB64url(h)));
  if (!jwks || Date.now() - jwksAt > 36e5) {
    jwks = (await (await fetch('https://www.googleapis.com/oauth2/v3/certs')).json()).keys;
    jwksAt = Date.now();
  }
  const jwk = jwks.find(k => k.kid === header.kid);
  if (!jwk || header.alg !== 'RS256') throw new Error('unknown key');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, fromB64url(s), new TextEncoder().encode(h + '.' + p)))) throw new Error('bad signature');
  const c = JSON.parse(new TextDecoder().decode(fromB64url(p)));
  if (c.aud !== env.GOOGLE_CLIENT_ID || !['accounts.google.com', 'https://accounts.google.com'].includes(c.iss) || c.exp * 1000 < Date.now() || !c.email_verified)
    throw new Error('bad claims');
  return c;
}

async function login(req, env) {
  const { credential } = await req.json();
  let c;
  try { c = await verifyGoogle(env, String(credential || '')); } catch { return json({ error: 'Google sign-in failed, try again' }, 401); }
  const email = c.email.toLowerCase();
  const user = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
  if (!user) return json({ registered: false, email, name: c.name || '' });
  const exp = Date.now() + 30 * DAY_MS, v = `${user.id}.${exp}`;
  const h = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' });
  h.append('set-cookie', cookie(`${v}.${await hmac(env, v)}`, 30 * 86400));
  h.append('set-cookie', `in=1; Path=/; Secure; SameSite=Lax; Max-Age=${30 * 86400}`); // not a credential, just "has an account"
  return new Response('{"registered":true}', { headers: h });
}

// ---------- registration (replaces the Apps Script endpoint; still mirrors rows to the Sheet) ----------
async function register(req, env, ctx) {
  const d = await req.json();
  if (d.website) return json({ ok: true, id: 0 }); // honeypot
  const clean = k => String(d[k] || '').trim().slice(0, 200);
  const u = Object.fromEntries(['name', 'email', 'phone', 'roll', 'year', 'branch', 'lang', 'level', 'handle'].map(k => [k, clean(k)]));
  u.email = u.email.toLowerCase();
  if (!u.name || !/^\S+@\S+\.\S+$/.test(u.email) || !/^[6-9]\d{9}$/.test(u.phone) || !u.roll || !u.year || !u.branch || !u.lang || !u.level)
    return json({ ok: false, error: 'invalid input' }, 400);
  if (u.email === ADMIN_EMAIL) return json({ ok: false, error: 'invalid input' }, 400);
  const old = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(u.email).first();
  if (old) return json({ ok: true, id: old.id, duplicate: true });
  if (env.REG_CLOSED) return json({ ok: false, error: 'Registrations for LEAP v5 are closed.' }, 403); // REG_CLOSED in wrangler.jsonc; already-registered people above still get their pass
  const row = await env.DB.prepare(
    'INSERT INTO users (email, name, phone, roll, year, branch, lang, level, handle, created_at) VALUES (?,?,?,?,?,?,?,?,?,?) RETURNING id'
  ).bind(u.email, u.name, u.phone, u.roll, u.year, u.branch, u.lang, u.level, u.handle, Date.now()).first();
  if (env.SHEET_URL && env.SHEET_MIRROR_TOKEN) {
    const body = JSON.stringify({ ...u, id: row.id, token: env.SHEET_MIRROR_TOKEN });
    ctx.waitUntil(fetch(env.SHEET_URL, { method: 'POST', body }).catch(() => {}));
  }
  return json({ ok: true, id: row.id });
}

// ---------- progress ----------
// ---------- game layer: lotus points, frog levels, badges ----------
const LEVELS = [['Tadpole', 0], ['Froglet', 300], ['Hopper', 900], ['Leaper', 1800], ['Pond Legend', 3000]];
// points for one solved day (practice Day 0 earns a badge, not points, so the board stays fair)
function points(env, s) {
  if (s.day < 1) return { total: 0, items: [] };
  const items = [['Solved', 100]];
  if (s.at - unlockAt(env, s.day) <= DAY_MS) items.push(['Same day', 20]);
  if (s.first_try) items.push(['First try', 20]);
  if (!s.hinted) items.push(['No hints', 30]);
  return { total: items.reduce((a, [, p]) => a + p, 0), items };
}
function level(pts) {
  let i = 0; LEVELS.forEach(([, min], k) => { if (pts >= min) i = k; });
  return { n: i + 1, name: LEVELS[i][0], min: LEVELS[i][1], next: LEVELS[i + 1]?.[1] ?? null, nextName: LEVELS[i + 1]?.[0] ?? null };
}
// any solve counts, whenever it happens: streak = consecutive solved days ending today (or yesterday if today is still open)
function streak(days, today) {
  const s = new Set(days);
  let d = s.has(today) ? today : today - 1, n = 0;
  while (d >= 1 && s.has(d)) { n++; d--; }
  return n;
}
const longestRun = days => { const s = new Set(days); let best = 0; for (const d of s) if (!s.has(d - 1)) { let n = 0; while (s.has(d + n)) n++; best = Math.max(best, n); } return best; };
const istHour = t => new Date(t + 5.5 * 36e5).getUTCHours();
function badges(env, solves, lessons) {
  const days = new Set(solves.map(s => s.day)), real = solves.filter(s => s.day >= 1), b = [];
  if ([...days].some(isWarmup)) b.push('first_hop');
  if (real.some(s => s.at - unlockAt(env, s.day) <= 36e5)) b.push('early_bird');
  if (real.some(s => istHour(s.at) < 5)) b.push('night_owl');
  if (real.some(s => s.first_try)) b.push('clean_leap');
  if (real.some(s => !s.hinted)) b.push('no_peeking');
  if (real.some(s => s.at >= unlockAt(env, s.day + 1))) b.push('comeback');
  if (new Set(solves.map(s => s.lang)).size >= 2) b.push('polyglot');
  if (lessons >= 7) b.push('scholar');
  if (longestRun(real.map(s => s.day)) >= 7) b.push('streak_7');
  for (let w = 1; w <= 4; w++) if (Array.from({ length: 7 }, (_, i) => (w - 1) * 7 + i + 1).every(d => days.has(d))) b.push('week' + w);
  if (days.has(30)) b.push('pad30');
  return b;
}
// only days up to `today` count: a no-op for participants, keeps the admin's "view as" preview consistent
async function progress(env, userId, today) {
  const [s, l] = await Promise.all([
    env.DB.prepare('SELECT day, at, lang, first_try, hinted FROM solves WHERE user_id = ? AND day <= ?').bind(userId, today).all(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM events WHERE user_id = ? AND kind = 'lesson' AND day >= 1 AND day <= ?").bind(userId, today).first(),
  ]);
  const solves = s.results, lessons = l.n;
  const pts = solves.reduce((a, x) => a + points(env, x).total, 0) + lessons * 5;
  return { solves, lessons, points: pts, level: level(pts), badges: badges(env, solves, lessons) };
}

async function me(env, user) {
  const today = currentDay(env, user.now);
  const [g, index] = await Promise.all([progress(env, user.id, today), problemIndex(env)]);
  const days = g.solves.map(s => s.day);
  return {
    user: { id: user.id, name: user.name, email: user.email, lang: user.lang, level: user.level, league: league(user.level) },
    start: env.START, now: user.now, today,
    ...(user.id === ADMIN_ID && { admin: true, as: viewAs(user) }),
    days: openDays(env, index, user.now),
    solved: days.filter(d => d >= 1), practice: days.some(isWarmup), warmups: days.filter(isWarmup),
    streak: streak(days, today), points: g.points, level: g.level, badges: g.badges, lessons: g.lessons,
  };
}
// titles only for days that are open (no spoilers for locked days)
const openDays = (env, index, now) => Object.fromEntries(Object.entries(index || {}).filter(([d]) => isOpen(env, +d, now)));
// spectate mode: the contest clock and open titles, nothing about any person
const spectate = (env, index, now = Date.now()) => ({ start: env.START, now, today: currentDay(env, now), days: openDays(env, index, now) });
const league = lvl => ({ New: 'beginner', Beginner: 'beginner', Intermediate: 'intermediate', Advanced: 'advanced' }[lvl] || 'beginner');

// The board is rebuilt at most every 10 minutes and shared through KV: this keeps D1 row reads (5M/day free)
// and KV writes (1k/day free) well inside the free tier. workers.dev has no Cache API.
let board = null, boardAt = 0; // per-isolate memo on top of KV
async function leaderboard(env) {
  if (board && Date.now() - boardAt < 60e3) return board;
  const cached = await env.PROBLEMS.get('board', 'json');
  if (cached && Date.now() - cached.at < 600e3) { board = cached; boardAt = Date.now(); return board; }
  const today = currentDay(env, Date.now());
  const [s, l, u] = await Promise.all([
    env.DB.prepare('SELECT user_id, day, at, lang, first_try, hinted FROM solves WHERE day >= 1 AND user_id != 0').all(),
    env.DB.prepare("SELECT user_id, COUNT(*) AS n FROM events WHERE kind = 'lesson' AND day >= 1 AND user_id != 0 GROUP BY user_id").all(),
    env.DB.prepare('SELECT id, name, year, branch, level FROM users WHERE id != 0').all(),
  ]);
  const lessons = new Map(l.results.map(r => [r.user_id, r.n]));
  const by = new Map(u.results.map(r => [r.id, { id: r.id, name: shortName(r.name), year: r.year, branch: r.branch, league: league(r.level), days: [], points: (lessons.get(r.id) || 0) * 5, time: 0 }]));
  const perDay = {};
  for (const r of s.results) {
    const e = by.get(r.user_id); if (!e) continue;
    e.days.push(r.day); e.points += points(env, r).total; e.time += Math.max(0, r.at - unlockAt(env, r.day));
    perDay[r.day] = (perDay[r.day] || 0) + 1;
  }
  const rows = [...by.values()].filter(e => e.days.length).map(e => ({ ...e, streak: streak(e.days, today), solved: e.days.length, level: level(e.points).name, time: Math.round(e.time / 6e4) }));
  rows.sort((a, b) => b.points - a.points || b.streak - a.streak || a.time - b.time);
  rows.forEach((r, i) => { r.rank = i + 1; delete r.days; });
  board = { at: Date.now(), today, pulse: perDay[today] || 0, per_day: perDay, frogs: u.results.length, rows };
  boardAt = Date.now();
  await env.PROBLEMS.put('board', JSON.stringify(board));
  return board;
}
const shortName = n => { const p = n.trim().split(/\s+/); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0]; };

// ---------- problems ----------
async function getDay(env, user, day) {
  if (!isOpen(env, day, user.now)) return json({ locked: true, day, unlock_at: day >= 1 && day <= DAYS ? unlockAt(env, day) : null, now: user.now }, day >= 1 && day <= DAYS ? 200 : 404);
  const p = await problem(env, day);
  if (!p) return json({ error: 'problem not loaded yet' }, 404);
  const [{ results }, ev] = await Promise.all([
    env.DB.prepare("SELECT id, lang, verdict, passed, total, time_ms, created_at FROM submissions WHERE user_id = ? AND day = ? AND kind = 'submit' ORDER BY id DESC LIMIT 20").bind(user.id, day).all(),
    env.DB.prepare('SELECT kind FROM events WHERE user_id = ? AND day = ?').bind(user.id, day).all(),
  ]);
  const kinds = new Set(ev.results.map(r => r.kind));
  const opened = [1, 2, 3].filter(n => kinds.has('hint' + n)).length;
  // hidden tests are only on the judge VM; hints are handed out one at a time; the solution waits for the next day
  const { test_count, test_labels, hints = [], solution, ref, ...pub } = p; // labels say which edge cases are tested: only the failing one is sent
  return json({
    day, ...pub, tests: test_count, submissions: results,
    lesson_read: kinds.has('lesson'),
    hints_total: hints.length, hints: hints.slice(0, opened),
    solution: solutionOpen(env, day, user.now) ? solution : null,
    solution_at: solutionOpen(env, day, user.now) ? null : unlockAt(env, day + 1),
  });
}
const solutionOpen = (env, day, now) => isWarmup(day) || now >= unlockAt(env, day + 1);

// open the next hint for a day (hints are free; using none earns a bonus later)
async function openHint(req, env, user) {
  const { day } = await req.json();
  if (!isOpen(env, +day, user.now)) return json({ error: 'This day is still locked.' }, 403);
  const p = await problem(env, +day);
  const hints = p?.hints || [];
  const ev = await env.DB.prepare("SELECT COUNT(*) AS n FROM events WHERE user_id = ? AND day = ? AND kind LIKE 'hint%'").bind(user.id, +day).first();
  const n = Math.min(ev.n + 1, hints.length);
  if (!n) return json({ error: 'No hints for this problem.' }, 404);
  await env.DB.prepare('INSERT OR IGNORE INTO events (user_id, day, kind, at) VALUES (?,?,?,?)').bind(user.id, +day, 'hint' + n, user.now).run();
  return json({ hints: hints.slice(0, n), hints_total: hints.length });
}

async function markLesson(req, env, user) {
  const { day } = await req.json();
  if (!isOpen(env, +day, user.now)) return json({ error: 'This day is still locked.' }, 403);
  if (!(await problem(env, +day))?.lesson) return json({ error: 'This day has no lesson.' }, 404); // +5 points only for a real lesson
  await env.DB.prepare('INSERT OR IGNORE INTO events (user_id, day, kind, at) VALUES (?,?,?,?)').bind(user.id, +day, 'lesson', user.now).run();
  return json({ ok: true });
}

async function judgeRoute(req, env, user, kind) {
  const { day, lang, code, input } = await req.json();
  if (!LANGS.includes(lang) || typeof code !== 'string' || !code.trim()) return json({ error: 'Pick a language and write some code first.' }, 400);
  if (code.length > 64e3) return json({ error: 'Code is over 64 KB.' }, 400);
  if (input != null && (typeof input !== 'string' || input.length > 64e3)) return json({ error: 'Custom input is over 64 KB.' }, 400);
  if (!isOpen(env, +day, user.now)) return json({ error: 'This day is still locked.' }, 403);
  const p = await problem(env, +day);
  if (!p) return json({ error: 'Problem not found.' }, 404);

  // rate limit: one judge request at a time per person (so Run, then Submit right after, is fine) and 60 submits a day. A request still PENDING after 3 min died mid-way (the judge gives up at 150 s), so it doesn't block.
  // Rate limits use the real clock; the solve time uses the viewed one.
  const now = Date.now(), at = user.now;
  const last = await env.DB.prepare('SELECT created_at, verdict FROM submissions WHERE user_id = ? ORDER BY id DESC LIMIT 1').bind(user.id).first();
  if (last && last.verdict === 'PENDING' && now - last.created_at < 180e3) return json({ error: 'Your last run is still being checked. Wait for its result, then try again.' }, 429);
  if (kind === 'submit') {
    const c = await env.DB.prepare("SELECT COUNT(*) AS n FROM submissions WHERE user_id = ? AND kind = 'submit' AND created_at > ?").bind(user.id, now - DAY_MS).first();
    if (c.n >= 60) return json({ error: 'You have hit 60 submissions in 24 hours. Take a break and come back later.' }, 429);
  }

  const row = await env.DB.prepare('INSERT INTO submissions (user_id, day, kind, lang, code, verdict, created_at) VALUES (?,?,?,?,?,?,?) RETURNING id')
    .bind(user.id, +day, kind, lang, kind === 'submit' ? code : '', 'PENDING', now).first();

  const custom = kind === 'run' && input != null;
  const g = await judge(env, { day: +day, lang, code, mode: kind, ...(custom && { input }) });
  // submit stops at the first failing test; run (samples) reports every case. The program shares the sandbox with the
  // runner, so verdicts must be known ones, and a box that died before every test reported (killed runner, or the
  // whole job ran out of time) is never Accepted.
  const results = g.results.map(r => VERDICTS.includes(r.verdict) ? r : { ...r, verdict: 'IE' }), total = g.total;
  if (results.length < total && results.every(r => r.verdict === 'AC' || r.verdict === 'OK')) results.push({ verdict: 'TLE', time_ms: 0, message: '' });
  const fail = results.findIndex(r => r.verdict !== 'AC' && r.verdict !== 'OK');
  const verdict = fail < 0 ? (custom ? 'OK' : 'AC') : results[fail].verdict;
  const passed = results.filter(r => r.verdict === 'AC').length;
  const time_ms = Math.max(0, ...results.map(r => r.time_ms || 0));
  await env.DB.prepare('UPDATE submissions SET verdict = ?, passed = ?, total = ?, time_ms = ? WHERE id = ?').bind(verdict, passed, total, time_ms, row.id).run();

  const out = { id: row.id, verdict, passed, total, time_ms, failed_test: fail < 0 ? null : fail + 1 };
  if (kind === 'submit' && verdict === 'AC') {
    const had = await env.DB.prepare('SELECT 1 FROM solves WHERE user_id = ? AND day = ?').bind(user.id, +day).first();
    if (!had) {
      const [earlier, hint] = await Promise.all([
        // a judge hiccup (IE) or a submission that never finished judging isn't a try
        env.DB.prepare("SELECT COUNT(*) AS n FROM submissions WHERE user_id = ? AND day = ? AND kind = 'submit' AND id < ? AND verdict NOT IN ('IE', 'PENDING')").bind(user.id, +day, row.id).first(),
        env.DB.prepare("SELECT 1 FROM events WHERE user_id = ? AND day = ? AND kind LIKE 'hint%'").bind(user.id, +day).first(),
      ]);
      const solve = { day: +day, at, lang, first_try: earlier.n === 0 ? 1 : 0, hinted: hint ? 1 : 0 };
      await env.DB.prepare('INSERT OR IGNORE INTO solves (user_id, day, at, lang, first_try, hinted) VALUES (?,?,?,?,?,?)').bind(user.id, solve.day, solve.at, solve.lang, solve.first_try, solve.hinted).run();
      out.first_solve = true;
      out.reward = points(env, solve);
    }
  }
  if (kind === 'submit' && fail >= 0) out.failed_label = p.test_labels?.[fail] || null; // e.g. "a very large input", never the data
  // compiler and judge messages help and hold no test data (judge/run.sh hides the tests while compiling). A crash's
  // stderr is the program's own output, and on submit every hidden test is readable in the box, so it only comes back from Run.
  if (fail >= 0 && (verdict === 'CE' || verdict === 'IE' || (verdict === 'RE' && kind === 'run'))) out.message = results[fail].message;
  if (kind === 'run' && verdict !== 'CE') {
    const cases = custom ? [{ in: input, out: null }] : p.samples;
    out.cases = results.map((r, i) => ({ input: cases[i]?.in, expected: cases[i]?.out, output: r.stdout, verdict: r.verdict, message: r.message, time_ms: r.time_ms }));
  }
  return json(out);
}

// The judge gateway (judge/gateway.py on each judge VM) compiles once, runs the day's tests and returns per-test results.
// JUDGE_URL lists one or more judge servers, comma-separated. Each submission starts on a random one and moves on
// to the next if that server is down or overloaded, so one server failing never stops judging.
// An entry can carry a duty window, "url@fromISO/toISO", for an extra judge that only runs at busy times.
const judges = env => String(env.JUDGE_URL || '').split(',').map(s => s.trim()).filter(Boolean)
  .filter(s => { const w = s.split('@')[1]?.split('/').map(Date.parse); return !w || (Date.now() >= w[0] && Date.now() < w[1]); })
  .map(s => s.split('@')[0]);
const judgeDown = new Map(); // url -> until when this isolate tries it last
async function judge(env, body, only) {
  const fail = message => ({ total: 1, results: [{ verdict: 'IE', time_ms: 0, message }] });
  const all = only ? [only] : judges(env), k = Math.floor(Math.random() * all.length), now = Date.now();
  const order = [...all.slice(k), ...all.slice(0, k)].sort((a, b) => (judgeDown.get(a) > now) - (judgeDown.get(b) > now));
  let err = 'The judge is unreachable right now. Try again in a minute.';
  for (const [i, url] of order.entries()) {
    // a dead server goes silent rather than refusing, so ask it a 4-second question before handing it real work;
    // the last one left always gets the real work, so a network blip can delay a submission but never fail it
    if (i < order.length - 1 && !(await fetch(url + '/gw/health', { signal: AbortSignal.timeout(4000) }).then(r => r.ok, () => false))) {
      console.error('judge', url, 'not answering'); judgeDown.set(url, Date.now() + 60e3); continue;
    }
    try {
      const r = await fetch(url + '/gw/judge', { method: 'POST', headers: { 'content-type': 'application/json', 'x-auth-token': env.JUDGE_TOKEN }, body: JSON.stringify(body), signal: AbortSignal.timeout(150e3) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.results) return j;
      console.error('judge', url, r.status, JSON.stringify(j));
      err = j.error || 'Judge error, try again in a minute.';
    } catch (e) { console.error('judge', url, String(e)); }
    judgeDown.set(url, Date.now() + 60e3);
  }
  return fail(err);
}

// ---------- admin CSV export: /api/admin/export?what=users|submissions (admin session, or header x-admin-key) ----------
async function exportCsv(req, env, url, user) {
  const keyOk = env.ADMIN_KEY && req.headers.get('x-admin-key') === env.ADMIN_KEY;
  if (!keyOk && user?.id !== ADMIN_ID) return json({ error: 'forbidden' }, 403);
  const q = url.searchParams.get('what') === 'submissions'
    ? "SELECT s.id, u.email, u.name, s.day, s.lang, s.verdict, s.passed, s.total, s.time_ms, datetime(s.created_at/1000,'unixepoch') AS at, s.code FROM submissions s JOIN users u ON u.id = s.user_id WHERE s.kind = 'submit' AND s.user_id != 0 ORDER BY s.id"
    : "SELECT id, email, name, phone, roll, year, branch, lang, level, handle, hackerrank, datetime(created_at/1000,'unixepoch') AS registered FROM users WHERE id != 0 ORDER BY id";
  const { results } = await env.DB.prepare(q).all();
  const cols = results.length ? Object.keys(results[0]) : [];
  // a leading ' stops Excel / Sheets from running a registered name like =HYPERLINK(...) as a formula
  const cell = v => { const s = v == null ? '' : String(v).replace(/^[=+\-@\t\r]/, "'$&"); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = [cols.join(','), ...results.map(r => cols.map(c => cell(r[c])).join(','))].join('\n');
  return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="leap-${url.searchParams.get('what') === 'submissions' ? 'submissions' : 'users'}.csv"` } });
}

// ---------- admin: a separate login (ID + password), a status page, and a clock you can move ----------
// The admin is user id 0 (an internal email nobody can register), never on the leaderboard or in exports.
const ADMIN_ID = 0, ADMIN_EMAIL = 'admin@leap.internal';
const failed = new Map(); // ip -> [count, since]: per-isolate brute-force brake
async function adminLogin(req, env) {
  const ip = req.headers.get('cf-connecting-ip') || 'local';
  const f = failed.get(ip);
  if (f && f[0] >= 5 && Date.now() - f[1] < 15 * 6e4) return json({ error: 'Too many attempts. Try again in 15 minutes.' }, 429);
  const { id, password } = await req.json().catch(() => ({}));
  const ok = env.ADMIN_PASSWORD && String(id || '') === (env.ADMIN_USER || 'admin') && await sameSecret(env, String(password || ''), env.ADMIN_PASSWORD);
  if (!ok) {
    failed.set(ip, f && Date.now() - f[1] < 15 * 6e4 ? [f[0] + 1, f[1]] : [1, Date.now()]);
    await new Promise(r => setTimeout(r, 700));
    return json({ error: 'Wrong admin ID or password.' }, 401);
  }
  failed.delete(ip);
  await env.DB.prepare("INSERT OR IGNORE INTO users (id, email, name, phone, roll, year, branch, lang, level, handle, created_at) VALUES (0, ?, 'Admin', '', '', '-', 'ADMIN', 'C++', 'Advanced', '', ?)").bind(ADMIN_EMAIL, Date.now()).run();
  const exp = Date.now() + 12 * 36e5, v = `${ADMIN_ID}.${exp}`;   // admin sessions last 12 hours
  const h = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' });
  h.append('set-cookie', cookie(`${v}.${await hmac(env, v)}`, 12 * 3600));
  h.append('set-cookie', `in=1; Path=/; Secure; SameSite=Lax; Max-Age=${12 * 3600}`);
  return new Response('{"ok":true}', { headers: h });
}
// compare via HMAC so the time taken doesn't leak how much of the password matched
async function sameSecret(env, a, b) { return (await hmac(env, 'pw:' + a)) === (await hmac(env, 'pw:' + b)); }

// "view as": cookie as=live (real clock), as=0 (the night before Day 1), as=N (Day N, a couple of hours after it unlocks)
const viewAs = user => user._as ?? 'live';
function clock(req, env, user) {
  if (user.id !== ADMIN_ID) return Date.now();
  const v = (req.headers.get('cookie') || '').match(/(?:^|;\s*)as=(\w+)/)?.[1];
  if (!v || v === 'live' || !/^\d+$/.test(v) || +v > DAYS) return Date.now();
  user._as = +v;
  return +v === 0 ? Date.parse(env.START) - 8 * 36e5 : unlockAt(env, +v) + 2 * 36e5;
}

async function adminStatus(env) {
  const now = Date.now(), day = 864e5;
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const servers = await Promise.all(judges(env).map(async (url, i) => {
    const t0 = Date.now(), ok = await fetch(url + '/gw/health', { signal: AbortSignal.timeout(5000) }).then(r => r.ok, () => false);
    return { name: 'Judge ' + (i + 1), ok, ms: Date.now() - t0 };
  }));
  const [regs, active, verdicts, perDay, recent, stuck, index] = await Promise.all([
    q('SELECT COUNT(*) AS n, SUM(created_at > ?) AS today FROM users WHERE id != 0', now - day).first(),
    q('SELECT COUNT(*) AS n FROM users u WHERE id != 0 AND (EXISTS (SELECT 1 FROM submissions WHERE user_id = u.id) OR EXISTS (SELECT 1 FROM events WHERE user_id = u.id))').first(),
    q('SELECT kind, verdict, COUNT(*) AS n FROM submissions INDEXED BY sub_time WHERE created_at > ? AND user_id != 0 GROUP BY kind, verdict', now - day).all(),
    q('SELECT day, COUNT(*) AS n FROM solves WHERE user_id != 0 GROUP BY day ORDER BY day').all(),
    q("SELECT s.created_at AS at, u.name, s.day, s.kind, s.lang, s.verdict, s.passed, s.total, s.time_ms FROM submissions s JOIN users u ON u.id = s.user_id ORDER BY s.id DESC LIMIT 15").all(),
    q("SELECT COUNT(*) AS n FROM submissions WHERE verdict = 'PENDING' AND created_at < ?", now - 2 * 6e4).first(),
    problemIndex(env),
  ]);
  return {
    now, start: env.START, today: currentDay(env, now), next_unlock: currentDay(env, now) < DAYS ? unlockAt(env, currentDay(env, now) + 1) : null,
    judge: { ok: servers.some(s => s.ok), all: servers.every(s => s.ok), servers },
    registrations: regs.n, registrations_24h: regs.today || 0, active: active.n,
    last24h: verdicts.results, stuck_pending: stuck.n,
    solves_per_day: perDay.results, problems_loaded: Object.keys(index || {}).map(Number), edited: Object.keys((await env.PROBLEMS.get('index-admin', 'json')) || {}).map(Number),
    recent: recent.results,
  };
}
// who hasn't solved a day yet, with phone numbers to nudge them; "tried" = submitted but no Accepted yet
async function adminUnsolved(env, day) {
  if (!(day >= 1 && day <= DAYS)) return { error: 'Pick a day from 1 to 30.' };
  const [{ results }, all] = await Promise.all([
    env.DB.prepare(`SELECT name, phone, year, branch, lang, EXISTS (SELECT 1 FROM submissions WHERE user_id = u.id AND day = ? AND kind = 'submit') AS tried
      FROM users u WHERE id != 0 AND NOT EXISTS (SELECT 1 FROM solves WHERE user_id = u.id AND day = ?) ORDER BY tried DESC, name COLLATE NOCASE`).bind(day, day).all(),
    env.DB.prepare('SELECT COUNT(*) AS n FROM users WHERE id != 0').first(),
  ]);
  return { day, total: all.n, rows: results };
}
// a known-good program through every judge server: proves gateway + Judge0 + tests are all working on each
async function selfTest(env) {
  const runs = await Promise.all(judges(env).map(async (url, i) => {
    const t0 = Date.now(), g = await judge(env, { day: 0, lang: 'py', mode: 'submit', code: 'a, b = map(int, input().split())\nprint(a + b)\n' }, url);
    const ok = g.results.length === g.total && g.results.every(r => r.verdict === 'AC');
    return { name: 'Judge ' + (i + 1), ok, ms: Date.now() - t0, message: ok ? 'Accepted' : (g.results[0]?.message || 'Did not accept the known-good solution.') };
  }));
  return { ok: runs.every(r => r.ok), runs };
}
// ---------- admin question editor (Days 1-30) ----------
// The editor saves in two steps: the tests go to every judge (checked by running the admin's reference solution there),
// then the question text goes to KV as "pa:<day>". The reference solution is kept apart in "ref:<day>", never sent to participants.
async function adminProblem(env, day) {
  const [pa, p, ref, ref0, solves] = await Promise.all([
    env.PROBLEMS.get('pa:' + day, 'json'), env.PROBLEMS.get('p:' + day, 'json'), env.PROBLEMS.get('ref:' + day, 'json'), env.PROBLEMS.get('ref0:' + day, 'json'),
    env.DB.prepare('SELECT COUNT(*) AS n FROM solves WHERE day = ? AND user_id != 0').bind(day).first(),
  ]);
  return { day, problem: pa || p, edited: !!pa, original: !!p, ref: ref || ref0, open: Date.now() >= unlockAt(env, day), unlock_at: unlockAt(env, day), solves: solves.n };
}
const judgeAdmin = (env, url, path, body) =>
  fetch(url + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-auth-token': env.JUDGE_TOKEN }, body })
    .then(async r => ({ ok: r.ok, ...(await r.json().catch(() => ({ error: 'Judge error, try again.' }))) }), () => ({ ok: false, error: 'The judge is unreachable right now.' }));
async function adminTests(req, env, day) {
  const body = await req.arrayBuffer(); // passed through untouched: parsing megabytes of tests here would blow the Worker's CPU limit
  if (body.byteLength > 30e6) return json({ error: 'The tests are over 30 MB.' }, 413);
  let out;
  for (const url of judges(env)) {
    const r = await judgeAdmin(env, url, `/gw/tests?day=${day}`, body);
    if (!r.ok) return json({ error: r.error || 'Judge error, try again.' }, 400);
    out = out || r;
  }
  return json(out);
}
async function adminSave(req, env, day) {
  const b = await req.json(), str = (v, max) => typeof v === 'string' && v.length <= max, bad = m => json({ error: m }, 400);
  if (!str(b.title, 120) || !b.title.trim()) return bad('Add a title (up to 120 characters).');
  if (!['Easy', 'Medium', 'Hard'].includes(b.difficulty)) return bad('Pick a difficulty.');
  if (!str(b.statement, 5e4) || !b.statement.trim()) return bad('Write the statement.');
  const tl = +b.time_limit, mem = +b.memory_mb;
  if (!(tl >= 0.2 && tl <= 10) || !(mem >= 16 && mem <= 1024)) return bad('Time limit must be 0.2 to 10 s and memory 16 to 1024 MB.');
  if (!Array.isArray(b.samples) || !b.samples.length || b.samples.length > 10 || !b.samples.every(x => str(x?.in, 1e4) && str(x?.out, 1e4))) return bad('The samples are missing.');
  if (!Number.isInteger(b.test_count) || b.test_count < b.samples.length || !Array.isArray(b.test_labels) || b.test_labels.length !== b.test_count) return bad('Check the tests on the judge before saving.');
  const text = (v, max) => (str(v, max) && v.trim() ? v : null);
  const p = {
    title: b.title.trim(), difficulty: b.difficulty, statement: b.statement, time_limit: tl, memory_mb: mem,
    samples: b.samples.map(x => ({ in: x.in, out: x.out })), test_count: b.test_count, test_labels: b.test_labels.map(l => String(l).slice(0, 80)),
    lesson: text(b.lesson, 5e4), hints: (Array.isArray(b.hints) ? b.hints : []).filter(h => text(h, 1e4)).slice(0, 3), solution: text(b.solution, 5e4),
    starters: Object.fromEntries(['py', 'cpp', 'java'].filter(k => text(b.starters?.[k], 2e4)).map(k => [k, b.starters[k]])),
  };
  const idx = (await env.PROBLEMS.get('index-admin', 'json')) || {};
  idx[day] = { title: p.title, difficulty: p.difficulty };
  await Promise.all([
    env.PROBLEMS.put('pa:' + day, JSON.stringify(p)),
    env.PROBLEMS.put('index-admin', JSON.stringify(idx)),
    b.ref && ['py', 'cpp', 'java', 'c', 'js'].includes(b.ref.lang) && str(b.ref.code, 64e3) && env.PROBLEMS.put('ref:' + day, JSON.stringify({ lang: b.ref.lang, code: b.ref.code })),
  ]);
  return json({ ok: true });
}
// undo: back to the built question (or no question at all); the judge goes first so it can never disagree with KV
async function adminRevert(env, day) {
  for (const url of judges(env)) {
    const r = await judgeAdmin(env, url, `/gw/tests-delete?day=${day}`, '{}');
    if (!r.ok) return json({ error: r.error || 'The judge is unreachable right now, nothing was changed.' }, 400);
  }
  const idx = (await env.PROBLEMS.get('index-admin', 'json')) || {};
  delete idx[day];
  await Promise.all([env.PROBLEMS.delete('pa:' + day), env.PROBLEMS.delete('ref:' + day), env.PROBLEMS.put('index-admin', JSON.stringify(idx))]);
  return json({ ok: true });
}

async function adminReset(env) {
  await env.DB.batch(['solves', 'events', 'submissions'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE user_id = 0`)));
  return { ok: true };
}
