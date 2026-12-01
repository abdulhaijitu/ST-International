#!/usr/bin/env bash
# Guided setup of order alerts on Telegram. Run as root on the server:   bash alerts.sh
# You only paste the bot token (typing is hidden) and press Start in Telegram. The script finds your chat
# number itself, checks everything, saves it to the private settings file, restarts the site and sends a test.
# The token is never printed, never written to your shell history and never put on a command line.
set -euo pipefail

HUSER="${HUSER:-user}"
HOMEDIR="$(getent passwd "$HUSER" 2>/dev/null | cut -d: -f6 || true)"
ENVFILE="${ENVFILE:-$HOMEDIR/apps/st-site.env}"
TG_API="${TG_API:-https://api.telegram.org}"
die() { printf '\nSTOP: %s\n' "$*" >&2; exit 1; }

[ "${ST_TEST:-}" = "1" ] || [ "$(id -u)" -eq 0 ] || die "run as root"
[ -f "$ENVFILE" ] || die "settings file not found ($ENVFILE). Run setup.sh first."

cat <<'EOF'

Step 1. In Telegram, open the chat with  @BotFather  and send:  /newbot
        Choose a name (for example: ST International Alerts) and a username that ends in "bot".
        BotFather then sends a long token like  123456789:AAH...  Copy it.
EOF
read -rs -p "Paste the bot token here (hidden), then press Enter: " TOKEN; echo
TOKEN="$(printf '%s' "$TOKEN" | tr -d '[:space:]')"
[[ "$TOKEN" =~ ^[0-9]+:[A-Za-z0-9_-]{30,}$ ]] || die "That does not look like a bot token (it should be digits, a colon, then letters and numbers). Nothing was changed."

# Call Telegram without putting the token on a command line (curl reads the address from stdin).
tg() { local method="$1"; shift; { printf 'url = "%s/bot%s/%s"\n' "$TG_API" "$TOKEN" "$method"; for kv in "$@"; do printf 'data-urlencode = "%s"\n' "$kv"; done; } | curl -fsS -m 20 -K -; }

ME="$(tg getMe 2>/dev/null)" || die "Telegram rejected the token (or the server cannot reach Telegram). Nothing was changed."
BOTNAME="$(printf '%s' "$ME" | grep -o '"username":"[^"]*"' | head -1 | cut -d'"' -f4)"
echo "Token accepted. Your bot is @${BOTNAME:-unknown}."

cat <<EOF

Step 2. In Telegram, open  @${BOTNAME}  (search for it), press START, and send any message such as "hi".
        (A bot cannot message you until you do this.)
EOF
read -r -p "Press Enter here when you have sent the message: " _

CHAT=""; WHO=""
for _ in 1 2 3; do
  UPD="$(tg getUpdates 2>/dev/null || true)"
  CHAT="$(printf '%s' "$UPD" | grep -o '"chat":{"id":-\?[0-9]*' | tail -1 | grep -o -- '-\?[0-9]*$' || true)"
  [ -n "$CHAT" ] && break
  sleep 3
done
[ -n "$CHAT" ] || die "No message from you was found. Open @${BOTNAME}, press Start, send 'hi', then run this script again. Nothing was changed."
WHO="$(printf '%s' "$UPD" | grep -o '"first_name":"[^"]*"' | tail -1 | cut -d'"' -f4 || true)"

echo
echo "Alerts will be sent to: ${WHO:-this chat} (chat number $CHAT)."
read -r -p "Is that you? Type y to save: " OK
[ "$OK" = "y" ] || die "Cancelled. Nothing was changed."

# keep a copy, then replace only the two Telegram lines; everything else in the file stays as it is
cp -p "$ENVFILE" "$ENVFILE.bak.$(date +%Y%m%d-%H%M%S)"
tmp="$(mktemp)"
grep -v -E '^ALERT_TELEGRAM_(BOT_TOKEN|CHAT_ID)=' "$ENVFILE" > "$tmp" || true
printf 'ALERT_TELEGRAM_BOT_TOKEN=%s\nALERT_TELEGRAM_CHAT_ID=%s\n' "$TOKEN" "$CHAT" >> "$tmp"
if [ "$(id -u)" -eq 0 ]; then install -m 600 -o "$HUSER" -g "$HUSER" "$tmp" "$ENVFILE"; else install -m 600 "$tmp" "$ENVFILE"; fi
rm -f "$tmp"
echo "Saved to $ENVFILE (private)."

if [ "${SKIP_RESTART:-}" != "1" ]; then
  systemctl restart st-site
  PORT="$(grep '^PORT=' "$ENVFILE" | cut -d= -f2)"
  for i in $(seq 1 20); do curl -fsS -o /dev/null "http://127.0.0.1:$PORT/en" && break; [ "$i" -eq 20 ] && die "the site did not come back after the restart: run  journalctl -u st-site -n 30"; sleep 1; done
  echo "Site restarted."
fi

if tg sendMessage "chat_id=$CHAT" "text=✅ ST International: order alerts are connected. You will be told here about every new order, quote request and message." >/dev/null 2>&1; then
  echo
  echo "DONE. Check Telegram: you should have just received a test message."
else
  die "Saved, but the test message could not be sent. Check Telegram and try the admin's 'Send a test alert' button."
fi
unset TOKEN
