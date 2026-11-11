// Original soundtrack + SFX for the LEAP v5 reels, synthesized from scratch (no samples).
// usage: node synth.mjs <1|2> <full|sfx> <out.wav>
//   full = desi groove (dhol, chimta, tumbi, tabla, tanpura) + sound effects
//   sfx  = sound effects + ambience only, for laying a trending track over in Instagram
import { writeFileSync } from 'node:fs';
const [reel, mode, outPath] = process.argv.slice(2);
const music = mode === 'full';
const SR = 44100, DUR = { 1: 16, 2: 18, 3: 20, 4: 32 }[reel], N = Math.ceil(DUR * SR);
const L = new Float32Array(N), R = new Float32Array(N);
const TAU = Math.PI * 2;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const noise = () => rnd() * 2 - 1;

function add(buf, t0, gain = 1, pan = 0){
  const s0 = Math.round(t0 * SR), gl = gain * Math.min(1, 1 - pan), gr = gain * Math.min(1, 1 + pan);
  for (let i = 0; i < buf.length; i++){ const j = s0 + i; if (j < 0 || j >= N) continue; L[j] += buf[i] * gl; R[j] += buf[i] * gr; }
}
const make = (d, fn) => { const n = Math.round(d * SR), b = new Float32Array(n); fn(b, n); return b; };
const lp = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / SR); let y = 0; for (let i = 0; i < b.length; i++){ y += a * (b[i] - y); b[i] = y; } return b; };
const hp = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / SR); let y = 0; for (let i = 0; i < b.length; i++){ y += a * (b[i] - y); b[i] = b[i] - y; } return b; };
const fade = (b, inS, outS) => { const ni = inS * SR, no = outS * SR; for (let i = 0; i < b.length; i++){ let g = 1; if (i < ni) g = i / ni; if (i > b.length - no) g = Math.min(g, (b.length - i) / no); b[i] *= g; } return b; };

// ---------- instruments ----------
const dhum = (d = .6, f0 = 55, f1 = 95) => make(d, (b, n) => { let ph = 0; for (let i = 0; i < n; i++){ const t = i / SR; const f = f0 + f1 * Math.exp(-t * 28); ph += TAU * f / SR; b[i] = Math.sin(ph) * Math.exp(-t * 6.5) + .25 * Math.sin(2 * ph) * Math.exp(-t * 14) + noise() * .5 * Math.exp(-t * 600); } });
const tak = () => { const nz = hp(make(.15, (b, n) => { for (let i = 0; i < n; i++) b[i] = noise() * Math.exp(-i / SR * 55); }), 1800);
  return make(.15, (b, n) => { for (let i = 0; i < n; i++){ const t = i / SR; b[i] = .55 * Math.sin(TAU * 420 * t) * Math.exp(-t * 40) + .6 * nz[i]; } }); };
const chimta = () => { const nz = hp(make(.09, (b, n) => { for (let i = 0; i < n; i++) b[i] = noise() * Math.exp(-i / SR * 60); }), 6000);
  return make(.09, (b, n) => { for (let i = 0; i < n; i++){ const t = i / SR; b[i] = .5 * nz[i] + .18 * (Math.sin(TAU * 5200 * t) + Math.sin(TAU * 7130 * t)) * Math.exp(-t * 35); } }); };
const na = (f = 520) => make(.45, (b, n) => { for (let i = 0; i < n; i++){ const t = i / SR; b[i] = (Math.sin(TAU * f * t) + .5 * Math.sin(TAU * f * 2.01 * t) + .25 * Math.sin(TAU * f * 3.03 * t)) * Math.exp(-t * 10) * .6 + noise() * .3 * Math.exp(-t * 400); } });
const tumbi = (f, d = .32) => { const p = Math.round(SR / f), n = Math.round(d * SR), y = new Float32Array(n);
  for (let i = 0; i < p; i++) y[i] = noise();
  for (let i = p + 1; i < n; i++) y[i] = .5 * (y[i - p] + y[i - p - 1]) * .996;
  return fade(hp(y, 300), .002, .04); };
