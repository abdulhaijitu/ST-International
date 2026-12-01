#!/usr/bin/env bash
# Create (or reset) the admin login on the server. Run as root:  bash admin.sh you@example.com
# The password is typed silently, never shown on screen and not saved in your shell history.
set -euo pipefail
HUSER="${HUSER:-user}"
NODE_VERSION="${NODE_VERSION:-24.19.0}"
EMAIL="${1:?Give an email: bash admin.sh you@example.com}"
HOMEDIR="$(getent passwd "$HUSER" | cut -d: -f6)"
APP="$HOMEDIR/apps/st-site"; ENVFILE="$HOMEDIR/apps/st-site.env"
[ -f "$ENVFILE" ] || { echo "run setup.sh first"; exit 1; }
read -rs -p "New admin password (10+ characters): " PW; echo
read -rs -p "Type it again: " PW2; echo
[ "$PW" = "$PW2" ] || { echo "The two passwords differ. Nothing changed."; exit 1; }
[ "${#PW}" -ge 10 ] || { echo "Too short (need 10+). Nothing changed."; exit 1; }
DB="$(grep '^DATABASE_PATH=' "$ENVFILE" | cut -d= -f2)"
sudo -u "$HUSER" -H env "PATH=/opt/node-v$NODE_VERSION/bin:/usr/bin:/bin" "DATABASE_PATH=$DB" "ADMIN_PASSWORD=$PW" \
  bash -c "cd '$APP/site' && node scripts/admin-user.mjs '$EMAIL'" 2>&1 | grep -v ExperimentalWarning
unset PW PW2
