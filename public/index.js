if (/(?:^|;\s*)in=1/.test(document.cookie) && !location.hash && !location.search) location.replace('/pond');
// ===== CONFIG =====
const SCRIPT_URL = '/api/register'; // the site's API (it mirrors each row to the Google Sheet). Empty = demo mode, nothing saved
const START = new Date('2026-11-15T00:00:00+05:30'); // Day 1
// ==================

const NS = 'http://www.w3.org/2000/svg';
const LOTUS = ['#E8452A','#E6197F','#F5B51E','#17B5AB','#1C4FAA'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };

// days to go
const days = Math.ceil((START - Date.now()) / 864e5);
$('togo').textContent = days > 1 ? `${days} days to go` : days === 1 ? 'Starts tomorrow' : 'LEAP v5 is live';
const today = Math.max(0, Math.min(30, Math.floor((Date.now() - START - 6 * 36e5) / 864e5) + 1)); // days unlock at 6:00 AM IST
if (days < 1) $('togo').outerHTML = `<a id="togo" href="/pond?watch" style="display:inline-flex;align-items:center;background:var(--sun);border:2px solid var(--ink);border-radius:999px;padding:6px 14px;font-weight:700;font-size:15px;text-decoration:none">Watch live →</a>`;
// arriving from the sign-in page with an unregistered Google account: prefill it
const qp = new URLSearchParams(location.search);
if (qp.get('email')) $('form').elements.email.value = qp.get('email');
if (qp.get('name')) $('form').elements.name.value = qp.get('name');

// lily pad: a circle with a notch cut out
function padPath(r){
  const a = 0.32;
  return `M0 0L${r*Math.cos(a)} ${r*Math.sin(a)}A${r} ${r} 0 1 1 ${r*Math.cos(-a)} ${r*Math.sin(-a)}Z`;
}
function drawPad(g, r, rot){
  const p = el('g', {transform:`rotate(${rot})`}, g);
  el('path', {d:padPath(r), fill:'#3F9A4A', stroke:'#2E7A38', 'stroke-width':3, 'stroke-linejoin':'round'}, p);
  for (const a of [-2.2,-1.1,0.9,2.0,3.0]) el('path', {d:`M0 0L${r*.78*Math.cos(a)} ${r*.78*Math.sin(a)}`, stroke:'#58B65F', 'stroke-width':2, 'stroke-linecap':'round'}, p);
}
drawPad(el('g', {id:'padIcon'}, document.querySelector('defs')), 30, -25); // used by the steps list

// ---- the pond: start rock + 30 pads in a serpentine (10x3 on wide screens, 6x5 on phones) ----
const board = $('board');
const phone = matchMedia('(max-width:600px)');
let pads, blooms, frog, S = 1;
let pos = 0, target = 0, facing = 90, hopping = null;
const put = () => frog.style.transform = `translate(${pads[pos].x}px,${pads[pos].y}px) rotate(${facing}deg)`;

