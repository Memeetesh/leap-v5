const LANGS = { py: 'Python', cpp: 'C++', java: 'Java', c: 'C', js: 'JavaScript' };
let me, S, cur, day;

(async () => {
  me = await api('/me');
  if (me.status !== 200 || !me.admin) return location.replace('/admin');
  fillBar(me);
  S = await api('/admin/status');
  day = +new URLSearchParams(location.search).get('day') || 0;
  day >= 1 && day <= 30 ? open(day) : list();
})();

function grid() {
  const loaded = new Set(S.problems_loaded || []), edited = new Set((S.edited || []).map(Number));
  return `<div class="days">${Array.from({ length: 30 }, (_, i) => i + 1).map(d =>
    `<a href="/edit?day=${d}" class="${loaded.has(d) ? '' : 'empty'} ${edited.has(d) ? 'edited' : ''} ${d === day ? 'on' : ''}" aria-label="Day ${d}${loaded.has(d) ? '' : ', no question yet'}${edited.has(d) ? ', edited here' : ''}">${d}</a>`).join('')}</div>
    <div class="legend"><span><i style="background:var(--pad)"></i>Has a question</span><span><i style="background:#fff;border-color:var(--red)"></i>Empty</span><span><i style="background:var(--sun);border-radius:50%"></i>Edited here</span></div>`;
}

function list() {
  $('app').innerHTML = `<h1 class="display">Questions</h1>
    <p class="muted">Add or change the question for any of Days 1–30. <a href="/admin">Back to the dashboard</a></p>
    <section class="card" style="margin-top:16px"><h2>Pick a day</h2>${grid()}</section>`;
}

