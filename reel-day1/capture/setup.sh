#!/bin/bash
# Scratch copy of the site for the reel: local D1 + KV under capture/state, the live Day 1 question
# (capture/pa1.json, pulled read-only from production KV) and one demo player with no solves yet.
set -e
cd "$(dirname "$0")/../.."
S=reel-day1/capture/state
rm -rf $S
npx wrangler d1 execute leap-db --local --persist-to $S --file schema.sql >/dev/null
npx wrangler d1 execute leap-db --local --persist-to $S --file reel-day1/capture/seed.sql >/dev/null
npx wrangler kv bulk put problems/dist/kv.json --binding PROBLEMS --local --persist-to $S >/dev/null
npx wrangler kv key put pa:1 --path reel-day1/capture/pa1.json --binding PROBLEMS --local --persist-to $S >/dev/null
npx wrangler kv key put index-admin --path reel-day1/capture/index-admin.json --binding PROBLEMS --local --persist-to $S >/dev/null
echo "state ready. Run: npx wrangler dev --port 8788 --persist-to $S --var START:2026-11-15T00:30:00Z --var JUDGE_URL:http://127.0.0.1:8799"
