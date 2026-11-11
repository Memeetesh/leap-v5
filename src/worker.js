// LEAP v5 API. Static pages come from public/; anything under /api lands here.
// Bindings: DB (D1), PROBLEMS (KV: "p:<day>" -> {title, difficulty, statement, time_limit, memory_mb, samples, test_count})
// Vars: START (ISO time Day 1 unlocks), GOOGLE_CLIENT_ID, JUDGE_URL (judge VM; hidden tests live there), SHEET_URL
// Secrets: JUDGE_TOKEN, SESSION_SECRET, ADMIN_KEY

const DAYS = 30, DAY_MS = 864e5;
const LANGS = ['cpp', 'c', 'java', 'py', 'js']; // time multipliers live in judge/gateway.py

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
      if (route === 'POST /api/admin/login') return await adminLogin(req, env);

      const user = await session(req, env);
      if (route === 'GET /api/admin/export') return await exportCsv(req, env, url, user);
      if (!user) return json({ error: 'sign in' }, 401);
      user.now = clock(req, env, user); // the admin can view the contest as of any day; everyone else gets the real time
      if (route.startsWith('GET /api/admin/') || route.startsWith('POST /api/admin/')) {
        if (user.id !== ADMIN_ID) return json({ error: 'forbidden' }, 403);
        if (route === 'GET /api/admin/status') return json(await adminStatus(env));
        if (route === 'POST /api/admin/selftest') return json(await selfTest(env));
        if (route === 'POST /api/admin/reset') return json(await adminReset(env));
      }
      if (route === 'GET /api/me') return json(await me(env, user));
      let m = route.match(/^GET \/api\/day\/(\d+)$/);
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
const isOpen = (env, day, now) => day === 0 || (day >= 1 && day <= DAYS && now >= unlockAt(env, day));
const currentDay = (env, now) => Math.max(0, Math.min(DAYS, Math.floor((now - Date.parse(env.START)) / DAY_MS) + 1));
const problem = (env, day) => env.PROBLEMS.get('p:' + day, 'json');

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
  const row = await env.DB.prepare(
    'INSERT INTO users (email, name, phone, roll, year, branch, lang, level, handle, created_at) VALUES (?,?,?,?,?,?,?,?,?,?) RETURNING id'
  ).bind(u.email, u.name, u.phone, u.roll, u.year, u.branch, u.lang, u.level, u.handle, Date.now()).first();
  if (env.SHEET_URL) ctx.waitUntil(fetch(env.SHEET_URL, { method: 'POST', body: JSON.stringify({ ...u, id: row.id }) }).catch(() => {}));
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
  if (days.has(0)) b.push('first_hop');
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
  const [g, index] = await Promise.all([progress(env, user.id, today), env.PROBLEMS.get('index', 'json')]);
  const days = g.solves.map(s => s.day);
  return {
    user: { id: user.id, name: user.name, email: user.email, lang: user.lang, league: league(user.level) },
    start: env.START, now: user.now, today,
    ...(user.id === ADMIN_ID && { admin: true, as: viewAs(user) }),
    // titles only for days that are open (no spoilers for locked days)
    days: Object.fromEntries(Object.entries(index || {}).filter(([d]) => isOpen(env, +d, user.now))),
    solved: days.filter(d => d >= 1), practice: days.includes(0),
    streak: streak(days, today), points: g.points, level: g.level, badges: g.badges, lessons: g.lessons,
  };
}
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
    env.DB.prepare('SELECT id, name, year, branch, level FROM users WHERE id != 0 AND id IN (SELECT DISTINCT user_id FROM solves WHERE day >= 1)').all(),
  ]);
  const lessons = new Map(l.results.map(r => [r.user_id, r.n]));
  const by = new Map(u.results.map(r => [r.id, { id: r.id, name: shortName(r.name), year: r.year, branch: r.branch, league: league(r.level), days: [], points: (lessons.get(r.id) || 0) * 5, time: 0 }]));
  let pulse = 0;
  for (const r of s.results) {
    const e = by.get(r.user_id); if (!e) continue;
    e.days.push(r.day); e.points += points(env, r).total; e.time += Math.max(0, r.at - unlockAt(env, r.day));
    if (r.day === today) pulse++;
  }
  const rows = [...by.values()].map(e => ({ ...e, streak: streak(e.days, today), solved: e.days.length, level: level(e.points).name, time: Math.round(e.time / 6e4) }));
  rows.sort((a, b) => b.points - a.points || b.streak - a.streak || a.time - b.time);
  rows.forEach((r, i) => { r.rank = i + 1; delete r.days; });
  board = { at: Date.now(), today, pulse, rows };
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
  const { test_count, hints = [], solution, ...pub } = p;
  return json({
    day, ...pub, tests: test_count, submissions: results,
    lesson_read: kinds.has('lesson'),
    hints_total: hints.length, hints: hints.slice(0, opened),
    solution: solutionOpen(env, day, user.now) ? solution : null,
    solution_at: solutionOpen(env, day, user.now) ? null : unlockAt(env, day + 1),
  });
}
const solutionOpen = (env, day, now) => day === 0 || now >= unlockAt(env, day + 1);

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

  // rate limit: one judge request per 10 s, 60 submits a day (rate limits use the real clock; the solve time uses the viewed one)
  const now = Date.now(), at = user.now;
  const last = await env.DB.prepare('SELECT created_at FROM submissions WHERE user_id = ? ORDER BY id DESC LIMIT 1').bind(user.id).first();
  if (last && now - last.created_at < 10e3) return json({ error: `Slow down a little: try again in ${Math.ceil((10e3 - (now - last.created_at)) / 1e3)} s.` }, 429);
  if (kind === 'submit') {
    const c = await env.DB.prepare("SELECT COUNT(*) AS n FROM submissions WHERE user_id = ? AND kind = 'submit' AND created_at > ?").bind(user.id, now - DAY_MS).first();
    if (c.n >= 60) return json({ error: 'You have hit 60 submissions in 24 hours. Take a break and come back later.' }, 429);
  }

  const row = await env.DB.prepare('INSERT INTO submissions (user_id, day, kind, lang, code, verdict, created_at) VALUES (?,?,?,?,?,?,?) RETURNING id')
    .bind(user.id, +day, kind, lang, kind === 'submit' ? code : '', 'PENDING', now).first();

  const custom = kind === 'run' && input != null;
  const g = await judge(env, { day: +day, lang, code, mode: kind, ...(custom && { input }) });
  // submit stops at the first failing test; run (samples) reports every case
  const results = g.results, total = g.total;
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
        env.DB.prepare("SELECT COUNT(*) AS n FROM submissions WHERE user_id = ? AND day = ? AND kind = 'submit' AND id < ?").bind(user.id, +day, row.id).first(),
        env.DB.prepare("SELECT 1 FROM events WHERE user_id = ? AND day = ? AND kind LIKE 'hint%'").bind(user.id, +day).first(),
      ]);
      const solve = { day: +day, at, lang, first_try: earlier.n === 0 ? 1 : 0, hinted: hint ? 1 : 0 };
      await env.DB.prepare('INSERT OR IGNORE INTO solves (user_id, day, at, lang, first_try, hinted) VALUES (?,?,?,?,?,?)').bind(user.id, solve.day, solve.at, solve.lang, solve.first_try, solve.hinted).run();
      out.first_solve = true;
      out.reward = points(env, solve);
    }
  }
  if (kind === 'submit' && fail >= 0) out.failed_label = p.test_labels?.[fail] || null; // e.g. "a very large input", never the data
  if (fail >= 0 && (verdict === 'CE' || verdict === 'RE' || verdict === 'IE')) out.message = results[fail].message; // compiler/runtime text helps, and leaks no test data
  if (kind === 'run' && verdict !== 'CE') {
    const cases = custom ? [{ in: input, out: null }] : p.samples;
    out.cases = results.map((r, i) => ({ input: cases[i]?.in, expected: cases[i]?.out, output: r.stdout, verdict: r.verdict, message: r.message, time_ms: r.time_ms }));
  }
  return json(out);
}

