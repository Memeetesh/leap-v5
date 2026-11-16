# LEAP v5

**A 30-day DSA challenge with its own online judge, built for Code for Community.**
One original problem unlocks every morning at 6:00 AM IST from 15 November to 14 December 2026. Each solve moves your frog one lily pad further across the pond.

**Live:** [leapv5.online](https://leapv5.online). Registrations are closed, but anyone can watch the contest.

![LEAP v5 landing page](public/og.jpg)

## Why we built it

Earlier editions of LEAP ran on HackerRank. v5 runs on its own platform, so every problem can come with a lesson, hints and starter code, and progress can work like a game. It runs on Cloudflare's free plan and AWS free-tier credit.

## Features

**For participants**
- Google sign-in, with a pass number for each registration (LEAP-001, LEAP-002 …)
- An in-browser editor (CodeMirror) for C++, C, Java, Python and JavaScript. **Run** tests your code on your own input; **Submit** judges it against the hidden tests.
- Every day has a short lesson, three hints that open one at a time, and starter code that already reads the input. The solution is published after the next day unlocks.
- The game layer: lotus points, five levels where the frog's outfit changes, 14 badges, streaks, unlockable frog skins, and a league leaderboard for each experience level.
- Warm-up problems and a "learn" page of hand-picked YouTube lessons for each topic, in C++, Java or Python and English or Hindi.
- A read-only watch mode, so anyone can follow the pond and the leaderboard without an account.
- The site is built phone-first, because most participants use phones.

**For organisers**
- An admin dashboard showing judge health (with a one-click test submission), errors and stuck submissions, solves per day, and who hasn't solved yet. You can search that list by phone number. Data exports as CSV.
- A question editor. When you change a problem, the real judge reruns the reference solution to recompute the expected outputs. If the reference fails or is too slow, the change isn't saved.
- **View as:** see the contest as it was on any day, and submit through the real judge before that day goes live.

**The judge**
- [Judge0 CE](https://github.com/judge0/judge0) runs on AWS EC2. A small Python gateway in front of it compiles each submission once and runs all the tests as one Judge0 job.
- Hidden tests never reach Cloudflare or the browser. The sandbox only gets hashes of the expected outputs, and the test files are hidden while your code compiles. Every process is killed after each test.
- The Worker spreads submissions across the judge VMs and retries on another judge if one fails. A cron guard on each VM restarts hung services and cleans up Judge0's storage, so the disk can't fill.

## Architecture

```
browser ── Cloudflare Worker (src/worker.js, static pages in public/)
              ├─ D1 (SQLite): users, submissions, solves, events
              ├─ KV: problem statements + samples, cached leaderboard
              ├─ Google Sheet mirror of registrations (sheet/)
              └─ judge VM(s) on EC2: Caddy (HTTPS) ─ gateway (judge/gateway.py, hidden tests) ─ Judge0
```

| Layer | Tech |
|---|---|
| Frontend | Plain HTML, CSS and JS, CodeMirror 5, marked |
| Backend | Cloudflare Workers, D1, KV; Google ID tokens checked with WebCrypto (no auth library) |
| Judge | Judge0 CE in Docker on EC2 (ap-southeast-2), Python gateway, Caddy |
| Problems | Python: a generator, a reference solution and a brute force for every problem, cross-checked before tests are built |

## Repository layout

```
src/worker.js       API: auth, judging, points/badges/leaderboard, admin
public/             site pages (landing, pond, problem, learn, admin, editor)
schema.sql          D1 schema
problems/           one folder per problem + build.py (cross-check, build tests, verify on the real judge)
judge/              gateway, sandbox runner, self-healing guard, deploy-to-VM script
sheet/              Apps Script registration mirror + CSV importer
docs/OPERATIONS.md  deploy steps and contest-day runbook
```

Each `problems/dayNN/` folder holds `statement.md`, `meta.json`, `gen.py`, `sol.py`, `brute.py`, `lesson.md`, `hints.md`, `solution.md` and starter code in Python, C++ and Java.

## Running locally

```sh
npx wrangler d1 execute leap-db --local --file schema.sql
python3 problems/build.py                                   # cross-check sol vs brute, build tests
npx wrangler kv bulk put problems/dist/kv.json --binding PROBLEMS --local
npx wrangler dev                                            # http://localhost:8787
```

Secrets (`JUDGE_TOKEN`, `SESSION_SECRET`, `ADMIN_KEY`, `ADMIN_PASSWORD`) go in a git-ignored `.dev.vars`. To submit code locally you also need a judge VM. See [docs/OPERATIONS.md](docs/OPERATIONS.md) for production deploys, judge setup and the contest runbook.
