# LEAP v5 contest site

- **Live site:** https://leap-c4c.cringycollege.workers.dev (Cloudflare Worker `leap-c4c`)
- **Registrations:** D1 database `leap-db` (source of truth), mirrored to the Google Sheet via Apps Script (`sheet/`)
- **Judge:** Judge0 + gateway on AWS EC2 `leap-judge` (Sydney, ap-southeast-2), https://54-253-85-194.sslip.io

```
browser ── Cloudflare Worker (src/worker.js, pages in public/)
              ├─ D1 leap-db: users, submissions
              ├─ KV PROBLEMS: statements + samples ("p:<day>"), cached leaderboard ("board")
              └─ judge VM: Caddy (HTTPS) ─ /gw/* gateway (judge/gateway.py, hidden tests) ─ Judge0
```

Day N unlocks at 6:00 AM IST, `START` in `wrangler.jsonc` plus N−1 days. Day 0 is an always-open practice problem.

## Problems
Each `problems/dayNN/` has `meta.json`, `statement.md`, `gen.py`, `sol.py` and `brute.py`, plus the beginner content:
`lesson.md` (Learn tab), `hints.md` (3 hints split by `---`, handed out one at a time), `solution.md` (shown once the next day unlocks)
and `starter.py/.cpp/.java` (starter code that already reads the input). See `problems/build.py` for the format.
`build.py --verify` also submits every code block in `solution.md` and compiles every starter on the real judge.

```
python3 problems/build.py                 # cross-check sol vs brute, generate tests → problems/dist/
judge/sync.sh                             # push hidden tests + gateway to the judge VM
JUDGE_URL=https://54-253-85-194.sslip.io JUDGE_TOKEN=$(grep ^JUDGE_TOKEN= .dev.vars | cut -d= -f2) \
  python3 problems/build.py --verify      # each sol.py must be Accepted on the real judge
npx wrangler kv bulk put problems/dist/kv.json --binding PROBLEMS --remote   # statements to the site
```
Hidden tests never go to Cloudflare or the browser. The sandbox only gets hashes of the expected outputs.

## Game layer
Lotus points per solved day: +100 solve, +20 same day, +20 first try, +30 without hints; +5 per lesson read. Practice Day 0 earns
the First Hop badge only. Levels: Tadpole 0, Froglet 300, Hopper 900, Leaper 1800, Pond Legend 3000 (the frog's outfit changes).
14 badges and the league leaderboard (by registration level) are computed from the `solves` and `events` tables in `src/worker.js`.

## First deploy (in this order)
1. Apps Script (makes HackerRank optional, accepts the site's pass numbers), from `sheet/`:
   `npx @google/clasp push && npx @google/clasp update-deployment AKfycbzBXi9MW46Pt5xpQGa6T-MGnrLAjjCFobR5PaEMyzrmND9kOnpQdGpNnTAq63Y4-sC3`
2. Database: `npx wrangler d1 execute leap-db --remote --file schema.sql`
3. Existing registrations: Sheet → File → Download → CSV, then
   `python3 sheet/import.py <file.csv> > sheet/import.sql && npx wrangler d1 execute leap-db --remote --file sheet/import.sql`
   (do this **before** step 6 so pass numbers don't collide; `sheet/import.sql` has personal data, don't commit it)
4. Secrets (values are in `.dev.vars`, which is git-ignored):
   `for k in JUDGE_TOKEN SESSION_SECRET ADMIN_KEY; do grep ^$k= .dev.vars | cut -d= -f2 | npx wrangler secret put $k; done`
   and choose the admin password yourself: `npx wrangler secret put ADMIN_PASSWORD` (the admin ID is `ADMIN_USER` in `wrangler.jsonc`)
5. Problems: `npx wrangler kv bulk put problems/dist/kv.json --binding PROBLEMS --remote`
6. Site + API: `npx wrangler deploy`

After that, updates are just steps 5 and/or 6.

## Local dev
`npx wrangler dev` → http://localhost:8787 (local D1/KV; `.dev.vars` sets `START` to 1 Nov so Days 1–8 are open, and uses the real judge).
Set up the local DB once: `npx wrangler d1 execute leap-db --local --file schema.sql` and load problems with `--local` instead of `--remote`.

## Admin
- **Admin login:** https://leap-c4c.cringycollege.workers.dev/admin (ID `admin`, password = the `ADMIN_PASSWORD` secret). Sessions last 12 hours;
  5 wrong passwords lock that address out for 15 minutes. The admin is user id 0: never on the leaderboard, in exports or in counts.
- **Dashboard:** judge health + one-click test submission, real contest clock, which days are loaded, registrations, activity,
  judge errors and stuck submissions (last 24 h), solves per day, latest activity, CSV exports.
- **View as:** the admin can see the contest as of "Before Day 1" or any Day 1–30 (the strip at the top of every page), and submit
  through the real judge, to check each day before it goes live. "Replay the welcome tours" and "Reset my admin progress" are on the dashboard.
- Export: `curl -H "x-admin-key: $(grep ^ADMIN_KEY= .dev.vars | cut -d= -f2)" "https://leap-c4c.cringycollege.workers.dev/api/admin/export?what=users" > users.csv` (`what=submissions` includes code, for plagiarism checks)
- Judge VM: `ssh -i ~/.ssh/leap-judge.pem ubuntu@54.253.85.194` (port 22 is open only to the admin IP in security group `leap-judge`; add yours if it changes)
- Judge logs: `journalctl -u leap-gateway -f`; Judge0: `cd ~/judge0-v1.13.1 && sudo docker compose logs -f workers`
- Capacity: about 20 submissions/minute on `c7i-flex.large`. For a busy morning, stop the instance, change its type to `c7i-flex.xlarge` (4 vCPU, roughly double the speed and the cost), start it again, and switch back afterwards. The Elastic IP stays the same.
- AWS budget alert: `leap-judge-50` emails cringycollege@gmail.com at $25 and $50 of usage.
- After the contest: stop or terminate the instance **and release the Elastic IP** (it costs money while it's unattached).
