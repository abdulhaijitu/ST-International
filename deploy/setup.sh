#!/usr/bin/env bash
# First-time setup of the ST International site on the Hostinger VPS (Ubuntu 24.04 + HestiaCP).
# Run as root:   DOMAIN=new.stinternationalbd.com bash setup.sh
#
# Built to be careful, because this server also hosts other websites:
#  - Node.js goes into its own folder (/opt/node-vX); the system Node is not touched.
#  - The app listens on 127.0.0.1 only, on a free port it finds itself, under the normal Hestia user.
#  - It runs as a systemd service with a memory cap, so it cannot starve the other sites.
#  - The only nginx change is ONE new Hestia template, applied to ONE domain, with a config test
#    before and after; if the test fails the domain is put back on the default template.
#  - Safe to run again (idempotent). Nothing is deleted.
set -euo pipefail

DOMAIN="${DOMAIN:?Set DOMAIN, for example DOMAIN=new.stinternationalbd.com}"
HUSER="${HUSER:-user}"                       # the Hestia user that owns the web domain
REPO="${REPO:-https://github.com/abdulhaijitu/ST-International.git}"
BRANCH="${BRANCH:-main}"
NODE_VERSION="${NODE_VERSION:-24.19.0}"      # same major version the site was built and tested with
IMPORT_CATALOGUE="${IMPORT_CATALOGUE:-yes}"  # load the 572 products into an empty database
APPLY_TEMPLATE="${APPLY_TEMPLATE:-yes}"      # point the domain at the app (needs the domain to exist in Hestia)

say() { printf '\n== %s\n' "$*"; }
die() { printf '\nSTOP: %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "run as root"
id "$HUSER" >/dev/null 2>&1 || die "Hestia user '$HUSER' not found"
command -v git >/dev/null || die "git is not installed (apt install git)"
command -v curl >/dev/null || die "curl is not installed"
command -v xz >/dev/null || die "xz is not installed (apt install xz-utils)"
[ -x /usr/local/hestia/bin/v-list-web-domain ] || die "HestiaCP not found"
/usr/local/hestia/bin/v-list-web-domain "$HUSER" "$DOMAIN" >/dev/null 2>&1 \
  || die "The domain $DOMAIN does not exist in Hestia for user $HUSER. Add it in the panel first (Web > Add Web Domain)."

HOMEDIR="$(getent passwd "$HUSER" | cut -d: -f6)"
APPS="$HOMEDIR/apps"
APP="$APPS/st-site"
DATA="$APPS/st-data"
ENVFILE="$APPS/st-site.env"
NODE_DIR="/opt/node-v$NODE_VERSION"
NODE_BIN="$NODE_DIR/bin"

# ---------- 1. Node.js in its own folder, checksum verified ----------
say "Node.js $NODE_VERSION"
if [ ! -x "$NODE_BIN/node" ]; then
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  base="https://nodejs.org/dist/v$NODE_VERSION"
  file="node-v$NODE_VERSION-linux-x64.tar.xz"
  curl -fsSL "$base/$file" -o "$tmp/$file"
  curl -fsSL "$base/SHASUMS256.txt" -o "$tmp/SHASUMS256.txt"
  (cd "$tmp" && grep " $file\$" SHASUMS256.txt | sha256sum -c -) || die "Node.js download failed its checksum"
  mkdir -p "$NODE_DIR" && tar -xJf "$tmp/$file" -C "$NODE_DIR" --strip-components=1
fi
"$NODE_BIN/node" -v

# ---------- 2. a free local port ----------
say "Port"
PORT=""
if [ -f "$ENVFILE" ] && grep -q '^PORT=' "$ENVFILE"; then PORT="$(grep '^PORT=' "$ENVFILE" | cut -d= -f2)"; fi
if [ -z "$PORT" ]; then
  for p in $(seq 3711 3799); do
    if ! ss -ltn "( sport = :$p )" | grep -q LISTEN; then PORT="$p"; break; fi
  done
fi
[ -n "$PORT" ] || die "no free port found in 3711-3799"
echo "using 127.0.0.1:$PORT"

# ---------- 3. folders and settings file ----------
say "Folders and settings"
install -d -o "$HUSER" -g "$HUSER" -m 755 "$APPS"
install -d -o "$HUSER" -g "$HUSER" -m 700 "$DATA"
if [ ! -f "$ENVFILE" ]; then
  cat > "$ENVFILE" <<EOF
NODE_ENV=production
PORT=$PORT
DATABASE_PATH=$DATA/st.db
NEXT_PUBLIC_SITE_URL=https://$DOMAIN
# Alerts (see site/.env.example for how to get these). Leave empty to turn a channel off.
ALERT_TELEGRAM_BOT_TOKEN=
ALERT_TELEGRAM_CHAT_ID=
ALERT_SMTP_URL=
ALERT_EMAIL_FROM=
ALERT_EMAIL_TO=
ALERT_WEBHOOK_URL=
EOF
  chown "$HUSER:$HUSER" "$ENVFILE"; chmod 600 "$ENVFILE"
  echo "created $ENVFILE (private to $HUSER)"
else
  echo "$ENVFILE already exists, left as it is"
fi

# ---------- 4. code, database, build (as the normal user, never as root) ----------
say "Code"
if [ -d "$APP/.git" ]; then
  # the checkout on the server is a mirror of GitHub: drop any local edits (a failed build can leave some,
  # because Next.js rewrites package.json when it installs missing type packages)
  sudo -u "$HUSER" git -C "$APP" fetch origin "$BRANCH"
  sudo -u "$HUSER" git -C "$APP" reset --hard "origin/$BRANCH"
else
  sudo -u "$HUSER" git clone --branch "$BRANCH" "$REPO" "$APP"
fi

run_as_user() { sudo -u "$HUSER" -H env "PATH=$NODE_BIN:/usr/bin:/bin" NODE_OPTIONS=--max-old-space-size=2048 nice -n 10 bash -c "set -a; . '$ENVFILE'; set +a; cd '$APP/site'; $*"; }

say "Catalogue database"
if [ "$IMPORT_CATALOGUE" = "yes" ] && [ ! -f "$DATA/st.db" ]; then
  run_as_user "node scripts/import-products.mjs ../products_export_2026-12-01.csv" | tail -4
else
  echo "skipped (database exists or IMPORT_CATALOGUE=no)"
fi

say "Install and build (a few minutes)"
run_as_user "npm ci --include=dev --no-audit --no-fund && npm run build" | tail -5

# ---------- 5. systemd service ----------
say "Service"
cat > /etc/systemd/system/st-site.service <<EOF
[Unit]
Description=ST International website
After=network.target

[Service]
User=$HUSER
WorkingDirectory=$APP/site
EnvironmentFile=$ENVFILE
Environment=PATH=$NODE_BIN:/usr/bin:/bin
ExecStart=$NODE_BIN/node node_modules/next/dist/bin/next start -p \${PORT} -H 127.0.0.1
Restart=always
RestartSec=3
MemoryMax=1G
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now st-site
systemctl restart st-site
for i in $(seq 1 20); do
  if curl -fsS -o /dev/null "http://127.0.0.1:$PORT/en"; then echo "app answers on 127.0.0.1:$PORT"; break; fi
  [ "$i" -eq 20 ] && { journalctl -u st-site -n 30 --no-pager; die "the app did not start"; }
  sleep 1
done

# ---------- 6. Hestia template: proxy this one domain to the app ----------
if [ "$APPLY_TEMPLATE" = "yes" ]; then
  say "Web server template for $DOMAIN"
  # Two Hestia layouts exist:
  #  - "nginx": nginx serves the domain itself (web template, v-change-web-domain-tpl)
  #  - "apache2": nginx is a front proxy to Apache (proxy template, v-change-web-domain-proxy-tpl). This server uses this one.
  # shellcheck disable=SC1091
  WEB_SYSTEM="$(. /usr/local/hestia/conf/hestia.conf 2>/dev/null; echo "${WEB_SYSTEM:-unknown}")"
  case "$WEB_SYSTEM" in
    nginx)   TDIR=/usr/local/hestia/data/templates/web/nginx/php-fpm; TPLKEY=TPL;   CHANGE=v-change-web-domain-tpl ;;
    apache2) TDIR=/usr/local/hestia/data/templates/web/nginx;         TPLKEY=PROXY; CHANGE=v-change-web-domain-proxy-tpl ;;
    *) die "Unknown Hestia web system '$WEB_SYSTEM'. The app is running on 127.0.0.1:$PORT but the web server was not changed." ;;
  esac
  [ -f "$TDIR/default.tpl" ] && [ -f "$TDIR/default.stpl" ] || die "Hestia's default templates are not in $TDIR; not changing the web server"
  echo "web system: $WEB_SYSTEM (templates in $TDIR)"

  PROXY="$(cat <<EOF
    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 60s;
    }
