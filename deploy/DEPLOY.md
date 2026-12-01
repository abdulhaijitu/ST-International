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
