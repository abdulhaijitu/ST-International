# SEO plan: stinternationalbd.com

Evidence: public pages, robots.txt, and the admin "SEO Health" and "UX Insights" screens (read-only, user's own session).
Baseline: SEO score 25%. Product SEO 0/572. Category SEO 0/119. 122 critical issues, mostly duplicate titles (a product and a category share one name).

## What the mockups already do
`replica/mockup/index.html` and `product.html` carry: unique title and meta description, canonical, hreflang (en, bn, x-default), Open Graph and Twitter tags, JSON-LD (Organization and WebSite on home; Product and BreadcrumbList on the product page), one h1 and a clean h2/h3 order, `<main>` and a skip link, and one real heading per section. English is the default language, Bangla the second.
Placeholders to replace: image URLs, og image, brand, SKU, description text, search URL.

## Priority 1: fix first (week 1-2)
1. Rendering. Inner pages are filled in by JavaScript; plain text extraction of /products returned nothing. Serve real HTML from the server (SSR or prerender) for home, category, product pages. Verify with Search Console "URL Inspection > View crawled page".
2. Duplicate titles. Stop creating a category for every product. Merge to about 8 parents with sub-categories. Then 301 redirect the old category URLs (they have leading/trailing dashes, e.g. `/category/-meters-and-timers-`) to the new ones.
3. Product SEO fields. Use a template so 572 products are not hand-written: `{Product name} ({Model}) Price in Bangladesh | ST International`, under 60 characters. Description: first line of the spec plus "Request a quote", under 155 characters. Hand-write the top 50 products by quotes first.
4. One URL per language: `/en/...` and `/bn/...`, linked with hreflang on both sides (each page lists the other, plus x-default). The toggle should be a real link, not only a button.
5. Page titles that say what the page is. Home: "Laboratory & Industrial Equipment in Bangladesh". Product: name, model, price.

## Priority 2: content that ranks (week 2-6)
- Product pages need the real spec table, datasheet PDF, brand, model, warranty. Thin pages ("No specifications available") do not rank and do not convert.
- Brand pages (Merck, Casio, Cole-Parmer…) only for brands you are authorised to sell.
- Category pages with a short intro (80-150 words), buying guidance and an FAQ.
- Buying guides in English, then Bangla: "How to choose an autoclave", "pH meter vs TDS meter", "Analytical vs precision balance". These target the questions buyers search.
- Fix the home claims so the numbers match the catalogue (572 products vs "5000+"). Search engines and buyers both lose trust on mismatches.

## Priority 3: technical (week 3-6)
- Product schema on every product page with price, currency BDT, availability. Add `aggregateRating` only when you hold real reviews.
- XML sitemap split by type (products, categories, pages) with `lastmod`; include hreflang alternates. Keep the daily resubmit.
- robots.txt: remove `Crawl-delay` (Google ignores it), keep disallow for admin, cart, account, checkout.
- Image `alt` text in the product name plus model; compress to WebP; set width and height to avoid layout shift; lazy-load below the fold only.
- Faceted URLs (`?sort=`, price filters, `?page=`): canonical to the clean category, `noindex` for filter combinations.
- Core Web Vitals: test on mobile (4G) in PageSpeed Insights. Only 6 of 70 sessions are mobile today, which may itself be a speed signal worth checking.
- Redirect `www`/`http` variants to one canonical host; confirm HTTPS only.

## Priority 4: local and off-site
- Google Business Profile for the Hatkhola, Dhaka address with the same name, phone and hours as the site footer.
- Real social profile links (current ones point to `#`).
- Listings: relevant Bangladeshi B2B directories, supplier lists of universities and labs where you are truly registered.
- Reviews from real buyers, collected after delivery, with permission.

## Keywords to start with (verify volumes in your SEO tool before committing)
English: lab equipment Bangladesh, laboratory equipment supplier in Dhaka, autoclave price in Bangladesh, analytical balance price in Bangladesh, pH meter price in Bangladesh, water quality meter Bangladesh, soil testing equipment Bangladesh.
Bangla: ল্যাব যন্ত্রপাতি, ল্যাবরেটরি ইকুইপমেন্ট ঢাকা, অটোক্লেভ দাম, পিএইচ মিটার দাম.
These are search ideas, not measured volumes.

## How to measure
Search Console (coverage, queries, pages), the admin SEO Health score (target 80%+), quote requests per week (B2B conversions), organic sessions. Check monthly; expect weeks, not days.

## Do not do
Fake testimonials or review schema, keyword-stuffed titles, copying manufacturer text word for word (write your own summary plus the datasheet), buying links.