EOF
)"
  make_tpl() {  # $1 = Hestia default template, $2 = new template: swaps its "location / { ... }" block for the proxy
    BLOCK="$PROXY" awk '
      /^[ 	]*location \/ \{/ && !done { depth=1; skipping=1; done=1; print ENVIRON["BLOCK"]; next }
      skipping { n=gsub(/\{/,"{"); m=gsub(/\}/,"}"); depth+=n-m; if (depth<=0) skipping=0; next }
      { print }' "$1" > "$2"
    grep -q "proxy_pass http://127.0.0.1:$PORT" "$2" || die "could not build the template from $1"
  }
  make_tpl "$TDIR/default.tpl"  "$TDIR/st-node.tpl"
  make_tpl "$TDIR/default.stpl" "$TDIR/st-node.stpl"

  nginx -t >/dev/null 2>&1 || die "nginx config is already invalid BEFORE my change; fix that first (nothing was changed)"
  CURRENT="$(/usr/local/hestia/bin/v-list-web-domain "$HUSER" "$DOMAIN" json | grep -o "\"$TPLKEY\": *\"[^\"]*\"" | cut -d'"' -f4 || true)"
  CURRENT="${CURRENT:-default}"
  echo "current $TPLKEY template: $CURRENT"
  if [ "$CURRENT" != "st-node" ]; then
    /usr/local/hestia/bin/$CHANGE "$HUSER" "$DOMAIN" st-node
    if ! nginx -t >/dev/null 2>&1; then
      echo "nginx test failed after the change; putting the domain back on '$CURRENT'"
      /usr/local/hestia/bin/$CHANGE "$HUSER" "$DOMAIN" "$CURRENT" || true
      nginx -t || true
      die "template not applied, original restored"
    fi
  fi
  nginx -t
  echo "$DOMAIN now proxies to the app"
fi

say "Done"
echo "Site service : systemctl status st-site   |   logs: journalctl -u st-site -f"
echo "Settings file: $ENVFILE   (edit, then: systemctl restart st-site)"
echo "Database     : $DATA/st.db   (back this file up)"
echo "Next         : create your admin login, then turn on HTTPS for $DOMAIN (see deploy/DEPLOY.md)"