function buildBoard(){
  const narrow = phone.matches;
  S = narrow ? 1.55 : 1;
  const cols = narrow ? 6 : 10, x0 = narrow ? 215 : 150, dx = narrow ? 140 : 84, y0 = narrow ? 100 : 96, dy = narrow ? 195 : 224;
  board.setAttribute('viewBox', `0 0 1000 ${narrow ? 1010 : 650}`);
  board.replaceChildren();
  pads = [{x: narrow ? 78 : 52, y: y0, r: 32*S}];
  for (let i = 0; i < 30; i++){
    const row = Math.floor(i/cols), col = i%cols, t = row % 2 ? cols-1-col : col;
    pads.push({x: x0 + t*dx + Math.sin(i*1.9)*12, y: y0 + row*dy + Math.cos(i*2.7)*(narrow ? 18 : 22), r: (i === 29 ? 50 : 35 + (i*7)%5*1.5) * S});
  }
  let route = `M${pads[0].x} ${pads[0].y}`;
  for (let i = 1; i < pads.length; i++){ const a = pads[i-1], b = pads[i]; route += `Q${(a.x+b.x)/2 + (b.y-a.y)*.18} ${(a.y+b.y)/2 - (b.x-a.x)*.18} ${b.x} ${b.y}`; }
  el('path', {d:route, class:'route', 'stroke-width':4*S, 'stroke-dasharray':`1 ${16*S}`}, board);

  const rock = el('g', {transform:`translate(${pads[0].x} ${pads[0].y}) scale(${S})`}, board);
  el('path', {d:'M-38 6C-40-14-22-30 0-30S40-16 38 4 22 30 0 30-36 24-38 6z', fill:'#E7EDE9', stroke:'#14295A', 'stroke-width':2.5}, rock);
  el('text', {class:'label', y:64}, rock).textContent = 'Start';

  blooms = [null];
  pads.forEach((p, i) => {
    if (!i) return;
    const g = el('g', {transform:`translate(${p.x} ${p.y})`}, board);
    drawPad(g, p.r, (i*67) % 360);
    el('text', {class:'padnum', style:`font-size:${19*S}px`}, g).textContent = i;
    const b = el('g', {class:'bloom'}, el('g', {transform:`translate(${p.r*.62} ${-p.r*.62}) scale(${S})`}, g)); // lotus opens when the frog lands
    for (let k = 0; k < 6; k++) el('ellipse', {rx:5, ry:11, cy:-8, transform:`rotate(${k*60})`, fill:LOTUS[(i-1)%5], stroke:'#14295A', 'stroke-width':1.6}, b);
    el('circle', {r:4.5, fill:'#FFE17A', stroke:'#14295A', 'stroke-width':1.6}, b);
    blooms.push(b);
    if (i === 30){
      const f = el('g', {transform:`translate(${-p.r*.8} ${p.r*.15}) scale(${S})`}, g);
      el('path', {d:'M0 0V-66', stroke:'#14295A', 'stroke-width':4, 'stroke-linecap':'round'}, f);
      el('path', {d:'M2-66h34l-8 12 8 12H2z', fill:'#E8452A', stroke:'#14295A', 'stroke-width':2.5, 'stroke-linejoin':'round'}, f);
      el('text', {class:'label', y:p.r+24*S, style:`font-size:${15*S}px`}, g).textContent = 'Day 30';
    }
  });
  frog = el('g', {id:'frog'}, board);
  el('use', {href:'#frogArt', transform:`scale(${1.5*S})`}, frog);
  put(); sync();
}

function ripple(p){
  if (reduce) return;
  const c = el('circle', {cx:p.x, cy:p.y, r:p.r + 4, fill:'none', stroke:'#fff', 'stroke-width':3});
  board.insertBefore(c, board.children[1]);
  c.style.transformOrigin = `${p.x}px ${p.y}px`;
  c.animate([{transform:'scale(.9)', opacity:.9},{transform:'scale(1.7)', opacity:0}], {duration:600, easing:'ease-out'}).finished.then(() => c.remove());
}

const lane = document.querySelector('.lane');
const laneCells = Array.from({length:30}, () => lane.insertBefore(document.createElement('i'), $('lane-n')));
function sync(){
  blooms.forEach((b, i) => b && b.classList.toggle('on', i <= pos));
  laneCells.forEach((c, i) => c.classList.toggle('on', i < pos));
  $('lane-n').textContent = `Pad ${pos}`;
}
buildBoard();
phone.addEventListener('change', buildBoard);

// hop one pad at a time until pos reaches target (target may change mid-run)
function hop(){
  hopping ||= (async () => {
    await null;
    while (pos !== target){
      const a = pads[pos], next = pos + Math.sign(target - pos), b = pads[next];
      const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90;
      if (!reduce) await frog.animate([
        {transform:`translate(${a.x}px,${a.y}px) rotate(${facing}deg) scale(1)`},
        {transform:`translate(${(a.x+b.x)/2}px,${(a.y+b.y)/2 - 16*S}px) rotate(${ang}deg) scale(1.4)`, offset:.5},
        {transform:`translate(${b.x}px,${b.y}px) rotate(${ang}deg) scale(1)`}
      ], {duration: Math.abs(target - pos) > 3 ? 110 : 240, easing:'ease-in-out'}).finished;
      pos = next; facing = ang; put(); ripple(b); sync();
    }
    hopping = null;
  })();
  return hopping;
}

// the contest is on: the frog hops out to today's pad, and the panel shows how the day is going
if (today) { target = today; setTimeout(hop, 500); }
fetch('/api/leaderboard').then(r => r.json()).then(b => {
  if (!b.today) return;
  $('live').textContent = [`Day ${b.today} of 30`, b.frogs && `${b.frogs} frogs in the pond`, b.pulse && `${b.pulse} solved today`].filter(Boolean).join(' · ');
  $('live').hidden = false;
}).catch(() => {});

