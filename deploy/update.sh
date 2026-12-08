#!/usr/bin/env bash
# Pull the latest code and restart. Rooms are saved to data/rooms.json, so nights in progress carry on.
# Run from inside the repo on the server:   bash deploy/update.sh
set -euo pipefail
cd "$(dirname "$0")/.."
git pull
npm ci --omit=dev
# pm2 restart doesn't re-read ecosystem.config.cjs, so start it from the file (picks up HOST)
export STATS_KEY="$(cat "$HOME/.12pubs-stats-key" 2>/dev/null || true)"
pm2 delete 12pubs >/dev/null 2>&1 || true
pm2 start deploy/ecosystem.config.cjs && pm2 save
echo "Updated. $(curl -s localhost:3000/healthz)"
