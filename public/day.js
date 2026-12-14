const LANGS = {
  cpp: { name: 'C++', mode: 'text/x-c++src', tpl: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    \n    return 0;\n}\n' },
  java: { name: 'Java', mode: 'text/x-java', tpl: 'import java.util.*;\nimport java.io.*;\n\n// Keep the class name Main\npublic class Main {\n    public static void main(String[] args) throws IOException {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        \n    }\n}\n' },
  py: { name: 'Python 3', mode: 'python', tpl: 'import sys\ninput = sys.stdin.readline\n\n' },
  c: { name: 'C', mode: 'text/x-csrc', tpl: '#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}\n' },
  js: { name: 'JavaScript', mode: 'javascript', tpl: "const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\n\n" },
};
const FROM_REG = { 'C++': 'cpp', Java: 'java', Python: 'py', 'Not sure yet': 'py' };
const NAMES = { OK: 'Ran', AC: 'Accepted', WA: 'Wrong answer', TLE: 'Too slow', RE: 'Crashed', CE: "Didn't compile", IE: 'Judge hiccup', PENDING: 'Judging' };
// ids 1..30 are contest days; 0, -1, -2 ... are the warm-ups on the practice rock (warm-up 1, 2, 3 ...)
const day = parseInt(new URLSearchParams(location.search).get('n') ?? '0', 10) || 0, warm = day <= 0, label = warm ? `Warm-up ${1 - day}` : `Day ${day}`;
let me, P, cm, lang, offset = 0;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const md = s => marked.parse(s || '');

(async () => {
  me = await api('/me');
  if (me.status === 401 && watching()) me = await spectatorMe();
  if (me.status === 401) return showGate($('gate'));
  if (me.status !== 200) { $('app').hidden = false; $('app').innerHTML = `<div class="card lockedday"><h1 class="display">Couldn’t reach the pond</h1><p>${esc(me.error || 'Something went wrong.')}</p><p style="margin-top:16px"><button class="btn" onclick="location.reload()">Try again</button></p></div>`; return; }
  offset = Date.now() - me.now;
  fillBar(me);
  P = await api('/day/' + day);
  const app = $('app');
  app.hidden = false;
  if (P.locked) return showLocked(app);
  if (P.status !== 200) { app.innerHTML = `<div class="card lockedday"><h1 class="display">No pad here</h1><p>${esc(P.error || 'This problem does not exist.')}</p><p style="margin-top:16px"><a class="btn" href="/pond">Back to your pond</a></p></div>`; return; }
  document.title = `${label}: ${P.title} | LEAP v5`;
  if (me.spectator) P.lesson_read = true; // visitors open on the problem, with no "new" dot and nothing to record
  render(app);
  if (!me.spectator && !store.get('leap:tour')) setTimeout(tour, 600);
})();

function showLocked(app) {
  app.innerHTML = `<div class="card lockedday">${frogSvg(110)}<h1 class="display">Day ${day} is still underwater</h1>
    <p>It surfaces in</p><div class="cd" id="cd"></div><a class="btn ghost" href="/pond">Back to your pond</a></div>`;
  if (!P.unlock_at) { $('cd').textContent = 'never'; return; }
  const tick = () => { const ms = P.unlock_at - (Date.now() - offset); if (ms <= 0) return location.reload(); $('cd').textContent = countdown(ms); };
  tick(); setInterval(tick, 1000);
}

