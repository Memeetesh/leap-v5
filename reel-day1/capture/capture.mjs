// Screenshots of the real LEAP site for the Day 1 reel, from `wrangler dev` on capture/state (see setup.sh)
// with capture/mock-judge.mjs standing in for the judge. Phone viewport 390x844 at 3x -> 1170x2532 images.
import { createHmac } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const puppeteer = require(process.env.PUPPETEER || '/home/falseprophet/.npm/_npx/702923228c2ce1e6/node_modules/puppeteer-core');

const BASE = 'http://127.0.0.1:8788';
const OUT = fileURLToPath(new URL('../assets/shots/', import.meta.url));
const secret = readFileSync(new URL('../../.dev.vars', import.meta.url), 'utf8').match(/^SESSION_SECRET=(.*)$/m)[1].trim();
const v = `101.${Date.now() + 864e5}`, sig = createHmac('sha256', secret).update(v).digest('base64url');
const meta = {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`,
  headless: true, args: ['--no-sandbox', '--hide-scrollbars', '--force-prefers-reduced-motion'],
});
const p = await browser.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(() => {
  try {
    for (const [k, x] of [['leap:welcome', '1'], ['leap:tour', '1'], ['leap:daytour', '1'], ['leap:seen', '1'], ['leap:lang', 'py'],
      ['leap:look', JSON.stringify({ skin: 'classic', hat: 'lotus', eyes: 'specs', extra: 'bowtie' })]]) localStorage.setItem(k, x);
  } catch {}
});
await p.setRequestInterception(true);
p.on('request', (r) => {
  const u = r.url();
  if (u.startsWith(BASE) || u.startsWith('data:') || /fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com/.test(u)) return r.continue();
  return r.abort(); // nothing else leaves the machine
});
await p.setCookie({ name: 's', value: `${v}.${sig}`, url: BASE }, { name: 'in', value: '1', url: BASE });

const shot = async (name, o = {}) => { await sleep(o.wait ?? 500); await p.screenshot({ path: OUT + name + '.png', ...o.opt }); console.log('shot', name); };
const rect = (sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 + scrollY, w: r.width, h: r.height, top: r.y + scrollY }; });
const skipTours = () => p.evaluate(() => document.querySelectorAll('button').forEach((b) => /Skip tour/i.test(b.textContent) && b.click()));
const tab = async (t) => { await p.$eval(`#tabs [data-t=${t}]`, (e) => e.click()); await sleep(600); await p.evaluate(() => scrollTo(0, 0)); };

// 1. the pond, Day 1 surfaced
await p.goto(BASE + '/pond', { waitUntil: 'networkidle0' });
await sleep(1400); await skipTours();
meta.today = await p.evaluate(() => me.today);
meta.pad1 = await rect('#path [data-day="1"]');
meta.cta = await p.$$eval('a,button', (els) => els.filter((e) => e.offsetParent && /solve|today|day 1/i.test(e.innerText)).map((e) => { const r = e.getBoundingClientRect(); return { t: e.innerText.trim().slice(0, 40), x: r.x + r.width / 2, y: r.y + r.height / 2 + scrollY, w: r.width, h: r.height }; }));
await shot('pond-top');
await shot('pond-full', { opt: { fullPage: true } });

// 2. Day 1: Learn tab, Problem tab, hint box
await p.goto(BASE + '/day?n=1', { waitUntil: 'networkidle0' });
await sleep(1400); await skipTours();
meta.tabs = await p.$$eval('#tabs [data-t]', (els) => els.map((e) => { const r = e.getBoundingClientRect(); return { t: e.dataset.t, x: r.x + r.width / 2, y: r.y + r.height / 2 + scrollY, w: r.width, h: r.height }; }));
await tab('learn');
await shot('learn');
await tab('problem');
await shot('problem', { wait: 700 });
meta.hints = await rect('#hints');
await p.evaluate(() => document.getElementById('hints').scrollIntoView({ block: 'center' }));
meta.hintsScroll = await p.evaluate(() => scrollY);
await shot('problem-hints');

// 3. Code tab: the starter as it loads, then scrolled to Submit
await tab('code');
meta.codeLines = await p.$$eval('.CodeMirror-line', (els) => els.map((l) => { const r = l.getBoundingClientRect(); return { y: r.y + scrollY, h: r.height }; }));
meta.editor = await rect('.CodeMirror');
await shot('code-starter');
const sol = readFileSync(new URL('../../problems/day01/sol.py', import.meta.url), 'utf8');
await p.evaluate((code) => { cm.setValue(code); cm.setCursor(cm.lineCount(), 0); }, sol);
await p.evaluate(() => scrollTo(0, 0));
meta.fullLines = await p.$$eval('.CodeMirror-line', (els) => els.map((l) => { const r = l.getBoundingClientRect(); return { y: r.y + scrollY, h: r.height }; }));
await shot('code-full');
await p.evaluate(() => document.getElementById('submit').scrollIntoView({ block: 'center' }));
meta.lowScroll = await p.evaluate(() => scrollY);
meta.submit = await rect('#submit');
meta.codeLow = await p.$$eval('.CodeMirror', (els) => els.map((e) => { const r = e.getBoundingClientRect(); return { y: r.y + scrollY, h: r.height }; }));
await shot('code-low');

// 4. Submit: verdict + celebration
await p.evaluate(() => document.getElementById('submit').click());
await p.waitForSelector('#party[open]', { timeout: 30000 });
await sleep(1500);
await shot('party');
meta.party = await p.$eval('#party', (e) => { const r = e.getBoundingClientRect(); return { top: r.y, h: r.height }; });
await p.evaluate(() => document.getElementById('party').close());
await sleep(500);
await p.evaluate(() => document.getElementById('result').scrollIntoView({ block: 'center' }));
meta.verdictScroll = await p.evaluate(() => scrollY);
meta.result = await rect('#result');
await shot('verdict');

// 5. back on the pond: streak 1, pad 1 bloomed
await p.goto(BASE + '/pond', { waitUntil: 'networkidle0' });
await sleep(1400); await skipTours();
meta.chips = await p.$$eval('.chip,.pill', (els) => els.filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return { t: e.innerText.trim().slice(0, 30), x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; }));
await shot('pond-after');

writeFileSync(OUT + 'meta.json', JSON.stringify(meta, null, 1));
await browser.close();
