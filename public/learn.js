const LEVEL_TEXT = { New: 'never coded before', Beginner: 'know a language, new to DSA', Intermediate: 'solved a few problems', Advanced: 'solve regularly' };
let me;
(async () => {
  me = await api('/me');
  if (me.status === 401) return showGate($('gate'), 'Sign in with the Google account you registered with to see the videos picked for you.');
  if (me.status !== 200) { $('app').hidden = false; $('app').innerHTML = `<p>${esc(me.error || 'Something went wrong.')} <button class="linkbtn" onclick="location.reload()">Try again</button></p>`; return; }
  fillBar(me);
  $('app').hidden = false; $('tabs').hidden = false;
  if (!await loadVideos()) { $('app').innerHTML = '<p>The videos could not load. Check your connection and refresh.</p>'; return; }
  draw();
  addEventListener('leap:watched', () => setTimeout(draw, 400)); // ticks the step behind the player
})();

function draw() {
  const code = vCode(me), med = vMed(), seen = watched();
  const path = vPath(me).filter(t => pickVideo(t, code, med)), n = VID.path_len[me.user.level] || 6;
  const mine = path.slice(0, n), rest = path.slice(n);
  const done = mine.filter(t => seen.has(pickVideo(t, code, med).id)).length;
  const nextT = mine.find(t => !seen.has(pickVideo(t, code, med).id));
  const unsure = !ls.get('leap:vcode') && !CODES[{ 'C++': 'cpp', Java: 'java', Python: 'py' }[me.user.lang]];
  const step = (t, i) => {
    const v = pickVideo(t, code, med), isDone = seen.has(v.id);
    return `<li class="step${isDone ? ' done' : t === nextT ? ' next' : ''}"><span class="num" aria-hidden="true">${isDone ? '✓' : i + 1}</span><div>
      <h3>${esc(topicTitle(t, code))}</h3><p>${esc(topicWhy(t, code))}</p>${videoCard(v)}
      ${v.med !== med ? `<p class="alt">No good ${med === 'hi' ? 'Hindi' : 'English'} video for this one yet, so here’s the best ${v.med === 'hi' ? 'Hindi' : 'English'} one.</p>` : ''}</div></li>`;
  };
  $('app').innerHTML = `
    <h1 class="display">Warm-up videos</h1>
    <p class="for">Picked for you: <b>${esc(LEVEL_TEXT[me.user.level] || 'getting started')}</b>, coding in <b>${CODES[code]}</b>. Watch one before you start the day’s problem, or whenever you’re stuck.</p>
    <div class="card prefs">
      <div><label id="l-code">Language you code in</label><div class="seg" role="group" aria-labelledby="l-code">${Object.entries(CODES).map(([k, v]) => `<button data-code="${k}" aria-pressed="${k === code}">${v}</button>`).join('')}</div></div>
      <div><label id="l-med">Videos in</label><div class="seg" role="group" aria-labelledby="l-med"><button data-med="en" aria-pressed="${med === 'en'}">English</button><button data-med="hi" aria-pressed="${med === 'hi'}" lang="hi">हिंदी</button></div></div>
      ${unsure ? '<p class="tip" style="flex-basis:100%">Not sure which language to pick? <b>Python</b> is the easiest to start with. You can switch any time.</p>' : ''}
    </div>
    <h2>Your path</h2>
    <div class="prog"><span>${done} of ${mine.length} watched</span><span class="bar2" aria-hidden="true"><i style="width:${Math.round(done / mine.length * 100)}%"></i></span></div>
    <ol class="steps">${mine.map(step).join('')}</ol>
    ${rest.length ? `<h2>Also useful</h2><p class="for" style="margin-bottom:14px">${me.user.level === 'New' ? 'Once the basics feel easy, these ideas show up in the contest problems.' : 'A refresher on the basics, whenever you need one.'}</p><ol class="steps more">${rest.map(step).join('')}</ol>` : ''}
    <p class="note">These are free videos by teachers on YouTube that we picked for LEAP. They play right here, and the ones you open get a ✓ on this device.</p>`;
  document.querySelectorAll('[data-code]').forEach(b => b.onclick = () => { ls.set('leap:vcode', b.dataset.code); draw(); });
  document.querySelectorAll('[data-med]').forEach(b => b.onclick = () => { ls.set('leap:vmed', b.dataset.med); draw(); });
}
