#!/usr/bin/env bash
# One-time switch from the Sheet-only registration site to the full contest site.
# usage: bash golive.sh <registrations.csv>   (Sheet > File > Download > CSV, downloaded right before running)
set -euo pipefail
cd "$(dirname "$0")"
csv="${1:-}"; [ -f "$csv" ] || { echo "usage: bash golive.sh <registrations.csv>"; exit 1; }

echo "== 1/5 existing registrations -> D1 (keeps pass numbers, skips anyone already there)"
python3 sheet/import.py "$csv" > sheet/import.sql
npx wrangler d1 execute leap-db --remote --file sheet/import.sql

echo "== 2/5 secrets from .dev.vars"
for k in JUDGE_TOKEN SESSION_SECRET ADMIN_KEY; do grep "^$k=" .dev.vars | cut -d= -f2- | npx wrangler secret put "$k"; done

echo "== 3/5 production admin password (not the localhost one, 10+ characters)"
local_pw=$(grep '^ADMIN_PASSWORD=' .dev.vars | cut -d= -f2-)
while :; do
  read -rsp "New admin password: " pw; echo; read -rsp "Same again: " pw2; echo
  [ "$pw" = "$pw2" ] || { echo "They don't match, try again."; continue; }
  [ ${#pw} -ge 10 ] || { echo "Use at least 10 characters."; continue; }
  [ "$pw" != "$local_pw" ] || { echo "That's the localhost password, pick a new one."; continue; }
  break
done
printf %s "$pw" | npx wrangler secret put ADMIN_PASSWORD

echo "== 4/5 problems -> KV"
npx wrangler kv bulk put problems/dist/kv.json --binding PROBLEMS --remote

echo "== 5/5 site + API"
npx wrangler deploy

npx wrangler d1 execute leap-db --remote --command "SELECT COUNT(*) AS registrations, MAX(id) AS last_pass_number FROM users WHERE id != 0"
echo "Live: https://leap-c4c.cringycollege.workers.dev  (admin: /admin, ID 'admin')"
