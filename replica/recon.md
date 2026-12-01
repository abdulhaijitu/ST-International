# Recon map: stinternationalbd.com

Scope: public pages only, read at human speed in the user's own browser. No login, no scraping, no JS bundles read. Web, B2B + retail catalogue with quote flow, Bangladesh market.
Core loop: find a product -> add to cart (small items) or request a quote (institutional / expensive items) -> WhatsApp/phone follow-up.

## Sources
| source | url |
| --- | --- |
| Home | https://stinternationalbd.com/ |
| Catalogue | https://stinternationalbd.com/products |
| Product page (sample) | https://stinternationalbd.com/product/digital-autoclave-dgs-280b |
| Categories | https://stinternationalbd.com/categories |
| Quote form | https://stinternationalbd.com/request-quote |
| About / Contact | /about, /contact (opened, not analysed in detail) |
| robots.txt | https://stinternationalbd.com/robots.txt |

## Screens
| ID | screen | route | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Home | / | pitch + entry | top bar, search, mega-category button, 4-slide hero, trust strip, categories, featured products, advantages, client logos, testimonials, stats | filled |
| S02 | All products | /products | browse 572 products | category sidebar, price filter, in-stock filter, grid/list toggle, sort, per-page, compare, wishlist | filled, images lazy/blank at first paint |
| S03 | Category | /category/:slug | filtered list | same as S02 | not inspected |
| S04 | Categories index | /categories | all categories | 3 groups + "Other" | filled |
| S05 | Product | /product/:slug | decide + buy/quote | breadcrumb, gallery, price, stock, qty, Add to Cart, Get Quote, tabs Specifications/Description, related | "No specifications available" seen on a flagship product |
| S06 | Request quote | /request-quote?product= | B2B lead | form (prefilled by product) | not inspected |
| S07 | Cart / Wishlist / Account | /cart /wishlist /account | commerce | - | not inspected |
| S08 | About, Contact, Privacy, Terms, Refund | static | trust | - | not inspected |

## Flows
- F01 Retail buy: S01/S02 -> S05 -> cart -> checkout. Clicks: about 4 to cart.
- F02 Institutional quote: S05 -> Get Quote (product prefilled) -> S06 -> submit. 2 clicks. This is the best part of the site.
- F03 Chat: floating WhatsApp / Call / Email on every page.
- F04 Language switch EN/BN in header.

## Data model (inferred, medium confidence)
Product(id, slug, name, price, compare_at_price, stock_qty, category_id, images, specs, description) | Category(id, slug, parent_id, count) | Quote(product, contact fields) | Cart/Wishlist/Compare | User.
No Brand, SKU, Datasheet or Warranty fields are visible. That is a gap, not a guess.

## Cannot be cloned
Real client relationships and testimonials, brand distributor agreements (Merck, Casio, Cole-Parmer), the product photography and copy the company owns.

## Size
M. About 8 screens, 4 flows, 6 entities. Hard parts: category and data cleanup (572 products), BD payments (bKash, Nagad, SSLCommerz), server-side rendering for SEO.

## Addendum: admin panel (user's own logged-in session, read-only, nothing changed)
Admin routes: /admin, products, categories, orders, quotes, logos, testimonials, company-profile, page-seo, seo-health, og-preview, ux-insights, users, roles. Super Admin role, EN/BN, dark mode, command search.
Dashboard (at time of visit): 572 products, 6 B2C orders (mostly cancelled in the visible rows), 20 quote requests (1 pending), revenue about 82k BDT total.
SEO Health: overall 25%. Product SEO coverage 0/572, category SEO coverage 0/119, page SEO 9/9. 122 critical issues, mostly "duplicate title" where each product and its same-named category collide.
UX Insights (last 7 days): 70 sessions (60 desktop, 6 mobile, 4 tablet), 248 events, 7 add-to-cart, 0 checkouts, hero slider 0 CTA clicks (slide 1: 38 views).
Categories: 29 parent categories; sub-categories include duplicates (Physics Lab Materials twice, one with dashed slug); no category images ("No img").
Testimonials: 5 entries, all 5 stars, all active, managed from admin (so content is editable, not hard-coded).
Admin products list: skeleton still loading at capture; not inspected.