// The judge gateway (judge/gateway.py on the VM) compiles once, runs the day's tests and returns per-test results.
async function judge(env, body) {
  const fail = message => ({ total: 1, results: [{ verdict: 'IE', time_ms: 0, message }] });
  let r;
  try {
    r = await fetch(env.JUDGE_URL + '/gw/judge', { method: 'POST', headers: { 'content-type': 'application/json', 'x-auth-token': env.JUDGE_TOKEN }, body: JSON.stringify(body) });
  } catch { return fail('The judge is unreachable right now. Try again in a minute.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.results) { console.error('judge', r.status, JSON.stringify(j)); return fail(j.error || 'Judge error, try again in a minute.'); }
  return j;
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
  const cell = v => (v == null ? '' : /[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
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
  const t0 = Date.now();
  const health = await fetch(env.JUDGE_URL + '/gw/health', { signal: AbortSignal.timeout(6000) }).then(r => r.ok, () => false);
  const judgeMs = Date.now() - t0;
  const [regs, active, verdicts, perDay, recent, stuck, index] = await Promise.all([
    q('SELECT COUNT(*) AS n, SUM(created_at > ?) AS today FROM users WHERE id != 0', now - day).first(),
    q('SELECT COUNT(DISTINCT user_id) AS n FROM (SELECT user_id FROM submissions WHERE user_id != 0 UNION SELECT user_id FROM events WHERE user_id != 0)').first(),
    q('SELECT kind, verdict, COUNT(*) AS n FROM submissions WHERE created_at > ? AND user_id != 0 GROUP BY kind, verdict', now - day).all(),
    q('SELECT day, COUNT(*) AS n FROM solves WHERE user_id != 0 GROUP BY day ORDER BY day').all(),
    q("SELECT s.created_at AS at, u.name, s.day, s.kind, s.lang, s.verdict, s.passed, s.total, s.time_ms FROM submissions s JOIN users u ON u.id = s.user_id ORDER BY s.id DESC LIMIT 15").all(),
    q("SELECT COUNT(*) AS n FROM submissions WHERE verdict = 'PENDING' AND created_at < ?", now - 2 * 6e4).first(),
    env.PROBLEMS.get('index', 'json'),
  ]);
  return {
    now, start: env.START, today: currentDay(env, now), next_unlock: currentDay(env, now) < DAYS ? unlockAt(env, currentDay(env, now) + 1) : null,
    judge: { ok: health, ms: judgeMs },
    registrations: regs.n, registrations_24h: regs.today || 0, active: active.n,
    last24h: verdicts.results, stuck_pending: stuck.n,
    solves_per_day: perDay.results, problems_loaded: Object.keys(index || {}).map(Number),
    recent: recent.results,
  };
}
// a known-good program through the real judge: proves gateway + Judge0 + tests are all working
async function selfTest(env) {
  const t0 = Date.now();
  const g = await judge(env, { day: 0, lang: 'py', mode: 'submit', code: 'a, b = map(int, input().split())\nprint(a + b)\n' });
  const ok = g.results.length === g.total && g.results.every(r => r.verdict === 'AC');
  return { ok, ms: Date.now() - t0, verdicts: g.results.map(r => r.verdict), message: ok ? 'Judge accepted the known-good solution.' : (g.results[0]?.message || 'Judge did not accept the known-good solution.') };
}
async function adminReset(env) {
  await env.DB.batch(['solves', 'events', 'submissions'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE user_id = 0`)));
  return { ok: true };
}
