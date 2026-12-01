# Putting the site on the Hostinger VPS (HestiaCP) with Cloudflare DNS

## What I found (read-only, nothing was changed)

- **VPS:** Ubuntu 24.04 + HestiaCP, KVM 2 (2 CPU, 8 GB RAM, 100 GB disk), Mumbai, IP `189.72.186.160`. About 12 GB used.
- **It is a shared server.** Hestia already serves **16 domains** (creationprinters.com, creationtechbd.com, productlybd.com, newsignplus.com and others). Anything that breaks nginx breaks all of them. The plan below is built around that.
- `stinternationalbd.com` already exists in Hestia as an empty web domain without SSL.
- **The live site today is on Lovable**: in Cloudflare, `stinternationalbd.com` and `www` point to `185.158.133.1` (DNS only), with `_lovable` verification records. Moving the DNS records to the VPS switches the public site from the old one to the new one.
- **No email on the domain:** SPF is `v=spf1 -all` and DMARC is `p=reject`, so mail from `@stinternationalbd.com` would be rejected. Use Telegram for order alerts, or a mailbox on another domain.
- Hostinger shows 0 snapshots and 0 firewall rules.

## How the site will run

```
visitor -> Cloudflare -> VPS nginx (Hestia, one new template) -> 127.0.0.1:37xx (the site, a systemd service)
```

