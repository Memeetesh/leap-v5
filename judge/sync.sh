#!/bin/bash
# Push the gateway, the sandbox runner, the guard and the built hidden tests to every judge VM.
# usage: judge/sync.sh            (run problems/build.py first; needs `aws login --profile leap`)
# Connects through the EC2 Instance Connect Endpoint, so it works from any network with no SSH port open.
# Judges restart one at a time; meanwhile the site sends submissions to the other one.
set -e
cd "$(dirname "$0")/.."
JUDGES="i-045935f7aa8523ceb"   # every judge VM's instance id (their URLs are JUDGE_URL in wrangler.jsonc)
AWS=$(command -v aws || echo "$HOME/.local/bin/aws")
SSH="ssh -i $HOME/.ssh/leap-judge.pem -o StrictHostKeyChecking=accept-new -o 'ProxyCommand=$AWS ec2-instance-connect open-tunnel --instance-id %h --profile leap --region ap-southeast-2'"
for H in $JUDGES; do
  S=$($AWS ec2 describe-instances --instance-ids $H --profile leap --region ap-southeast-2 --query 'Reservations[0].Instances[0].State.Name' --output text 2>/dev/null || echo gone)
  [ "$S" = running ] || { echo "$H is $S, skipped (run judge/sync.sh again while it is on to update it)"; continue; }
  rsync -az -e "$SSH" judge/gateway.py judge/run.sh judge/guard.sh ubuntu@$H:/srv/leap/
  rsync -az -e "$SSH" problems/dist/judge/ ubuntu@$H:/srv/leap/days/   # no --delete: a partial build (build.py 15) must not wipe the other days
  eval "$SSH ubuntu@$H" "'echo \"* * * * * root /srv/leap/guard.sh >/dev/null 2>&1\" | sudo tee /etc/cron.d/leap-guard >/dev/null \
    && sudo systemctl restart leap-gateway && sleep 2 && curl -sf http://127.0.0.1:2400/gw/health >/dev/null && echo \"$H ok\"'"
done