// form progress moves the frog; pad 30 is saved for a successful registration
const form = $('form');
const required = ['name','email','phone','roll','year','branch','lang','level'];
function progress(){
  const n = required.filter(k => { const f = form.elements[k]; return f instanceof RadioNodeList ? f.value : f.value.trim() && f.checkValidity(); }).length;
  target = Math.round(n / required.length * 29);
  hop();
}
form.addEventListener('input', progress);
form.addEventListener('change', progress);

form.addEventListener('submit', async e => {
  e.preventDefault();
  $('err').textContent = '';
  if (!form.checkValidity()){
    const bad = form.querySelector(':invalid');
    $('err').textContent =
      bad.name === 'phone' ? 'Enter your 10-digit WhatsApp number.' :
      bad.name === 'email' ? 'Enter a valid email address.' :
      bad.name === 'lang'  ? 'Choose the language you’ll solve in.' :
      bad.name === 'level' ? 'Choose where you are with DSA.' :
      'Fill in every field to register.';
    bad.focus(); return;
  }
  const data = Object.fromEntries(new FormData(form));
  data.name = data.name.trim(); data.email = data.email.trim().toLowerCase();
  $('go').disabled = true; $('go').textContent = 'Registering…';
  try {
    let res;
    if (SCRIPT_URL){
      res = await (await fetch(SCRIPT_URL, {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(data)})).json();
      if (!res.ok) throw new Error(res.error || 'rejected');
    } else {
      res = {ok:true, id: 1 + Math.floor(Math.random()*150)}; // demo mode
    }
    target = 30; await hop();
    await showPass(data, res);
  } catch (err){
    console.error(err);
    $('err').textContent = 'Registration didn’t go through. Check your connection and press Register again.';
    $('go').disabled = false; $('go').textContent = 'Register for LEAP v5';
  }
});

async function showPass(d, res){
  const id = 'LEAP-' + String(res.id).padStart(3, '0');
  $('done-h').textContent = `You're registered, ${d.name.split(/\s+/)[0]}`;
  if (res.duplicate) $('done-p').textContent = 'You had already registered with this email, so here is your pass again.';
  else if (d.lang === 'Not sure yet') $('done-p').textContent = "Here's your LEAP v5 pass. Not sure which language? Start with Python. It's the easiest to learn, and we'll help you in the group.";
  const url = await drawPass(d, id);
  $('pass').src = url; $('dl').href = url; $('dl').download = 'LEAPv5-' + id.slice(5) + '.png';
  const msg = `I just registered for LEAP v5, a 30-day DSA challenge by Code for Community. Take a Leap! I'm ${id}. Register here: ${location.href.split('#')[0]}`;
  $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(msg);
  // phones: share the actual image through the system share sheet (Instagram, WhatsApp status…)
  const file = new File([await (await fetch(url)).blob()], id + '.png', {type:'image/png'});
  if (navigator.canShare?.({files:[file]})){
    $('wa').textContent = 'Share pass';
    $('wa').onclick = e => { e.preventDefault(); navigator.share({files:[file], text:msg}).catch(() => {}); };
  }
  $('panel').classList.add('ok');
  $('panel').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: phone.matches ? 'start' : 'nearest'});
}