function render(app) {
  const solved = (warm ? me.warmups : me.solved).includes(day);
  const firstTab = P.lesson && !P.lesson_read ? 'learn' : 'problem';
  app.innerHTML = `
  <div class="head">
    <span class="day">${label}</span>
    <h1 class="display">${esc(P.title)}</h1>
    <span class="diff ${esc(P.difficulty)}">${esc(P.difficulty)}</span>
    ${solved ? '<span class="v AC">Solved</span>' : ''}
    <span class="lim">Time ${P.time_limit}s (C++) · Memory ${P.memory_mb} MB</span>
    <span class="nav">${warm
      ? `${day < 0 ? `<a class="pill" href="/day?n=${day + 1}" aria-label="Previous warm-up">← Warm-up ${-day}</a>` : ''}${me.days[day - 1] ? `<a class="pill" href="/day?n=${day - 1}" aria-label="Next warm-up">Warm-up ${2 - day} →</a>` : ''}`
      : `${day > 1 ? `<a class="pill" href="/day?n=${day - 1}" aria-label="Previous day">← Day ${day - 1}</a>` : ''}${day < 30 ? `<a class="pill" href="/day?n=${day + 1}" aria-label="Next day">Day ${day + 1} →</a>` : ''}`}</span>
  </div>
  <div class="tabs" role="tablist" id="tabs">
    ${P.lesson ? `<button role="tab" data-t="learn">Learn${P.lesson_read ? '' : '<span class="dot" aria-label="new"></span>'}</button>` : ''}
    <button role="tab" data-t="problem">Problem</button>
    <button role="tab" data-t="code">Code</button>
    <button role="tab" data-t="solution">Solution</button>
  </div>
  <div class="cols" id="cols">
    <section class="card left" id="left">
      <div class="pane p-learn md">${md(P.lesson)}<div class="watch" id="watch"></div><div class="next"><button class="btn" id="go-problem">Start the problem →</button></div></div>
      <div class="pane p-problem">
        <div class="md">${md(P.statement)}</div>
        ${P.samples.map((s, i) => `<div class="sample"><h3>Sample ${i + 1}</h3><div class="io">
          <div><b>Input <button data-copy="${i}">Copy</button></b><pre>${esc(s.in)}</pre></div>
          <div><b>Output</b><pre>${esc(s.out)}</pre></div></div></div>`).join('')}
        ${P.hints_total ? `<div class="hints" id="hints"><h3>Stuck? 🐸</h3><p class="note">Hints are free and never touch your streak. Open them one at a time.</p><div id="hintlist"></div><button class="btn ghost" id="hintbtn"></button></div>` : ''}
      </div>
      <div class="pane p-solution" id="solpane"></div>
    </section>
    <section class="card editor" id="editor">
      <div class="tools">
        <select id="lang" aria-label="Language">${Object.entries(LANGS).map(([k, l]) => `<option value="${k}">${l.name}</option>`).join('')}</select>
        <span class="sp"></span>
        <button class="linkbtn" id="reset">Reset code</button>
      </div>
      <p class="starter-note" id="starter-note"></p>
      <textarea id="code"></textarea>
      <details class="custom"><summary>Custom input</summary><textarea id="custom" placeholder="Type your own input, then press Run to see your output." spellcheck="false"></textarea></details>
      <div class="actions">
        <button class="btn ghost" id="run">Run</button>
        <button class="btn green" id="submit">Submit ▶</button>
        <a class="btn green spectate-only" href="${swapMode('signin')}">Sign in to submit</a>
      </div>
      <div class="result" id="result" aria-live="polite"><p class="hint" style="background:none;border:0;padding:0;color:var(--ink-soft)">${me.spectator
        ? `You’re watching. Participants write their code right here, and Submit checks it on ${P.tests} hidden tests.`
        : `Run checks your code on the samples (or your custom input). Submit checks it on ${P.tests} hidden tests.`}</p></div>
      <details class="subs" id="subs"><summary>My submissions (${P.submissions.length})</summary><div id="sublist"></div></details>
    </section>
  </div>`;

  // tabs
  document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => showTab(b.dataset.t));
  $('go-problem').onclick = () => showTab('problem');
  // desktop: the tabs only switch the left card, so they live at the top of it; phones keep a full-width sticky bar
  const mq = matchMedia('(max-width:900px)'), placeTabs = () => mq.matches ? $('cols').before($('tabs')) : $('left').prepend($('tabs'));
  mq.addEventListener('change', placeTabs); placeTabs();
  showTab(firstTab, true);
  guard();
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(P.samples[b.dataset.copy].in); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1500); } catch {}
  });

  // hints, solution
  if (P.hints_total) drawHints();
  drawSolution();
  tagCode($('left'));

  // editor: saved code, else this problem's starter (which already reads the input), else a blank template
  lang = store.get('leap:lang') || FROM_REG[me.user.lang] || 'cpp';
  $('lang').value = lang;
  cm = CodeMirror.fromTextArea($('code'), { lineNumbers: true, lineWrapping: true, indentUnit: 4, tabSize: 4, matchBrackets: true, autoCloseBrackets: true, mode: LANGS[lang].mode, extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    ') } });
  loadCode();
  drawWatch();
  showLangCode();
  cm.on('change', () => store.set(key(), cm.getValue()));
  $('lang').onchange = () => { lang = $('lang').value; store.set('leap:lang', lang); cm.setOption('mode', LANGS[lang].mode); loadCode(); drawWatch(); showLangCode(); };
  $('reset').onclick = () => { if (confirm('Replace your code with the starter code?')) cm.setValue(starter()); };
  $('run').onclick = () => go('run');
  $('submit').onclick = () => go('submit');
  drawSubs(P.submissions);
}
const key = () => `leap:code:${day}:${lang}`;

// lessons and solutions carry code in several languages: label each block, and when one is in the
// language you're coding in, show only that one
const MD_LANG = { python: ['py', 'Python'], cpp: ['cpp', 'C++'], java: ['java', 'Java'] };
function tagCode(root) {
  root.querySelectorAll('pre > code[class*="language-"]').forEach(c => {
    const m = MD_LANG[(c.className.match(/language-(\w+)/) || [])[1]];
    if (m) Object.assign(c.parentElement.dataset, { lang: m[0], label: m[1] });
  });
}
function showLangCode() {
  document.querySelectorAll('.p-learn, #solpane').forEach(root => {
    const blocks = [...root.querySelectorAll('pre[data-lang]')], has = blocks.some(b => b.dataset.lang === lang);
    blocks.forEach(b => b.hidden = has && b.dataset.lang !== lang);
  });
}

// warm-ups: a video on the Learn tab for this problem's idea, in the language being coded and the chosen English / Hindi
async function drawWatch() {
  const box = $('watch');
  if (!box || !P.topic || !(await loadVideos())) return;
  const code = CODES[lang] ? lang : vCode(me), med = vMed(), other = med === 'en' ? 'hi' : 'en';
  const v = pickVideo(P.topic, code, med);
  if (!v) { box.innerHTML = ''; return; }
  const canSwitch = pickVideo(P.topic, code, other)?.med === other && v.med !== other;
  box.innerHTML = `<h3>🎬 Watch it explained</h3>${videoCard(v)}
    <p class="watch-row">${canSwitch ? `<button class="linkbtn" id="watch-med"${other === 'hi' ? ' lang="hi"' : ''}>${other === 'hi' ? 'हिंदी में देखें' : 'Watch in English'}</button>` : ''}<a href="/learn">More warm-up videos →</a></p>`;
  if (canSwitch) $('watch-med').onclick = () => { ls.set('leap:vmed', other); drawWatch(); };
}
const starter = () => P.starters?.[lang] || LANGS[lang].tpl;
function loadCode() {
  cm.setValue(store.get(key()) || starter());
  $('starter-note').textContent = P.starters?.[lang] ? 'The starter code already reads the input. Write your logic where it says "your code here".' : '';
  $('starter-note').hidden = !P.starters?.[lang];
}

let lessonMarked = false;
function showTab(t, first) {
  const cols = $('cols'), left = $('left');
  cols.dataset.tab = t;
  if (t !== 'code') left.dataset.show = t;
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
  if (t === 'code') cm?.refresh();
  // phones: the bar is sticky and a stuck bar reports its stuck position, so measure from the content right below it
  if (!first) { const tb = $('tabs'), y = getComputedStyle(tb).position === 'sticky' ? tb.nextElementSibling.getBoundingClientRect().top + scrollY - tb.offsetHeight : tb.getBoundingClientRect().top + scrollY - 12; scrollTo({ top: Math.min(scrollY, y), behavior: 'instant' }); }
  if (t === 'learn' && !P.lesson_read && !lessonMarked) {   // reading the lesson counts (for points later)
    lessonMarked = true;
    api('/lesson', { day }).then(() => document.querySelector('#tabs [data-t=learn] .dot')?.remove());
  }
}

function drawHints() {
  const n = P.hints.length;
  $('hintlist').innerHTML = P.hints.map((h, i) => `<div class="hint"><div class="n">Hint ${i + 1} of ${P.hints_total}</div><div class="md">${md(h)}</div></div>`).join('');
  const b = $('hintbtn');
  b.hidden = n >= P.hints_total;
  b.textContent = n === 0 ? 'Show hint 1' : `Show hint ${n + 1} of ${P.hints_total}`;
  b.onclick = async () => {
    b.disabled = true;
    const r = await api('/hint', { day });
    b.disabled = false;
    if (r.status !== 200) return toast(r.error || 'Could not load the hint, try again.');
    P.hints = r.hints; drawHints();
  };
}

function drawSolution() {
  const pane = $('solpane');
  if (P.solution) { pane.innerHTML = `<div class="md">${md(P.solution)}</div>`; tagCode(pane); if (lang) showLangCode(); return; }
  pane.innerHTML = `<div class="locked-sol">${frogSvg(80)}<h2 class="display" style="font-size:1.5rem;margin:6px 0">The solution is still underwater</h2>
    <p style="color:var(--ink-soft)">It surfaces when Day ${day + 1} unlocks, so everyone gets a fair try first. Until then, the hints in the Problem tab can help.</p>
    <div class="cd" id="sol-cd"></div><button class="btn ghost" onclick="showTab('problem')">Back to the problem</button></div>`;
  const tick = () => { const ms = P.solution_at - (Date.now() - offset); if (ms <= 0) return location.reload(); const el = $('sol-cd'); if (el) el.textContent = 'in ' + countdown(ms); };
  tick(); setInterval(tick, 1000);
}

// what to say about a verdict, without ever showing hidden test data
function advice(r) {
  const at = r.failed_test ? `test ${r.failed_test}${r.failed_label ? `, ${r.failed_label}` : ''}` : '';
  const big = /large|maximum|overflow/.test(r.failed_label || '');
  const lt = { cpp: '`long long`', c: '`long long`', java: '`long`', js: '`BigInt`' }[lang];
  switch (r.verdict) {
    case 'WA': return ['Almost! Wrong answer on ' + at + '.',
      big && lt ? `Big numbers can overflow. Store totals and counts in ${lt}.` :
      /no answer|none/.test(r.failed_label || '') ? 'Check what you print when there is no valid answer.' :
      /single|one element|tiny/.test(r.failed_label || '') ? 'Check the smallest possible input, like a single element.' :
      /equal|duplicates|same|zeros/.test(r.failed_label || '') ? 'Check what happens when values repeat or are all equal.' :
      'Re-read the output format and try your own small inputs with Custom input.'];
    case 'TLE': return ['Correct idea, but too slow on ' + at + '.', 'Look at the constraints: aim for O(n) or O(n log n). ' + (lang === 'py' ? 'In Python, read input with sys.stdin and print once at the end. ' : '') + (P.hints_total ? 'The hints show a faster way.' : '')];
    case 'RE': return ['Your program crashed on ' + at + '.', 'Usually an index out of range, dividing by zero, or recursion that goes too deep. ' + (r.message ? 'The error message is below.' : 'Hidden tests stay hidden, so to see the error message press Run, or try a similar input in Custom input.')];
    case 'CE': return ["Your code didn't compile.", 'Look for the line number in the message below. ' + (lang === 'java' ? 'In Java the class must be named Main.' : '')];
    case 'IE': return ['The judge hiccupped. Not your fault!', 'Wait a few seconds and submit again.'];
  }
  return null;
}
const frogMini = () => frogSvg(40);

// highlight the first line where your output differs from the expected one
function diffPre(out, exp) {
  if (exp == null) return esc(out) || ' ';
  const a = (out || '').replace(/\s+$/, '').split('\n'), b = exp.replace(/\s+$/, '').split('\n');
  let k = a.findIndex((l, i) => l.trim().split(/\s+/).join(' ') !== (b[i] ?? '').trim().split(/\s+/).join(' '));
  if (k < 0 && a.length !== b.length) k = Math.min(a.length, b.length);
  return a.map((l, i) => i === k ? `<mark>${esc(l) || ' '}</mark>` : esc(l)).join('\n') + (k >= a.length ? '\n<mark>(missing line)</mark>' : '') || ' ';
}

async function go(kind) {
  const custom = $('custom').closest('details').open && $('custom').value.trim() ? $('custom').value : null;
  const btns = [$('run'), $('submit')];
  btns.forEach(b => b.disabled = true);
  $('result').innerHTML = `<div class="line"><span class="ripple"></span> ${kind === 'run' ? 'Running' : `Judging on ${P.tests} tests`}…</div>`;
  const r = await api('/' + kind, { day, lang, code: cm.getValue(), ...(kind === 'run' && custom != null && { input: custom }) });
  btns.forEach(b => b.disabled = false);
  if (r.status !== 200) { $('result').innerHTML = `<p class="line" style="color:var(--red)">${esc(r.error || 'Something went wrong, try again.')}</p>`; return; }

  let html = `<div class="line"><span class="v ${r.verdict}">${NAMES[r.verdict]}</span>
    <span>${r.verdict === 'CE' || r.verdict === 'OK' ? '' : `${r.passed}/${r.total} ${kind === 'run' ? 'samples' : 'tests'} passed`}${r.verdict === 'CE' ? '' : ` · ${(r.time_ms / 1000).toFixed(2)} s`}</span></div>`;
  const a = kind === 'submit' ? advice(r) : null;
  if (a) html += `<div class="say">${frogMini()}<div><b>${esc(a[0])}</b><p>${md(a[1]).replace(/^<p>|<\/p>\n?$/g, '')}</p></div></div>`;
  if (r.message) html += `<pre>${esc(r.message)}</pre>`;
  if (kind === 'run' && r.verdict !== 'CE') {
    if (r.verdict === 'WA') html += `<div class="say">${frogMini()}<div><b>Your output doesn't match yet.</b><p>The first line that differs is highlighted.</p></div></div>`;
    html += r.cases.map((c, i) => `<div class="case"><div class="line"><span class="v ${c.verdict}">${custom != null ? 'Output' : 'Sample ' + (i + 1)}</span><span>${(c.time_ms / 1000).toFixed(2)} s</span></div>
      <div class="io"><div><b>Input</b><pre>${esc(c.input)}</pre></div>${c.expected != null ? `<div><b>Expected</b><pre>${esc(c.expected)}</pre></div>` : ''}<div><b>Your output</b><pre>${c.verdict === 'WA' ? diffPre(c.output, c.expected) : esc(c.output) || ' '}</pre></div></div>
      ${c.message && c.verdict !== 'AC' ? `<pre>${esc(c.message)}</pre>` : ''}</div>`).join('');
  }
  if (kind === 'submit' && r.verdict === 'AC') {
    if (r.first_solve) {
      const before = me, m2 = await api('/me');
      if (m2.status === 200) { me = m2; fillBar(me); }
      html = `<div class="win">${frogSvg(64, me.level.n, myLook(me.level.n))}<div><b style="font-size:1.2rem">${!warm ? `Pad ${day} reached! 🎉` : day === 0 ? 'First hop done! 🎉' : `${label} done! 🎉`}</b><br>Streak: ${me.streak} 🔥 · ${me.points} 🪷</div></div>` + html;
      celebrate(r.reward, before, me);
    } else toast('Accepted');
  }
  $('result').innerHTML = html;
  if (kind === 'submit') { const p2 = await api('/day/' + day); if (p2.submissions) drawSubs(p2.submissions); }
}

// first solve of a day: confetti, what it earned, level-up and new badges, and a card to share
function celebrate(reward, before, after) {
  confetti();
  const newBadges = BADGES.filter(([id]) => after.badges.includes(id) && !before.badges.includes(id));
  const up = after.level.n > before.level.n;
  // warm-ups: the next unsolved one after this, else any unsolved one
  const ids = warmIds(after), nxt = warm ? ids.find(d => d < day && !after.warmups.includes(d)) ?? ids.find(d => !after.warmups.includes(d)) : null;
  $('partybody').innerHTML = `<div class="party-top">${frogSvg(110, after.level.n, myLook(after.level.n))}
      <h2 id="party-t">${!warm ? `Pad ${day} reached!` : day === 0 ? 'First hop!' : `${label} done!`}</h2>
      <p>${!warm ? `${esc(P.title)} · ${after.streak} day streak 🔥` : nxt != null ? `Up next on the practice rock: <b>${esc(after.days[nxt]?.title || 'Warm-up ' + (1 - nxt))}</b>` : 'Every warm-up is done. You’re ready for the contest 🐸'}</p></div>
    ${reward && reward.total ? `<div class="gain">${reward.items.map(([k, v]) => `<div><span>${esc(k)}</span><span>+${v} 🪷</span></div>`).join('')}<div><span>Total</span><span>+${reward.total} 🪷</span></div></div>` : ''}
    ${up ? `<div class="lvlup">⬆️ Level up! You're a ${esc(after.level.name)} now. Your frog got a new look.</div>` : ''}
    ${levelCard(after)}
    ${newBadges.length ? `<p style="margin-top:12px;font-weight:700">New badge${newBadges.length > 1 ? 's' : ''}</p><div class="newb">${newBadges.map(([, e, n]) => `<span>${e} ${esc(n)}</span>`).join('')}</div>` : ''}
    <div class="party-row">${!warm ? '<button class="btn" id="share">Share my hop</button>' : nxt != null ? `<a class="btn" href="/day?n=${nxt}">Warm-up ${1 - nxt} →</a>` : '<a class="btn" href="/learn">Warm-up videos</a>'}<a class="btn ghost" href="/pond">Back to my pond</a></div>`;
  $('party').showModal();
  $('party').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
  if (!warm) $('share').onclick = async () => {
    $('share').disabled = true; $('share').textContent = 'Making your card…';
    const url = await shareCard({ day, title: P.title, streak: after.streak, level: after.level, points: after.points, name: after.user.name.split(/\s+/)[0] });
    await shareImage(url, `I just solved Day ${day} of LEAP v5 🐸 ${after.streak} day streak. Join: ${location.origin}`);
    $('share').disabled = false; $('share').textContent = 'Share my hop';
  };
}

function drawSubs(list) {
  $('subs').querySelector('summary').textContent = `My submissions (${list.length})`;
  $('sublist').innerHTML = list.length ? `<table>${list.map(s => `<tr><td><span class="v ${esc(s.verdict)}">${esc(s.verdict)}</span></td><td>${esc(LANGS[s.lang]?.name || s.lang)}</td><td>${s.total ? `${s.passed}/${s.total}` : ''}</td><td>${new Date(s.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td></tr>`).join('')}</table>` : '<p style="color:var(--ink-soft)">No submissions yet.</p>';
}

// ---------- first-visit tour (four steps, once per device) ----------
function tour() {
  const phone = matchMedia('(max-width:900px)').matches;
  const to = t => () => showTab(t === 'code' && !phone ? 'problem' : t, true);
  runTour([
    { before: to(P.lesson ? 'learn' : 'problem'), sel: '#tabs', title: 'Start here', body: P.lesson ? 'Every day opens with a 2-minute lesson on the one idea you need. Then read the problem.' : 'Read the problem and the samples first.' },
    { before: to('code'), sel: '.tools', title: 'Pick your language', body: 'The starter code already reads the input for you. Just fill in the logic.' },
    { before: to('code'), sel: '#run', title: 'Run', body: 'Checks your code on the samples and shows your output next to the expected one.' },
    { before: to('code'), sel: '#submit', title: 'Submit', body: 'Checks your code on hidden tests. Accepted means you hop onto the pad! 🐸' },
  ], { key: 'leap:tour', done: () => showTab(P.lesson && !P.lesson_read ? 'learn' : 'problem') });
}

function guard() {
  const box = document.querySelector('.p-problem'), who = me.user.email || me.user.name || '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="130"><text x="14" y="78" transform="rotate(-18 170 65)" font-family="sans-serif" font-size="13" fill="#14295A">${esc(who)}</text></svg>`;
  box.insertAdjacentHTML('afterbegin', `<div class="wm" aria-hidden="true" style="background-image:url('data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}')"></div>`);
  for (const e of ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart']) box.addEventListener(e, ev => ev.preventDefault());
  const away = on => document.body.classList.toggle('away', on);
  addEventListener('blur', () => away(true)); addEventListener('focus', () => away(false));
  document.addEventListener('visibilitychange', () => away(document.hidden));
}
