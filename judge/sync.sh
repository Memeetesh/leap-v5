#!/bin/bash
# Push the gateway, the sandbox runner and the built hidden tests to the judge VM.
# usage: judge/sync.sh            (run problems/build.py first)
set -e
cd "$(dirname "$0")/.."
HOST=ubuntu@54.253.85.194 KEY=~/.ssh/leap-judge.pem
rsync -az -e "ssh -i $KEY" judge/gateway.py judge/run.sh $HOST:/srv/leap/
rsync -az --delete -e "ssh -i $KEY" problems/dist/judge/ $HOST:/srv/leap/days/
ssh -i $KEY $HOST 'sudo systemctl restart leap-gateway && sleep 1 && systemctl is-active leap-gateway'