// ---- shareable pass, 1080x1350 (Instagram portrait) ----
const LEVEL = {New:'Never coded', Beginner:'New to DSA', Intermediate:'Solved a few', Advanced:'Solves regularly'};
function loadImg(src){ const i = new Image(); i.src = src; return i.decode().then(() => i, () => null); }
async function drawPass(d, id){
  await Promise.all(["100px 'Bagel Fat One'", "700 40px 'Familjen Grotesk'", "600 40px 'Familjen Grotesk'", "500 40px 'Familjen Grotesk'"].map(f => document.fonts.load(f)));
  const frogSvg = `<svg xmlns="${NS}" viewBox="-40 -40 80 80" width="320" height="320">${$('frogArt').outerHTML.replace('id="frogArt"', '')}</svg>`;
  const [frogImg, logo, college] = await Promise.all([loadImg('data:image/svg+xml,' + encodeURIComponent(frogSvg)), loadImg('logo.png'), loadImg('cgitr.webp')]);

  const W = 1080, H = 1350, c = Object.assign(document.createElement('canvas'), {width:W, height:H}), x = c.getContext('2d');
  const font = (w, s, bagel) => x.font = `${w} ${s}px ${bagel ? "'Bagel Fat One'" : "'Familjen Grotesk'"}`;
  const box = (X, Y, w, h, r, fill, stroke, lw) => { x.beginPath(); x.roundRect(X, Y, w, h, r); x.fillStyle = fill; x.fill(); if (stroke){ x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(); } };
  const pad = (cx, cy, r, rot) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, 0.32, Math.PI*2 - 0.32); x.closePath(); x.fillStyle = '#3F9A4A'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#2E7A38'; x.stroke(); x.restore(); };
  const lotus = (cx, cy, s, col) => { x.save(); x.translate(cx, cy); x.lineWidth = 3; x.strokeStyle = '#14295A';
    for (let k = 0; k < 6; k++){ x.save(); x.rotate(k*Math.PI/3); x.beginPath(); x.ellipse(0, -s*.75, s*.45, s, 0, 0, Math.PI*2); x.fillStyle = col; x.fill(); x.stroke(); x.restore(); }
    x.beginPath(); x.arc(0, 0, s*.42, 0, Math.PI*2); x.fillStyle = '#FFE17A'; x.fill(); x.stroke(); x.restore(); };

  x.fillStyle = '#BFE5DB'; x.fillRect(0, 0, W, H);
  font(400, 250, 1); x.fillStyle = '#F5B51E'; x.fillText('LEAP', 82, 318); x.fillStyle = '#14295A'; x.fillText('LEAP', 70, 306);
  const vx = 70 + x.measureText('LEAP').width + 18; font(400, 120, 1); x.fillStyle = '#F5B51E'; x.fillText('v5', vx + 8, 196); x.fillStyle = '#14295A'; x.fillText('v5', vx, 188);
  font(500, 42); x.fillText('Take a Leap. 30 days of DSA with Code for Community', 76, 382);
  [[150,520,58],[330,560,52],[505,515,56],[680,555,54],[880,510,78]].forEach(([px, py, r], i) => { pad(px, py, r, i*1.3 + .4); if (i < 4) lotus(px + r*.55, py - r*.55, 18, LOTUS[i]); });
  if (frogImg) x.drawImage(frogImg, 760, 380, 240, 240);
  box(74, 690, W - 148, 520, 40, '#14295A');
  box(60, 676, W - 148, 520, 40, '#FFFFFF', '#14295A', 6);
  x.fillStyle = '#4A5B82'; font(600, 34); x.fillText('Participant', 120, 760);
  x.fillStyle = '#14295A'; let s = 86; font(700, s); while (x.measureText(d.name).width > 840 && s > 44) font(700, --s); x.fillText(d.name, 118, 850);
  font(400, 68, 1); x.fillStyle = '#3F9A4A'; x.fillText(id, 118, 940);
  x.strokeStyle = '#C7DCD4'; x.lineWidth = 4; x.setLineDash([16, 14]); x.beginPath(); x.moveTo(120, 985); x.lineTo(W - 148, 985); x.stroke(); x.setLineDash([]);
  [['Language', d.lang, 120], ['Level', LEVEL[d.level] || d.level, 400], ['Year', d.year, 790]].forEach(([k, v, X]) => {
    x.fillStyle = '#4A5B82'; font(600, 30); x.fillText(k, X, 1050);
    x.fillStyle = '#14295A'; font(700, 44); x.fillText(v, X, 1108);
  });
  x.fillStyle = '#4A5B82'; font(500, 32); x.fillText('Day 1: ' + START.toLocaleDateString('en-IN', {day:'numeric', month:'long', year:'numeric'}), 120, 1162);
  if (logo) x.drawImage(logo, 76, 1238, 248, 248 * logo.height / logo.width);
  if (college){ // round college badge beside the club logo
    x.fillStyle = 'rgba(20,41,90,.25)'; x.fillRect(352, 1240, 3, 88);
    x.save(); x.beginPath(); x.arc(442, 1284, 56, 0, Math.PI*2); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.clip(); x.drawImage(college, 386, 1228, 112, 112); x.restore();
    x.beginPath(); x.arc(442, 1284, 56, 0, Math.PI*2); x.lineWidth = 5; x.strokeStyle = '#14295A'; x.stroke();
  }
  x.fillStyle = '#14295A'; font(600, 32); x.textAlign = 'right'; x.fillText('See you on pad 1', W - 76, 1290);
  return c.toDataURL('image/png');
}