const crash = (d = 1.8) => hp(make(d, (b, n) => { for (let i = 0; i < n; i++) b[i] = noise() * Math.exp(-i / SR * 2.2) * .55; }), 3000);
const sub = (f = 42, d = 1.4) => make(d, (b, n) => { for (let i = 0; i < n; i++){ const t = i / SR; b[i] = Math.sin(TAU * f * t) * Math.exp(-t * 2.4); } });
const boom = (t0, g = 1) => { add(dhum(1.2, 40, 120), t0, g); add(sub(), t0, g * .9); add(crash(2.2), t0, g * .55); add(lp(make(.5, (b, n) => { for (let i = 0; i < n; i++) b[i] = noise() * Math.exp(-i / SR * 7); }), 300), t0, g * .7); };
const whoosh = (d = .6, up = true) => { const b = make(d, (b, n) => { for (let i = 0; i < n; i++) b[i] = noise(); });
  let y = 0; for (let i = 0; i < b.length; i++){ const x = i / b.length, fc = up ? 300 + 5000 * x * x : 5300 - 5000 * x; const a = 1 - Math.exp(-TAU * fc / SR); y += a * (b[i] - y); b[i] = y * Math.pow(Math.sin(Math.PI * x), 2); } return b; };
const riser = d => make(d, (b, n) => { let ph = 0, y = 0; for (let i = 0; i < n; i++){ const x = i / n, f = 120 * Math.pow(12, x); ph += TAU * f / SR; const a = 1 - Math.exp(-TAU * (400 + 6000 * x) / SR); y += a * (noise() - y); b[i] = (.45 * Math.sin(ph) + .25 * Math.sin(ph * 1.5) + .6 * y) * x * x; } });
const plop = (f0 = 300, d = .2) => make(d, (b, n) => { let ph = 0; for (let i = 0; i < n; i++){ const t = i / SR, f = f0 * (1 + 2.2 * (1 - Math.exp(-t * 35))); ph += TAU * f / SR; b[i] = Math.sin(ph) * Math.exp(-t * 22); } });
const tick = f => make(.04, (b, n) => { for (let i = 0; i < n; i++){ const t = i / SR; b[i] = Math.sin(TAU * f * t) * Math.exp(-t * 120); } });
const sparkle = f => make(.5, (b, n) => { for (let i = 0; i < n; i++){ const t = i / SR; b[i] = (Math.sin(TAU * f * t) + .4 * Math.sin(TAU * f * 2.7 * t)) * Math.exp(-t * 11) * .5; } });
const heart = t0 => { add(sub(50, .3), t0, .9); add(dhum(.3, 45, 40), t0, .5); add(sub(50, .25), t0 + .19, .55); };
const crickets = (t0, d, g) => { const b = make(d, (b, n) => { for (let i = 0; i < n; i++){ const t = i / SR, c = t % .95, on = (c < .06 || (c > .1 && c < .16) || (c > .2 && c < .26)) ? 1 : 0; b[i] = on * Math.sin(TAU * 4300 * t) * (.5 + .5 * Math.sin(TAU * 45 * t)); } });
  add(fade(lp(b, 7000), 1, .8), t0, g, -.4); add(fade(lp(b.slice(Math.round(.43 * SR)), 7000), 1, .8), t0 + .1, g * .7, .45); };
const water = (t0, d, g) => { let y = 0, z = 0; const b = make(d, (b, n) => { for (let i = 0; i < n; i++){ y = .996 * y + .03 * noise(); z += .002 * (y - z); b[i] = y * (.7 + .3 * Math.sin(TAU * .23 * i / SR)); } }); add(fade(lp(b, 900), 1, 1), t0, g); };
const tanpura = (t0, d, g) => { // Pa, Sa', Sa', Sa  cycle with long rich decays
  const notes = [103.83, 277.18, 277.18, 138.59];
  for (let k = 0, t = 0; t < d; k++, t += .9){
    const f = notes[k % 4];
    const b = make(Math.min(3.6, d - t + .1), (b, n) => { for (let i = 0; i < n; i++){ const s = i / SR; let v = 0; for (let h = 1; h <= 14; h++) v += Math.sin(TAU * f * h * s) / h * (.6 + .4 * Math.sin(s * (1.5 + h * .37) + h)); b[i] = v * Math.exp(-s * 1.1) * Math.min(1, s * 60); } });
    add(lp(b, 2600), t0 + t, g * .16, (k % 2 ? .2 : -.2));
  }
};
// bhangra-style chaal at 120 bpm: dhol bass on the 3-3-2, treble taps, chimta on off-beats, tumbi riff in 16ths
const RIFF = [659.26,0,659.26,783.99, 880,0,783.99,659.26, 0,659.26,659.26,783.99, 987.77,880,783.99,0,
              659.26,0,659.26,783.99, 880,0,783.99,659.26, 1174.66,0,987.77,880, 783.99,0,659.26,0];
