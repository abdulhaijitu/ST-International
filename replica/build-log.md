# Build log: site/ (Next.js 15, App Router)

Data: SQLite database `site/data/st.db` (Node built-in `node:sqlite`, created and seeded from `data/*.json` on first start). Set `DATABASE_PATH` to place it on a persistent disk. Read what customers sent: `npm run report -- orders|quotes|messages|stock`. Times are stored in UTC.
Run: `cd site && npm install && npm run build && npm run start` (port 3100). Dev: `npm run dev`.
Clean room: all code, copy and CSS written here. Product names and prices come from the owner's own catalogue (12 sample items); no text, images or code taken from other sites.

| ID | screen | date | status | missing / notes |
| --- | --- | --- | --- | --- |
| S01 | Home /en /bn | 2026-12-02 | done | no client logos or testimonials on purpose (need real, permitted ones) |
| S02 | Products /products (search, category, price, stock, sort) | 2026-12-02 | done | 12 sample products, not 572; filtered pages are noindex |
| S05 | Product /product/:slug | 2026-12-02 | partial | specs only where known; no datasheets, brand logos, images (placeholders) |
| S06 | Request quote | 2026-12-02 | done | saved in database table `quotes`; still needs an email/WhatsApp notification so new requests are noticed |
| S07 | Cart, wishlist, account, checkout | - | not built | quote-first model; add with payment provider |
| S08a | About /about | 2026-12-02 | done | text uses only confirmed facts; no founding year, client names or numbers until verified |
| S08b | Contact /contact | 2026-12-02 | done | address, phones, email, hours, WhatsApp, map link, message form (saved in table `messages`) |
| S08c | Privacy, Terms, Refund /privacy-policy /terms-conditions /refund-policy | 2026-12-02 | partial (draft) | written from how the site works, no invented numbers (no return window or warranty length); POLICIES_APPROVED=false in lib/data.ts shows a draft notice and noindex until the owner/lawyer approves; footer shows no trade licence/BIN yet |
| A01 | Admin /admin (login, dashboard, orders, quotes, messages, products) | 2026-12-02 | done | email+password login (scrypt hash, 7-day session cookie, 5 wrong tries = 10 min lock), orders with status change (cancel returns stock), quote/message status, product create/edit/hide; English only; no categories editor, no multi-user roles, no CSV export, no password-change screen |

Harder than expected: the real catalogue is 572 products with duplicate categories; importing it needs a clean-up pass first (see seo-plan.md). Next.js 15 needed TypeScript 5 (TS 7 unsupported) and an explicit webpack alias for `@/`.
Verified: production build passes; /en, /bn, filters, sort, product page, quote API (200 valid, 422 invalid), robots.txt, sitemap.xml; no console errors. Not verified: keyboard-only pass, 390px layout screenshots, Lighthouse.

## Database step (2026-12-02)
Done: schema (categories, products, quotes, messages, orders, order_items), seed, async data layer in lib/data.ts, pages revalidate every 60 s so product edits show without a rebuild, report script.
Not done: admin screen to edit products and change order status (use SQL or the report script for now), backups, email/WhatsApp alerts, import of the real 572 products. SQLite needs a host with a persistent disk (VPS, Hostinger Node plan); serverless hosts need Postgres instead.

## Admin step (2026-12-02)
Create your login (PowerShell): `$env:ADMIN_PASSWORD = "a long password"; npm run admin:create -- you@example.com` (run again to reset the password). Then open /admin/login.
Verified in the browser with a temporary test admin (deleted afterwards): admin pages redirect to login when signed out; login; dashboard counts; cancel order restored stock; duplicate SKU refused; new product live on the public site at once. NOT verified: the 5-wrong-attempts lockout, mobile layout of the admin, HTTPS cookie flag in production.

## Import step (2026-12-02)
Imported the old admin's export (products_export_2026-12-01.csv, 572 rows) with `npm run import -- ../products_export_2026-12-01.csv [--dry-run]`. Report: import/import-report.md.
Result: 572 products, 10 categories (2 added: Consumables & test kits, Other equipment), old slugs kept so product links keep working; 5 slugs over 100 characters were shortened and the old link redirects (301); 1 product name (872 characters, a description pasted into the name) was cut to 160 with the full text moved into the description.
Stock: 14 products have a counted quantity; 558 had quantity 0 but "in stock" on the old site, so they are stored as NOT counted (stock empty): customers can order and availability is confirmed by phone. Set a number in the admin to start counting.
Not imported or not shown: image links are saved in the database (572, all on the old site's storage) but the site does not display them yet; SKU was empty for every product, so STI-0001... were generated; brand and model were not in the export; the specifications column was empty for every product; descriptions were converted from HTML to plain text (formatting lost, safe to display).
Category mapping is by rules on the old category and the product name (514 by old category, 45 by name, 13 unmatched to "Other equipment"). Review in the admin; re-running the import overwrites edits.

## Images step (2026-12-02)
Product photos are shown straight from the old site's storage (the links saved by the import). Plain <img> with alt text, lazy loading on lists, no referrer sent; if a picture fails to load the neutral placeholder appears instead. Also used for the product page social-share image (og:image) and the Product schema image.
Risk: these links point at the OLD site's storage (a Supabase bucket). If the old site or that storage is switched off, every photo disappears. Fix before switching it off: download the 572 images (needs the owner's go-ahead) and serve them from this project or your own storage.
Checked: list page 25 of 28 pictures loaded after scrolling, 0 broken; product page picture, og:image and schema image present. Not checked: all 572 individually, mobile layout, page speed with real photo sizes (the originals may be large; no resizing yet).

## Alerts step (2026-12-02)
New order, quote request and message now trigger an alert (sent after the customer's page has already answered, so the customer never waits). Channels, each switched on in `site/.env.local` (guide inside `site/.env.example`): Telegram bot, email (SMTP) and a webhook (for WhatsApp services, Zapier, Make). Secrets are never shown in the admin or in error logs. Admin > Alerts shows which channels are set up, a "Send a test alert" button and the last 30 attempts. The dashboard warns when no channel is set up.
Safety: a failing channel never blocks an order (failures are logged); at most 20 alerts per type per 10 minutes, extra ones are held back (the order/quote itself is still saved).
Verified with a local fake receiver: order, quote, message and test alerts all arrived on the Telegram and webhook channels with the right text and admin link; the email channel (pointed at a closed port on purpose) failed cleanly with a readable error in the log; flood test of 25 quotes sent 20 alerts and held back the rest, all 25 quotes saved.
NOT verified: real Telegram, real email server, WhatsApp (needs your own bot token / mailbox / service account). The test settings and test data were removed.

## Logo and back-to-top (2026-12-02)
Logo (your file, copied to site/public/logo.webp, 1772x861, 225 KB) is in the header, the footer (on a white pill so it reads on the dark green), the browser-tab/phone icon and the organisation schema. next/image serves a small optimised copy (about 128 px wide for the header).
Back-to-top: round floating button, appears after scrolling 500 px, smooth scroll (instant if the visitor prefers reduced motion), keyboard focus moves to the top of the page, label in English/Bangla, sits above the WhatsApp button (and above the mobile bottom bar).
Checked in the browser: logo loads in header and footer; button hidden at the top, visible after scrolling, click returns to the top. Not checked: mobile layout, the tab icon (a wide logo shrinks to an unreadable speck in a 16 px tab: a square version of the logo would be better).
