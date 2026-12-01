# ST International

Website for ST International, a supplier of laboratory, measuring and industrial equipment in Bangladesh.
English by default, Bangla as the second language (`/en`, `/bn`).

## What is here

- `site/` the website and admin panel (Next.js 15, TypeScript, SQLite)
- `replica/` the research and notes behind the rebuild: recon map, feature list, SEO plan, build log, early HTML mockups
- `import/import-report.md` report from importing the old catalogue (how products were mapped to categories)
- `products_export_2026-12-01.csv` the product export from the old admin, used by the importer

## Run it

Needs Node.js 22.13 or newer (uses the built-in `node:sqlite`).

```powershell
cd site
npm install
npm run build
npm run start      # http://localhost:3100   (use "npm run dev" while editing)
```

The database file `site/data/st.db` is created and filled with sample products on first start.

### Load the real catalogue

```powershell
cd site
npm run import -- ../products_export_2026-12-01.csv --dry-run   # shows what would happen
npm run import -- ../products_export_2026-12-01.csv             # does it
```

Importing again overwrites edits made in the admin, so import once and edit afterwards.

### Create your admin login

```powershell
cd site
$env:ADMIN_PASSWORD = "a long password (10+ characters)"
npm run admin:create -- you@example.com
```

Then sign in at `/admin/login`. Running the command again resets that account's password.

### Get alerts for new orders

Copy `site/.env.example` to `site/.env.local`, fill in Telegram, email or a webhook, restart, and press "Send a test alert" in Admin > Alerts. Never commit `.env.local`.

### Read what customers sent (without the admin)

```powershell
cd site
npm run report -- orders      # or: quotes, messages, stock
```

## Good to know

- Products have an optional stock number. Empty means "not counted": customers can still order and availability is confirmed by phone.
- Orders are cash on delivery only. Online payment (bKash, Nagad, card) is not built.
- The policy pages (privacy, terms, refund) are drafts: they show a notice and are hidden from search engines until `POLICIES_APPROVED` is set to `true` in `site/lib/data.ts` after the owner has reviewed them.
- Product photos are loaded from the old site's storage. Download them before that storage is switched off.
- The database is a single SQLite file, so host it where the disk is persistent (a VPS or a Node hosting plan), set `DATABASE_PATH` to that disk, and back the file up. Serverless hosts would need Postgres instead.
- The admin panel is English only.

See `replica/build-log.md` for what was built, what was tested and what is still missing.
