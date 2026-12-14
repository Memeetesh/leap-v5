# LEAP v5 · Take a Leap

**A 30-day coding event by Code for Community, built around a pond with 30 lily pads.** From 15 November to 14 December 2026, a new data structures and algorithms problem unlocked each morning at 6 AM IST. Each day a participant solved moved their frog one pad farther across the pond.

[Watch the pond and leaderboard without signing in](https://leapv5.online/pond?watch) · [Explore the event site](https://leapv5.online)

![LEAP v5 event artwork](public/og.jpg)

## Try Day 1 in a minute

In *Lotus Count*, five lily pads hold `3 7 2 7 1` lotuses. How many lotuses are there, and which pad is the first to hold the most? The answer is `20 2`. That tie between pads 2 and 4 is the detail your code has to get right.

This was the rhythm of the event. Read the problem, open a hint if you need one, then try your code in the browser. Each problem comes with a short lesson and an editorial. You can explore the first day right here on GitHub.

[Read the Day 1 problem](problems/day01/statement.md) · [Open the hints](problems/day01/hints.md) · [Walk through the solution](problems/day01/lesson.md)

## Why build a platform for one event?

Earlier editions ran on HackerRank. For v5, the organisers wanted to teach inside each problem and give participants a way to see one another’s progress. The mobile-friendly editor supports C, C++, Java, JavaScript and Python. Participants can run their own input, submit against hidden tests and follow their streaks and league standings. Spectators can follow the pond without an account.

Organisers can preview an upcoming day and submit through the same judge participants use. Editing a test case reruns the reference solution before the change is saved.

## What happens when someone submits?

| Step | Implementation |
| --- | --- |
| **1. Write and submit** | The [browser interface](public/) uses CodeMirror for editing. A [Cloudflare Worker](src/worker.js) handles sign-in and receives submissions. |
| **2. Judge the code** | A [Python gateway](judge/gateway.py) on AWS EC2 sends the submission to Judge0 CE. The runner compiles it once and checks it against the problem’s hidden tests. |
| **3. Update the pond** | The Worker records submissions and solves in [Cloudflare D1](schema.sql). Workers KV serves the problem content and caches leaderboard data. |

The [problem builder](problems/build.py) cross-checks reference solutions against brute-force implementations before building the tests. The [Day 1 source folder](problems/day01/) includes both implementations, the generator and starter code.

## Running locally

```sh
npx wrangler d1 execute leap-db --local --file schema.sql
python3 problems/build.py                                   # cross-check sol vs brute, build tests
npx wrangler kv bulk put problems/dist/kv.json --binding PROBLEMS --local
npx wrangler dev                                            # http://localhost:8787
```

Secrets (`JUDGE_TOKEN`, `SESSION_SECRET`, `ADMIN_KEY`, `ADMIN_PASSWORD`) go in a git-ignored `.dev.vars`. To submit code locally you also need a judge VM. See [docs/OPERATIONS.md](docs/OPERATIONS.md) for production deploys, judge setup and the contest runbook.
