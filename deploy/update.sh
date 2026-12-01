#!/usr/bin/env bash
# Deploy a new version after you pushed to GitHub. Run as root:  bash update.sh
# Backs up the database first, builds, restarts, and checks the site answers. If the new version does
# not answer, it goes back to the previous code automatically.
set -euo pipefail

HUSER="${HUSER:-user}"
NODE_VERSION="${NODE_VERSION:-24.19.0}"
BRANCH="${BRANCH:-main}"
HOMEDIR="$(getent passwd "$HUSER" | cut -d: -f6)"
APP="$HOMEDIR/apps/st-site"; DATA="$HOMEDIR/apps/st-data"; ENVFILE="$HOMEDIR/apps/st-site.env"
NODE_BIN="/opt/node-v$NODE_VERSION/bin"
[ "$(id -u)" -eq 0 ] || { echo "run as root"; exit 1; }
[ -d "$APP/.git" ] || { echo "no checkout at $APP: run setup.sh first"; exit 1; }
PORT="$(grep '^PORT=' "$ENVFILE" | cut -d= -f2)"

stamp="$(date +%Y%m%d-%H%M%S)"
install -d -o "$HUSER" -g "$HUSER" -m 700 "$DATA/backups"
if [ -f "$DATA/st.db" ]; then
  sudo -u "$HUSER" env "PATH=$NODE_BIN:/usr/bin:/bin" "$NODE_BIN/node" -e "
    const {DatabaseSync}=require('node:sqlite'); const d=new DatabaseSync('$DATA/st.db');
    d.exec(\"VACUUM INTO '$DATA/backups/st-$stamp.db'\");"
  echo "database backed up to $DATA/backups/st-$stamp.db"
  ls -1t "$DATA"/backups/st-*.db | tail -n +15 | xargs -r rm -f   # keep the newest 14
fi

OLD="$(sudo -u "$HUSER" git -C "$APP" rev-parse HEAD)"
sudo -u "$HUSER" git -C "$APP" fetch origin "$BRANCH"
sudo -u "$HUSER" git -C "$APP" reset --hard "origin/$BRANCH"   # mirror of GitHub; drops stray local edits
NEW="$(sudo -u "$HUSER" git -C "$APP" rev-parse HEAD)"
[ "$OLD" = "$NEW" ] && echo "already up to date ($NEW), rebuilding anyway"

run_as_user() { sudo -u "$HUSER" -H env "PATH=$NODE_BIN:/usr/bin:/bin" NODE_OPTIONS=--max-old-space-size=2048 nice -n 10 bash -c "set -a; . '$ENVFILE'; set +a; cd '$APP/site'; $*"; }
if ! run_as_user "npm ci --include=dev --no-audit --no-fund && npm run build" | tail -3; then
  echo "build failed: going back to $OLD"; sudo -u "$HUSER" git -C "$APP" reset --hard "$OLD"; exit 1
fi
systemctl restart st-site
for i in $(seq 1 20); do
  curl -fsS -o /dev/null "http://127.0.0.1:$PORT/en" && { echo "OK: running $NEW"; exit 0; }
  sleep 1
done
echo "the new version did not answer: rolling back to $OLD"
sudo -u "$HUSER" git -C "$APP" reset --hard "$OLD"
run_as_user "npm ci --include=dev --no-audit --no-fund && npm run build" | tail -2
systemctl restart st-site
exit 1
