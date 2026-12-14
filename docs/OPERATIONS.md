# Operations runbook

- **Live site:** https://leapv5.online (Cloudflare Worker `leap-c4c`; domain bought at GoDaddy, DNS on Cloudflare).
  The old https://leap-c4c.cringycollege.workers.dev link and www.leapv5.online forward to it (one line at the top of each page,
  because static pages are served without running the Worker). API calls still work on every address.
- **Registrations:** D1 database `leap-db` (source of truth), mirrored to the Google Sheet via Apps Script (`sheet/`)
- **Judges:** Judge0 + gateway VMs on AWS EC2 (Sydney, ap-southeast-2): `leap-judge` https://54-253-85-194.sslip.io (zone a) runs
  the contest. Judge 2 was deleted on 2026-11-13 to save credit; the AMI `leap-judge-20261112-1401` (`ami-040c1ef97214068a5`) rebuilds one.
  To add a judge: launch a c7i-flex.large from that AMI (same security group), give it an Elastic IP, add its instance id to
  `JUDGES` in `judge/sync.sh` and run it, then add its `https://<ip-with-dashes>.sslip.io` URL to `JUDGE_URL` (comma-separated) and `npx wrangler deploy`.

```
browser ── Cloudflare Worker (src/worker.js, pages in public/)
              ├─ D1 leap-db: users, submissions
              ├─ KV PROBLEMS: statements + samples ("p:<day>"), cached leaderboard ("board")
              └─ judge VM(s) in JUDGE_URL: Caddy (HTTPS) ─ /gw/* gateway (judge/gateway.py, hidden tests) ─ Judge0
                 with several judges, each submission goes to a random one; if it's down or fails, the Worker retries on another
```

Day N unlocks at 6:00 AM IST, `START` in `wrangler.jsonc` plus N−1 days. Day 0 is an always-open practice problem.

## Problems
Each `problems/dayNN/` has `meta.json`, `statement.md`, `gen.py`, `sol.py` and `brute.py`, plus the beginner content:
`lesson.md` (Learn tab), `hints.md` (3 hints split by `---`, handed out one at a time), `solution.md` (shown once the next day unlocks)
and `starter.py/.cpp/.java` (starter code that already reads the input). See `problems/build.py` for the format.
`build.py --verify` also submits every code block in `solution.md` (Python, C++, Java) and compiles every starter on the real judge.

**Warm-ups** (the practice rock): `day00` is warm-up 1 and `problems/warmNN/` are warm-ups 2, 3 ... (problem ids 0, -1, -2 ...).
Same format as a day; they are always open and never scored. An optional `"topic"` in `meta.json` shows that topic's video on the Learn tab.

**Warm-up videos:** `public/videos.json` holds the topics, a learning path per registration level, and one hand-picked YouTube
video per topic × language (C++/Java/Python) × English/Hindi, each checked against YouTube's oEmbed. `/learn` shows each person
their path (from their level and language, switchable), and warm-up pages show the video for their topic. No problem solutions:
these are general lessons, so nothing spoils a contest day.

```
python3 problems/build.py                 # cross-check sol vs brute, generate tests → problems/dist/
judge/sync.sh                             # push hidden tests + gateway + guard to every judge VM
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
1. The optional registration mirror stays disabled while registrations are closed. To enable it for a future event, generate a random secret and set the same value in Apps Script's Script Properties and a Wrangler secret named `SHEET_MIRROR_TOKEN`. Set the Worker secret `SHEET_URL` to the intended deployment URL. From `sheet/`, run `npx @google/clasp push` and update the existing deployment to the new version. Check for older web app deployments and retire any that still accept anonymous writes.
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
- **Admin login:** https://leapv5.online/admin (ID `admin`, password = the `ADMIN_PASSWORD` secret). Sessions last 12 hours;
  5 wrong passwords lock that address out for 15 minutes. The admin is user id 0: never on the leaderboard, in exports or in counts.
- **Dashboard:** judge health + one-click test submission, real contest clock, which days are loaded, registrations, activity,
  judge errors and stuck submissions (last 24 h), solves per day, latest activity, CSV exports.
- **Questions:** https://leapv5.online/edit (button on the dashboard) adds or changes the question for any of Days 1–30: text, limits,
  samples, hidden tests (input files or pasted), lesson, hints, solution, starters. The judge runs a reference solution (built days default to
  their `sol.py`) on every sample and test to work out the answers; if it fails or is too slow nothing is saved. Text-only edits skip the judge.
  Edits live in KV `pa:<day>` / `ref:<day>` / `index-admin` and on the judge in `/srv/leap/days-admin/`, so rebuilding from the repo never
  overwrites them. "Undo my changes" goes back to the repo version. Days edited here are NOT written back to `problems/`.
- **View as:** the admin can see the contest as of "Before Day 1" or any Day 1–30 (the strip at the top of every page), and submit
  through the real judge, to check each day before it goes live. "Replay the welcome tours" and "Reset my admin progress" are on the dashboard.
- Export: `curl -H "x-admin-key: $(grep ^ADMIN_KEY= .dev.vars | cut -d= -f2)" "https://leapv5.online/api/admin/export?what=users" > users.csv` (`what=submissions` includes code, for plagiarism checks)
- Judge VMs: no SSH port is open to the internet. Connect through the EC2 Instance Connect Endpoint (works from any network, needs `aws login --profile leap`):
  `ssh -i ~/.ssh/leap-judge.pem -o 'ProxyCommand=aws ec2-instance-connect open-tunnel --instance-id %h --profile leap --region ap-southeast-2' ubuntu@i-045935f7aa8523ceb`
- Judge logs: `journalctl -u leap-gateway -f`; Judge0: `cd ~/judge0-v1.13.1 && sudo docker compose logs -f workers`
- Self-healing: `judge/guard.sh` runs every minute on each judge (restarts a hung gateway/Judge0/Caddy, runs a tiny real job every 5 min,
  and drops Judge0's own copies of finished submissions so the disk can't fill). See what it did: `journalctl -t leap-guard`.
- AWS alarms: each judge reboots itself if its OS hangs and moves to new hardware if AWS hardware fails; both email the team inbox
  (SNS topic `leap-judge-alerts`).
- Capacity: each `c7i-flex.large` judges about 30 submissions/minute. The AWS Free plan allows only 2-vCPU instance types,
  so capacity grows by adding judges, not bigger ones: launch from the AMI `leap-judge-*`, give it an Elastic IP, put that IP in its
  Caddyfile (`~/caddy/Caddyfile`, then `sudo docker restart caddy`), add its instance id to `judge/sync.sh` and its URL to `JUDGE_URL`. Each running judge costs about $2.90/day.
- AWS budget alert: `leap-judge-50` emails the team inbox at $25, $50, $80 and $100 of usage. The credit ($120 in total) covers
  judge 1 until 15 Dec with a few dollars to spare, so don't leave extra instances running.
  On the Free plan the account **pauses when the credit runs out**, which would stop judging: check the credit with
  `aws freetier get-account-plan-state --profile leap --region us-east-1` and upgrade to the Paid plan before it gets close.
- After the contest: terminate every judge instance **and release its Elastic IP** (they cost money while unattached), and delete
  the Instance Connect Endpoint `leap-judges`, the AMI `leap-judge-*` and its snapshot.
