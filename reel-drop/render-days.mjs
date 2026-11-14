// Render one 6:00 AM drop reel per written day: renders/day-NN.mp4
// usage: node render-days.mjs            (every day that has problems/dayNN/meta.json)
//        node render-days.mjs 1 2 3      (just those days)
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const want = process.argv.slice(2).map(Number);
for (let d = 1; d <= 30; d++) {
  if (want.length && !want.includes(d)) continue;
  const f = new URL(`../problems/day${String(d).padStart(2, '0')}/meta.json`, import.meta.url);
  if (!existsSync(f)) continue;
  const m = JSON.parse(readFileSync(f, 'utf8'));
  const vars = JSON.stringify({ day: d, title: m.title, difficulty: m.difficulty });
  const out = `renders/day-${String(d).padStart(2, '0')}.mp4`;
  console.log(`Day ${d}: ${m.title} (${m.difficulty}) -> ${out}`);
  execFileSync('npx', ['hyperframes', 'render', '--fps', '60', '--quality', 'delivery', '--skill', 'hyperframes', '--quiet', '--variables', vars, '-o', out], { stdio: 'inherit' });
}