- Node.js 24 in `/opt/node-v24...` (own folder; the server's own Node is not touched).
- The site runs as the Hestia user, listens on `127.0.0.1` only, memory capped at 1 GB.
- Code in `~/apps/st-site`, database in `~/apps/st-data/st.db`, settings in `~/apps/st-site.env` (private, mode 600).
- Updates: push to GitHub, run `deploy/update.sh` (backs up the database, builds, restarts, rolls back if the new version does not answer).

## Order of work (safest first)

1. **Snapshot the VPS** in hPanel (Backups & Monitoring > Snapshot). One click, and it protects the other 15 sites if anything goes wrong.
2. **Staging address first:** `new.stinternationalbd.com`.
   1. Cloudflare: add `A  new  ->  189.72.186.160`, **DNS only** (grey cloud).
   2. Hestia: Web > Add Web Domain `new.stinternationalbd.com` (user `user`).
   3. On the server, as root: `DOMAIN=new.stinternationalbd.com bash setup.sh`.
   4. Hestia: edit that domain, tick SSL + Let's Encrypt (works because DNS points straight at the VPS).
   5. Create the admin login and test everything on the real server: pages, cart, order, quote, admin, alerts.
3. **Only after staging is checked, switch the real domain** (a separate decision, it replaces the live Lovable site):
   1. Cloudflare SSL/TLS: create an **Origin Certificate** and install it in Hestia for `stinternationalbd.com` (so HTTPS works the instant DNS changes), then set Cloudflare mode to **Full (strict)**.
   2. Run `DOMAIN=stinternationalbd.com bash setup.sh` (second app domain, same service; or point the existing one).
   3. Cloudflare: change the `A` records for `@` and `www` from `185.158.133.1` to `189.72.186.160`, **Proxied** (orange cloud).
   4. Keep the Lovable project untouched for a few days.
4. **Rollback in 2 minutes:** change those two `A` records back to `185.158.133.1`. Nothing else is needed. If nginx ever misbehaves after the template step, in Hestia set the domain's web template back to `default`.

## Things to know before the switch

- Orders, quotes and messages already stored in the old site (Lovable/Supabase) do **not** move; the new database starts empty. Export them from the old admin first if you need them.
- Product photos are still loaded from the old Supabase storage. Do not delete that project until the photos are downloaded and served from the VPS.
- Policies are still marked draft (`POLICIES_APPROVED=false`), and the footer has no trade licence/BIN yet.
- Back up `~/apps/st-data/st.db` (update.sh keeps the last 14 copies in `st-data/backups`). Consider Hostinger's paid daily backups ($6/month) because there is currently no automatic one for the whole server.
- Hestia's admin panel is on the public IP (`:8083`). Consider limiting it by firewall to your own IP.

---

## Going live on the main domain directly (no staging subdomain), with no downtime

The idea: put the new site on the VPS and test it there **while the DNS still points at the old Lovable site**. Visitors keep seeing the old site until the last step, which is one small DNS change.

1. **Snapshot** the VPS in hPanel.
2. **Install on the server** (as root), for the main domain that already exists in Hestia:
   `DOMAIN=stinternationalbd.com bash /root/st-setup.sh`
3. **HTTPS certificate that works before DNS moves** (a Let's Encrypt certificate cannot be issued yet, because the name still points at Lovable):
   Cloudflare > `stinternationalbd.com` > SSL/TLS > **Origin Server** > Create Certificate (RSA, hostnames `stinternationalbd.com` and `*.stinternationalbd.com`, 15 years). Copy the certificate and the private key into Hestia > Web > `stinternationalbd.com` > Edit > SSL Support (certificate and key fields) > Save. Keep the private key private: never paste it in chat or commit it.
4. **Test on the VPS while the live site stays on Lovable.** On your Windows PC, in PowerShell:
   `curl.exe -k --resolve stinternationalbd.com:443:189.72.186.160 -s -o NUL -w "%{http_code}\n" https://stinternationalbd.com/en` should print `200`.
   For a full browser test, add this line to `C:\Windows\System32\drivers\etc\hosts` (open Notepad as administrator): `189.72.186.160 stinternationalbd.com www.stinternationalbd.com`. The browser warns about the certificate (it is a Cloudflare origin certificate, only trusted through Cloudflare): that is expected, continue. **Remove that line when done.**
   Check: home, Bangla, products with photos, a test order (cancel it in the admin afterwards), quote form, `/admin/login`, an old address such as `/product/<slug>` (should redirect to `/en/product/<slug>`).
5. **Create the admin login** and, if you want, Telegram alerts (same as the staging steps).
6. **Cloudflare SSL mode:** SSL/TLS > Overview > **Full (strict)**. Never "Flexible": that causes redirect loops.
7. **The switch:** Cloudflare > DNS: edit the two `A` records (`@` and `www`) from `185.158.133.1` to `189.72.186.160` and turn **Proxied (orange cloud) on**. The change is live in about a minute.
8. **Check from outside** (phone on mobile data): `https://stinternationalbd.com`, `/bn`, an old product link.
9. **Rollback in about 2 minutes:** set the two `A` records back to `185.158.133.1` (the old Lovable site is untouched).

After it is live: add and submit `https://stinternationalbd.com/sitemap.xml` in Google Search Console (the domain already has a Google verification record), set `POLICIES_APPROVED` to true once the policy pages are reviewed, and fill in the trade licence/BIN.

### Old addresses
Old links such as `/product/<slug>`, `/products`, `/about`, `/contact`, `/category/<old>` now redirect permanently (308) to the matching `/en/...` page, and old long product addresses redirect to their shortened version, so Google rankings and bookmarks carry over.

---

## What was actually done on the server (2026-12-02)

- Snapshot taken in hPanel first (it expires after about a day; the first automatic weekly backup only appears after 2026-12-07).
- This Hestia runs **nginx in front of Apache** (`WEB_SYSTEM=apache2`). The site is attached with Hestia's **proxy template** (`st-node`, built from Hestia's default proxy template), applied with `v-change-web-domain-proxy-tpl user stinternationalbd.com st-node`. To undo it: `v-change-web-domain-proxy-tpl user stinternationalbd.com default`.
- App: systemd service `st-site` on `127.0.0.1:3711` (Node 24 in `/opt/node-v24.19.0`), code in `/home/user/apps/st-site`, database `/home/user/apps/st-data/st.db`, settings `/home/user/apps/st-site.env`.
- Certificate: the private key was made **on the server** (`/root/stssl`), only the public CSR went to Cloudflare, and the Cloudflare Origin Certificate (valid to 2041, `stinternationalbd.com` and `*.stinternationalbd.com`) was installed with `v-add-web-domain-ssl`. Cloudflare SSL mode is **Full (strict)**, "Always Use HTTPS" is on, HSTS is deliberately off.
- DNS: `@` and `www` `A` records changed from `185.158.133.1` (Lovable) to `189.72.186.160`, **Proxied**. **Rollback:** put both back to `185.158.133.1` (the Lovable project was not touched). Old TTL was 1 hour, so allow up to an hour for everyone to see a rollback.
- Two things went wrong on the way and are fixed in the scripts: `npm ci` skipped the TypeScript types because `NODE_ENV=production` (now `--include=dev`), and Next.js had rewritten `package.json` on the server after the failed build (deploys now `git reset --hard origin/main`).
- Not done on purpose: the admin login (its password must be chosen by the owner: `bash /home/user/apps/st-site/deploy/admin.sh you@example.com`), alert channels (edit `st-site.env`, then `systemctl restart st-site`), a scheduled database backup.

### Finishing the setup on the server (admin login and alerts)

Open hPanel > VPS > Web console, then:

```bash
sudo -u user git -C /home/user/apps/st-site pull --ff-only
bash /home/user/apps/st-site/deploy/admin.sh you@example.com     # asks for your new admin password (hidden)
bash /home/user/apps/st-site/deploy/alerts.sh                     # guides you through Telegram (token hidden)
```

`alerts.sh` checks the bot token, finds your chat number itself once you press Start in Telegram, saves only the two Telegram lines in `st-site.env` (keeping a dated backup copy), restarts the site and sends you a test message. Then press "Send a test alert" in the admin (Alerts page) to confirm the admin side too.
