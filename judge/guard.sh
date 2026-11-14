#!/bin/bash
# Runs every minute on each judge VM (/etc/cron.d/leap-guard, installed by judge/sync.sh). Restart policies already
# handle crashes; this handles the rest:
#  1. a part that is alive but not answering (gateway, Judge0 API, Caddy) is restarted after 3 failed checks in a row
#  2. every 5 minutes a tiny real job goes through the whole pipeline, to catch stuck workers that still look alive
#  3. every 10 minutes finished Judge0 submissions are dropped: each stores its whole test bundle (1-6 MB) and would
#     fill the disk within days. The site keeps its own copy of every verdict in D1.
# Actions are logged to the journal: journalctl -t leap-guard
. /etc/leap-gateway.env
S=/var/tmp/leap-guard; mkdir -p $S
J0=/home/ubuntu/judge0-v1.13.1
HOST=$(grep -m1 -o '^[a-z0-9.-]*sslip\.io' /home/ubuntu/caddy/Caddyfile)
M=$(date +%-M)

ok() { curl -s -m 20 -o /dev/null -w '%{http_code}' "$@" | grep -q '^200$'; }
strike() { # name, check result ($?), fix, strikes needed (default 3)
  if [ "$2" = 0 ]; then rm -f $S/$1; return; fi
  local n=$(( $(cat $S/$1 2>/dev/null || echo 0) + 1 )); echo $n > $S/$1
  [ $n -ge "${4:-3}" ] || return
  logger -t leap-guard "$1 failed $n checks in a row, restarting it"; rm -f $S/$1; eval "$3"
}

ok http://127.0.0.1:2400/gw/health; gw=$?; strike gateway $gw 'systemctl restart leap-gateway'
ok -H "X-Auth-Token: $JUDGE_TOKEN" http://127.0.0.1:2358/about; j0=$?; strike judge0 $j0 "cd $J0 && docker compose restart server"
# the checks below go through the gateway, so they only count while it is up (otherwise they'd blame the wrong part)
[ $gw = 0 ] && { ok --resolve "$HOST:443:127.0.0.1" "https://$HOST/gw/health"; strike caddy $? 'docker restart caddy'; }

if [ $gw = 0 ] && [ $j0 = 0 ] && [ $((M % 5)) = 0 ]; then
  curl -s -m 90 -H "x-auth-token: $JUDGE_TOKEN" http://127.0.0.1:2400/gw/judge \
    -d '{"day":0,"lang":"py","mode":"run","code":"a, b = map(int, input().split())\nprint(a + b)\n"}' | grep -q '"verdict": "AC"'
  strike workers $? "cd $J0 && docker compose restart workers" 2
fi

if [ $((M % 10)) = 0 ]; then
  docker exec judge0-v1131-db-1 psql -U judge0 -d judge0 -q \
    -c "DELETE FROM submissions WHERE created_at < now() - interval '15 minutes'" -c "VACUUM submissions" >/dev/null
fi