async function open(d) {
  $('app').innerHTML = '<span class="ripple"></span>';
  cur = await api('/admin/problem/' + d);
  if (cur.status !== 200) { $('app').innerHTML = `<p class="err">${esc(cur.error || 'Could not load Day ' + d)}</p>`; return; }
  const p = cur.problem || { title: '', difficulty: 'Easy', statement: '', time_limit: 1, memory_mb: 256, samples: [{ in: '', out: '' }], test_count: 0, test_labels: [], hints: [], starters: {} };
  const hidden = p.test_count - (p.samples || []).length, ref = cur.ref || { lang: 'py', code: '' };
  const live = cur.open ? `<div class="warn">Day ${d} is already open${cur.solves ? ` and ${cur.solves} ${cur.solves === 1 ? 'person has' : 'people have'} solved it` : ''}. Saving changes it for everyone right away. Solves so far are kept; new submissions are judged on the new tests.</div>` : '';
  $('app').innerHTML = `<h1 class="display">Day ${d}${p.title ? ': ' + esc(p.title) : ''}</h1>
    <p class="muted">${cur.problem ? (cur.edited ? 'Edited here.' : 'Built from the repo.') : 'No question yet.'} Unlocks ${new Date(cur.unlock_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}. <a href="/edit">All days</a> · <a href="/admin">Dashboard</a></p>
    <details><summary>Switch day</summary>${grid()}</details>
    ${live}
    <form id="f" novalidate>
      <section class="card"><h2>Basics</h2>
        <label for="title">Title</label><input id="title" maxlength="120" value="${esc(p.title)}" required>
        <div class="two">
          <div><label for="diff">Difficulty</label><select id="diff">${['Easy', 'Medium', 'Hard'].map(x => `<option${x === p.difficulty ? ' selected' : ''}>${x}</option>`).join('')}</select></div>
          <div><label for="tl">Time limit (s, C++)</label><input id="tl" type="number" step="0.1" min="0.2" max="10" value="${+p.time_limit}"></div>
          <div><label for="mem">Memory (MB)</label><input id="mem" type="number" min="16" max="1024" value="${+p.memory_mb}"></div>
        </div>
        <p class="muted" style="margin-top:6px">Java gets 2× the time limit, Python 3×.</p></section>

      <section class="card"><h2>Statement</h2>
        <div class="row" style="margin:0 0 8px"><button type="button" class="btn ghost" id="pv">Preview</button><span class="muted">Markdown: **bold**, \`code\`, ## headings, - lists</span></div>
        <textarea id="st" class="prose big" aria-label="Statement">${esc(p.statement)}</textarea><div id="st-pv" class="preview" hidden></div></section>

      <section class="card"><h2>Samples</h2>
        <p class="muted">Inputs shown on the problem page. Their outputs come from your reference solution when you save.</p>
        <div id="samples"></div>
        <div class="row"><button type="button" class="btn ghost" id="add-s">Add a sample</button></div></section>

      <section class="card"><h2>Hidden tests</h2>
        ${hidden > 0 ? `<label class="choice"><input type="radio" name="tm" value="keep" checked> Keep the current ${hidden} hidden test${hidden === 1 ? '' : 's'}</label>` : ''}
        <label class="choice"><input type="radio" name="tm" value="new"${hidden > 0 ? '' : ' checked'}> ${hidden > 0 ? 'Replace them with' : 'Add'} new test inputs</label>
        <div id="newtests"${hidden > 0 ? ' hidden' : ''}>
          <label for="files">Test input files (one test per file, or several in a file split by a line with just <code>===</code>; up to 100 tests)</label><input id="files" type="file" multiple>
          <label for="paste">Or paste small tests, separated by a line with just <code>===</code></label>
          <textarea id="paste" placeholder="3&#10;1 2 3&#10;===&#10;1&#10;5"></textarea>
          <p class="muted" id="tcount"></p>
        </div>
        <p class="muted">Expected answers come from your reference solution, run on the judge. Answers never leave the judge.</p></section>

      <section class="card"><h2>Reference solution</h2>
        <p class="muted">A correct solution. It must pass every sample and test within the time limit, or nothing is saved. Participants never see it.</p>
        <label for="rl">Language</label><select id="rl">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}"${k === ref.lang ? ' selected' : ''}>${v}</option>`).join('')}</select>
        <label for="rc">Code</label><textarea id="rc" class="big" spellcheck="false">${esc(ref.code)}</textarea></section>

      <section class="card"><h2>Help for beginners <span class="muted">(optional)</span></h2>
        <label for="ls">Lesson (Learn tab)</label><textarea id="ls" class="prose">${esc(p.lesson || '')}</textarea>
        ${[0, 1, 2].map(i => `<label for="h${i}">Hint ${i + 1}</label><textarea id="h${i}" class="prose" style="min-height:70px">${esc((p.hints || [])[i] || '')}</textarea>`).join('')}
        <label for="so">Solution (shown when the next day unlocks)</label><textarea id="so" class="prose">${esc(p.solution || '')}</textarea>
        ${[['py', 'Python'], ['cpp', 'C++'], ['java', 'Java']].map(([k, v]) => `<label for="sr-${k}">${v} starter code</label><textarea id="sr-${k}" spellcheck="false">${esc((p.starters || {})[k] || '')}</textarea>`).join('')}
      </section>

      <div class="save"><div class="row" style="margin:0">
        <button class="btn" id="go">Save Day ${d}</button>
        <a class="btn ghost" href="/day?n=${d}" target="_blank" rel="noopener">See it as a participant</a>
        ${cur.edited ? `<button type="button" class="btn ghost" id="undo">${cur.original ? 'Undo my changes' : 'Delete this question'}</button>` : ''}
      </div><div id="msg" role="status"></div></div>
    </form>`;

  const samples = $('samples');
  const addSample = (s = { in: '', out: '' }) => {
    const box = samples.appendChild(document.createElement('div'));
    box.className = 'sample';
    box.innerHTML = `<div class="top"><span>Sample</span><button type="button" class="x">Remove</button></div>
      <textarea class="s-in" aria-label="Sample input" spellcheck="false" style="min-height:80px">${esc(s.in)}</textarea>
      ${s.out ? `<p class="muted" style="margin:8px 0 4px">Output (from the last save)</p><pre>${esc(s.out)}</pre>` : ''}`;
    box.querySelector('.x').onclick = () => { if (samples.children.length > 1) box.remove(); renumber(); };
    renumber();
  };
  const renumber = () => [...samples.children].forEach((b, i) => b.querySelector('.top span').textContent = 'Sample ' + (i + 1));
  (p.samples.length ? p.samples : [{ in: '', out: '' }]).forEach(addSample);
  $('add-s').onclick = () => samples.children.length < 10 ? addSample() : toast('Up to 10 samples.');

  $('pv').onclick = () => {
    const on = $('st-pv').hidden;
    if (on) $('st-pv').innerHTML = marked.parse($('st').value || '*Nothing yet.*');
    $('st-pv').hidden = !on; $('st').hidden = on; $('pv').textContent = on ? 'Edit' : 'Preview';
  };
  document.querySelectorAll('[name=tm]').forEach(r => r.onchange = () => $('newtests').hidden = r.value === 'keep' && r.checked);
  const countTests = async () => { const { tests, skipped } = await newTests(), n = tests.length; $('tcount').textContent = n ? `${n} test${n === 1 ? '' : 's'} ready${skipped ? ` (${skipped} left out: same as a sample, which is always tested)` : ''}.` : ''; };
  $('files').onchange = countTests; $('paste').oninput = countTests;
  if ($('undo')) $('undo').onclick = undo;
  $('f').onsubmit = e => { e.preventDefault(); save(p, hidden); };
}

// tests are separated by a line with just === , in the paste box and inside uploaded files alike
const parts = t => t.replace(/\r\n/g, '\n').split(/^===\s*$/m).map(x => x.replace(/^\n/, '')).filter(x => x.trim());
const pasted = () => parts($('paste').value);
const fix = t => t.replace(/\r\n/g, '\n').replace(/\n*$/, '\n'); // every input ends with exactly one newline
// every new hidden test from the files (one per file, or several split by ===) and the paste box; inputs that repeat a sample are left out
async function newTests() {
  const sIn = [...document.querySelectorAll('.s-in')].map(t => fix(t.value));
  const files = [...$('files').files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  const fromFiles = (await Promise.all(files.map(async f => {
    const name = f.name.replace(/\.[^.]*$/, ''), ps = parts(await f.text());
    return ps.map((t, i) => ({ label: ps.length > 1 ? `${name} ${i + 1}` : name, in: fix(t) }));
  }))).flat();
  const all = [...fromFiles, ...pasted().map((t, i) => ({ label: 'test ' + (fromFiles.length + i + 1), in: fix(t) }))];
  const tests = all.filter(t => !sIn.includes(t.in));
  return { tests, skipped: all.length - tests.length };
}

async function save(p, hidden) {
  const msg = $('msg'), go = $('go');
  const say = (t, ok) => msg.innerHTML = `<p class="${ok ? 'okmsg' : 'err'}">${esc(t)}</p>`;
  const tl = +$('tl').value, mem = +$('mem').value;
  const sIn = [...document.querySelectorAll('.s-in')].map(t => fix(t.value)).filter(t => t.trim());
  if (!$('title').value.trim()) return say('Add a title.');
  if (!$('st').value.trim()) return say('Write the statement.');
  if (!sIn.length) return say('Add at least one sample input.');
  const keep = document.querySelector('[name=tm]:checked').value === 'keep';
  let tests = null;
  if (!keep) {
    tests = (await newTests()).tests;
    if (!tests.length) return say('Add some hidden tests: pick files or paste them.');
    if (tests.length > 100) return say('Up to 100 hidden tests.');
  }
  // the judge only needs to run when something it checks has changed
  const same = keep && +p.time_limit === tl && +p.memory_mb === mem && sIn.length === p.samples.length && sIn.every((s, i) => s === p.samples[i].in);
  const ref = { lang: $('rl').value, code: $('rc').value };
  const refChanged = !cur.ref || ref.lang !== cur.ref.lang || ref.code !== cur.ref.code;
  let samples = p.samples, count = p.test_count, labels = p.test_labels;
  go.disabled = true;
  try {
    if (!same || refChanged) {
      if (!ref.code.trim()) return say('Paste a correct reference solution so the judge can work out the answers.');
      say('Running your reference solution on the judge…', true);
      const r = await api('/admin/tests/' + day, { time_limit: tl, memory_mb: mem, lang: ref.lang, code: ref.code, samples: sIn, tests });
      if (r.status !== 200 || !r.ok) return say(r.error || 'The judge could not check this. Nothing was saved.');
      samples = sIn.map((s, i) => ({ in: s, out: r.sample_outputs[i] }));
      count = r.total;
      labels = [...samples.map((_, i) => 'sample ' + (i + 1)), ...(tests ? tests.map(t => t.label) : p.test_labels.slice(p.samples.length))];
    }
    const r = await api('/admin/problem/' + day, {
      title: $('title').value, difficulty: $('diff').value, statement: $('st').value, time_limit: tl, memory_mb: mem,
      samples, test_count: count, test_labels: labels, ref,
      lesson: $('ls').value, hints: [0, 1, 2].map(i => $('h' + i).value), solution: $('so').value,
      starters: { py: $('sr-py').value, cpp: $('sr-cpp').value, java: $('sr-java').value },
    });
    if (r.status !== 200 || !r.ok) return say((r.error || 'Could not save.') + (same && !refChanged ? '' : ' The judge already has the new tests, so save again once this is fixed.'));
    toast(`Day ${day} saved.`);
    S = await api('/admin/status');
    await open(day);
    $('msg').innerHTML = `<p class="okmsg">Saved. ${count} tests in total, including the samples.</p>`;
  } finally { if ($('go')) $('go').disabled = false; }
}

async function undo() {
  if (!confirm(cur.original ? `Undo your changes to Day ${day} and go back to the original question?` : `Delete the question for Day ${day}?`)) return;
  const r = await api(`/admin/problem/${day}/revert`, {});
  if (r.status !== 200 || !r.ok) return toast(r.error || 'Could not undo.');
  toast(cur.original ? 'Back to the original.' : 'Question deleted.');
  S = await api('/admin/status');
  open(day);
}