const DH = dhum(), TK = tak(), CH = chimta();
function groove(t0, t1, g = 1){
  for (let k = 0, t = t0; t < t1 - .01; k++, t += .25){
    const s = k % 8;
    if (s === 0 || s === 3 || s === 6) add(DH, t, .95 * g);
    if (s === 2 || s === 4 || s === 5 || s === 7) add(TK, t, .5 * g, .1);
    if (s === 1) add(TK, t, .18 * g, .1);
    if (k % 2) add(CH, t, .28 * g, -.3);
  }
  for (let k = 0, t = t0; t < t1 - .01; k++, t += .125){ const f = RIFF[k % 32]; if (f) add(tumbi(f), t, .3 * g, .25); }
}
const masterFade = (from) => { for (let i = Math.round(from * SR); i < N; i++){ const g = Math.max(0, 1 - (i / SR - from) / (DUR - from)); L[i] *= g; R[i] *= g; } };

// ---------- timelines ----------
if (reel === '1'){
  water(0, 16, .55); crickets(0, 12.6, .05);
  if (music) tanpura(0, 12, 1);
  add(whoosh(.9), .35, .3);
  add(plop(240, .25), 3.5, .9); add(sub(48, .6), 3.5, .35);
  for (let i = 0; i < 14; i++) add(plop(700 + rnd() * 900, .1), 3.7 + rnd() * 3.1, .1 + rnd() * .1, rnd() - .5);
  add(whoosh(3.0), 4.0, .22);
  add(whoosh(.35, false), 7.0, .22, -.6); add(whoosh(.35, false), 7.6, .22, .6);
  add(tick(2300), 8.42, .45); add(tick(1500), 8.56, .35);
  add(whoosh(.7), 8.85, .28); add(whoosh(.7), 9.95, .28);
  add(riser(1.5), 10.5, .32);
  if (music){ let t = 10.5, gap = .25, g = .25; while (t < 11.97){ add(na(Math.round((t * 8) % 2) ? 520 : 390), t, g, (rnd() - .5) * .4); t += gap; gap = Math.max(.055, gap * .86); g = Math.min(.75, g * 1.07); } }
  boom(12.0);
  if (music) groove(12.0, 16.0, 1);
  for (let i = 0; i < 30; i++) add(tick(1200 + i * 35), 12.3 + i * .035, .16);
  add(dhum(.8, 50, 110), 13.5, .8); add(sparkle(2400), 13.5, .5);
  add(whoosh(.6), 14.15, .22);
  masterFade(15.3);
} else if (reel === '4'){
  // "Never coded before?" arcade reel: 8-bit chiptune (square arps, triangle bass, noise hats) + game SFX
  const SQ = (f0, d, { duty = .5, f1 = f0, vol = 1, dec = 6 } = {}) => make(d, (b, n) => { let ph = 0; for (let i = 0; i < n; i++){ const t = i / SR, x = i / n, f = f0 + (f1 - f0) * x; ph += f / SR; b[i] = ((ph % 1) < duty ? 1 : -1) * vol * Math.exp(-t * dec) * Math.min(1, (n - i) / (SR * .004)); } });
  const TRI = (f, d, dec = 3) => make(d, (b, n) => { let ph = 0; for (let i = 0; i < n; i++){ ph += f / SR; const p = ph % 1; b[i] = (p < .5 ? 4 * p - 1 : 3 - 4 * p) * Math.exp(-i / SR * dec) * Math.min(1, (n - i) / (SR * .004)); } });
  const NZ = (d, fc = 7000, dec = 40) => hp(make(d, (b, n) => { let v = 0; for (let i = 0; i < n; i++){ if (i % 6 === 0) v = noise(); b[i] = v * Math.exp(-i / SR * dec); } }), fc);
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const coin = t => { add(SQ(hz(83), .07, { vol: .5, dec: 0 }), t, .5); add(SQ(hz(88), .3, { vol: .5, dec: 7 }), t + .07, .5); };
  const blip = (t, m = 76) => add(SQ(hz(m), .05, { duty: .25, vol: .5, dec: 20 }), t, .4);
  const boing = (t, big) => add(SQ(big ? 180 : 260, big ? .6 : .28, { duty: .25, f1: big ? 1300 : 900, vol: .5, dec: big ? 2 : 6 }), t, .45);
  const wipeS = t => add(lp(NZ(.4, 300, 6), 3000), t, .35);
  const ticks = (t, n) => { for (let i = 0; i < n; i++) add(NZ(.02, 5000, 120), t + i * .035, .18); };
  const stamp = (t, m) => { add(SQ(hz(m), .09, { duty: .5, vol: .5, dec: 14 }), t, .45); add(TRI(hz(m - 24), .15, 12), t, .5); };
  const fanfare = (t, root) => [0, 4, 7, 12, 16, 19, 24].forEach((k, i) => add(SQ(hz(root + k), i === 6 ? .5 : .08, { duty: .5, vol: .45, dec: i === 6 ? 3 : 10 }), t + i * .06, .5));
  // ---- music: 150 bpm, C - Am - F - G, one chord per bar ----
  const BEAT = .4, CH = [[48, [60, 64, 67, 72]], [45, [57, 60, 64, 69]], [41, [53, 57, 60, 65]], [43, [55, 59, 62, 67]]];
  const song = (t0, t1, g = 1) => {
    for (let k = 0, t = t0; t < t1 - .01; k++, t += BEAT / 4){
      const [bass, notes] = CH[Math.floor(k / 16) % 4], s16 = k % 16;
      add(SQ(hz(notes[[0, 1, 2, 3, 2, 1][k % 6]] + 12), .09, { duty: .125, vol: .35, dec: 12 }), t, .5 * g, .2);
      if (s16 % 4 === 0) add(TRI(hz(bass), .32, 4), t, .9 * g);
      if (s16 % 4 === 2) add(TRI(hz(bass + 12), .14, 8), t, .5 * g);
      if (s16 % 2 === 1) add(NZ(.04, 7000, 60), t, .22 * g, -.2);
      if (s16 % 8 === 4) add(lp(NZ(.12, 800, 25), 4000), t, .45 * g);
      if (s16 % 8 === 0) add(TRI(110, .08, 30), t, .7 * g);
    }
  };
  if (music){
    for (let k = 0; k < 33; k++) add(SQ(hz([72, 76, 79, 84][k % 4]), .09, { duty: .25, vol: .3, dec: 10 }), .05 + k * .1, .45);   // title jingle
    add(TRI(hz(48), 3.4, .6), 0, .6);
    song(4.5, 12, .9); song(12, 19.2, .7); song(19.2, 24, .8); song(24, 28.5, 1); song(28.5, 32, 1);
  }
  // ---- SFX ----
  coin(3.4); boing(3.42, false);
  [4.5, 12, 19.2, 24, 28.5].forEach(t => wipeS(t - .46));
  [5.8, 6.6, 7.4].forEach(t => blip(t));
  coin(8.2); [8.35, 8.6, 8.85].forEach(t => blip(t, 88));
  stamp(9.2, 79); ticks(9.7, 24);
  [[12.5, 20], [14.1, 9], [15.7, 11], [17.3, 16]].forEach(([t, n], i) => { ticks(t, n); stamp(t + n * .05 + .15, 72 + i * 3); });
  stamp(19.45, 76);
  [[19.9, 21], [20.95, 20], [22.0, 22]].forEach(([t, n], i) => { stamp(t, 79 + i * 2); ticks(t + .2, Math.round(n * .7)); });
  [24.4, 24.85, 25.3].forEach(t => boing(t, false)); boing(25.8, true);
  fanfare(26.6, 72); ticks(26.75, 15);
  stamp(28.75, 79); ticks(28.95, 7); coin(29.2);
  [29.8, 30.5, 31.2].forEach(t => blip(t, 81));
  masterFade(31.0);
} else if (reel === '3'){
  // "Monday se pakka" (20 s): marker strikes, cards flying off, the count ticking up, a heartbeat pause, then the dhol drop on Sunday
  water(0, 20, .25);
  const scribble = d => { const b = make(d, (b, n) => { for (let i = 0; i < n; i++){ const t = i / SR; b[i] = noise() * (.6 + .4 * Math.sin(TAU * 38 * t)); } }); return fade(lp(hp(b, 900), 4200), .01, .05); };
  if (music) tanpura(0, 7.9, .7);
  [[1.3, .35], [3.45, .3], [5.35, .26]].forEach(([t, d]) => { add(scribble(d), t, .55, -.15); add(scribble(d), t + d + .08, .55, .15); });
  [2.15, 4.2, 6.0, 6.95].forEach((t, i) => { add(plop(500 + i * 120, .16), t, .55); add(tick(2200 + i * 200), t, .3); });
  [[2.55, -.6], [4.55, .6], [6.3, -.6]].forEach(([t, p]) => add(whoosh(.65, false), t, .4, p));
  for (let i = 0; i < 12; i++) add(TK, 6.75 + i * .085, .16, i % 2 ? .3 : -.3);   // panic jitter
  [8.0, 8.55, 9.05, 9.45].forEach(heart);
  add(riser(1.8), 8.0, .36);
  boom(9.8, 1.1);
  add(plop(260, .25), 10.65, .8); add(sub(48, .5), 10.65, .35);                    // frog lands
  if (music) groove(9.8, 20, 1);
  [11.3, 11.55, 11.8].forEach((t, i) => add(TK, t, .4, (i - 1) * .3));
  add(whoosh(.8), 13.5, .32);
  add(dhum(.8, 50, 110), 14.2, .7); add(sparkle(2400), 14.2, .45);
  [14.4, 14.6, 14.8].forEach((t, i) => add(plop(400 + i * 90, .14), t, .25));
  [15.55, 15.83, 16.11].forEach((t, i) => add(plop(700 + i * 160, .12), t, .3));
  add(sparkle(2800), 16.6, .35);
  masterFade(18.6);
} else {
  water(0, 18, .3);
  [.5, 1.0].forEach(t => { add(dhum(.7, 50, 110), t, .9); add(TK, t, .5); });
  add(dhum(.9, 45, 120), 1.5, 1); add(crash(1.2), 1.5, .4);
  add(whoosh(.5), 1.55, .3);
  if (music) groove(2.0, 11.25, 1);
  // landings: pitch climbs with the day number
  const lands = []; for (let k = 1; k <= 28; k++) lands.push(k <= 8 ? 2.0 + (k - 1) * .5 + .4 : 6.0 + (k - 9) * .25 + .22);
  lands.forEach((t, k) => add(plop(280 + k * 16, .16), t, .5, Math.sin(k) * .4));
  add(riser(2.2), 11.3, .5);
  [11.6, 12.1, 12.55, 12.95, 13.25].forEach(heart);
  boom(13.65, 1.05);
  if (music) groove(13.65, 18, 1);
  add(dhum(.8, 48, 120), 13.95, .8);
  add(whoosh(.6), 14.35, .28); add(whoosh(.6), 14.85, .28);
  for (let i = 0; i < 12; i++) add(sparkle(2000 + rnd() * 1800), 13.75 + rnd() * 1.6, .1 + rnd() * .08, rnd() - .5);
  add(sparkle(2600), 15.4, .3);
  masterFade(17.0);
}

// ---------- master: gentle saturation, normalize, write 16-bit WAV ----------
let peak = 0; for (let i = 0; i < N; i++){ L[i] = Math.tanh(L[i] * 1.1); R[i] = Math.tanh(R[i] * 1.1); peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
const k = .9 / (peak || 1), buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++){ buf.writeInt16LE(Math.round(L[i] * k * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * k * 32767), 46 + i * 4); }
writeFileSync(outPath, buf);
console.log(`reel ${reel} ${mode}: ${DUR}s, peak ${peak.toFixed(2)} → ${outPath}`);
