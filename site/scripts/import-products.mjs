// Imports the product export from the old admin.
//   Dry run (changes nothing):  node scripts/import-products.mjs ../products_export_2026-12-01.csv --dry-run
//   Real import:                node scripts/import-products.mjs ../products_export_2026-12-01.csv
// Safe to run again: products are matched by their web address (slug) and updated, never duplicated.
// Re-running overwrites edits you made in the admin to imported products, so import once, then edit.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { openDatabase } from "../lib/schema.mjs";

const file = process.argv[2];
const dry = process.argv.includes("--dry-run");
if (!file) { console.error("Usage: node scripts/import-products.mjs <file.csv> [--dry-run]"); process.exit(1); }

// ---------- CSV (handles quoted fields with commas and line breaks) ----------
function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
    else if (c !== "\r") f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  const head = rows.shift().map((h) => h.replace(/^﻿/, "").trim());
  return rows.filter((r) => r.some((x) => x.trim() !== "")).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

// ---------- HTML to safe plain text ----------
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", deg: "°", times: "×", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", micro: "µ", plusmn: "±" };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === "#") { const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ""; }
  return ENT[e.toLowerCase()] ?? m;
});
function htmlToText(html) {
  return decode(
    html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
      .replace(/<\s*br\s*\/?>/gi, "\n").replace(/<\/(p|div|h[1-6]|tr|table|ul|ol)>/gi, "\n\n").replace(/<li[^>]*>/gi, "\n• ").replace(/<\/(td|th)>/gi, " | ")
      .replace(/<[^>]+>/g, ""))
    .replace(/[ \t ]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

// ---------- category mapping: old slug + product name -> one of the new categories ----------
const W = (w) => `(?<![a-z0-9])(?:${w})(?![a-z0-9])`; // whole-word match without backslash-b
const rules = [
  ["other", new RegExp(`medical|surgical|syringe|blood-pressure|vaccine|scissor|chiller|ice-box|${W("chair")}|germs-killer|cleaning-item|nitrifying|microbe-lift`)],
  ["textile-lab", /gsm|textile|fabric|yarn|cotton-moisture/],
  ["civil-soil-testing", new RegExp(`civil|concrete|cylinder-mold|gang-mold|${W("acv")}|cube-mold|slump|marshall|sieve|vicat`)],
  ["weighing", new RegExp(`balance|weighing|${W("scale")}|personal-scale|hanging-scale|kitchen-scale`)],
  ["water-soil-testing", new RegExp(`soil|${W("tds")}|salinity|water-quality|water-tasting|conductivity|multi-para|${W("ph-meter")}|ph-pen|ph-tester|dissolved-oxygen|${W("do-meter")}|turbidity|${W("ec-meter")}|pocket-ph`)],
  ["safety", new RegExp(`safety|first-aid|spill|extinguisher|helmet|glove|goggle|mask|${W("ppe")}`)],
  ["consumables-test-kits", /test-kit|filter-paper|test-paper|ph-paper|paper-strip|color-guide|buffer-solution|consumable|litmus|indicator/],
  // clearly instruments: checked before glassware so "flask shaker" is not taken for a flask
  ["lab-equipment", /autoclave|refr?actometer|melting|oven|water-bath|centrifuge|furnace|shaker|mixer|rotator|microscope|incubator|stirrer|hot-plate|viscomet|viscosity|multimeter|laser-distance|hardness|imhoff|hydrometer/],
  ["glass-plasticware", new RegExp(`glassware|plasticware|glass-|cuvette|beaker|flask|burette|pipette|test-tube|petri|cylinder(?!-mold)|funnel|bottle|vial`)],
  ["education-kits", /physics|biology|chemistry|education|artificial-model|skeleton|human-|anatomy|discharge-tube|magnif/],
  ["lab-equipment", /electronic|lab-equipment|accessories|milk-testing|moisture|temperature|thermometer|hygrometer|stop-?watch|timer|meters-and-timers|bunsen|lab-light|laboratory-light|color-light|psychrometer|probe/],
];
function mapCategory(oldSlug, name) {
  const slugText = (oldSlug || "").toLowerCase();
  const nameText = (name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  // the old category usually decides; the name is used when the old category is empty or is itself a product name
  for (const [cat, re] of rules) if (re.test(slugText)) return { cat, by: "category" };
  for (const [cat, re] of rules) if (re.test(nameText)) return { cat, by: "name" };
  return { cat: "other", by: "none" };
}

// ---------- read and convert ----------
const raw = parseCsv(readFileSync(file, "utf8"));
const int = (v) => { const t = String(v ?? "").trim(); return /^\d+$/.test(t) ? Number(t) : null; };
const SLUG_MAX = 100, NAME_MAX = 160;
const cut = (s, max) => (s.length <= max ? s : (s.slice(0, max).replace(/[-\s][^-\s]*$/, "") || s.slice(0, max)));
const out = []; const redirects = []; const taken = new Set(); const notes = { longSlug: [], longName: [], noPrice: [], droppedCompare: [], other: [], untracked: 0, tracked: 0, soldOut: 0 };
raw.forEach((r, i) => {
  let name = r.name.trim();
  const oldSlug = r.slug.trim();
  let slug = oldSlug;
  if (!name || !slug) { notes.skipped = (notes.skipped ?? 0) + 1; return; }
  // very long addresses break file systems and look bad in search results: shorten, and redirect the old one
  if (slug.length > SLUG_MAX) {
    let s = cut(slug, SLUG_MAX), k = 2;
    while (taken.has(s) || raw.some((x) => x.slug.trim() === s)) s = `${cut(slug, SLUG_MAX - 3)}-${k++}`;
    redirects.push([oldSlug, s]); notes.longSlug.push(`${oldSlug.slice(0, 60)}... -> ${s}`); slug = s;
  }
  taken.add(slug);
  const fullName = name;
  if (name.length > NAME_MAX) { name = cut(name, NAME_MAX); notes.longName.push(name); }
  let price = int(r.price); if (price === 0) price = null;
  let compare = int(r.compare_price);
  if (compare != null && (price == null || compare < price)) { if (compare) notes.droppedCompare.push(name); compare = null; }
  if (price == null) notes.noPrice.push(name);
  const qty = int(r.stock_quantity) ?? 0;
  const inStock = String(r.in_stock).toUpperCase() === "TRUE";
  let stock;
  if (!inStock) { stock = 0; notes.soldOut++; } else if (qty > 0) { stock = qty; notes.tracked++; } else { stock = null; notes.untracked++; }
  let description = htmlToText(r.description || "");
  if (fullName !== name) description = `${fullName}

${description}`.trim();
  const short = htmlToText(r.short_description || "");
  const summary = (short || description.split("\n")[0] || "").slice(0, 200);
  let specs = [];
  try { const o = JSON.parse(r.specifications || "{}"); specs = Array.isArray(o) ? o : Object.entries(o).map(([k, v]) => [k, String(v)]); } catch {}
  const m = mapCategory(r.category_slug, name);
  if (m.cat === "other") notes.other.push(`${name}  [old category: ${r.category_slug || "(none)"}]`);
  out.push({ slug, name, sku: r.sku.trim() || null, category: m.cat, by: m.by, oldCat: r.category_slug, price, compare, stock, summary, description, specs: JSON.stringify(specs),
    featured: String(r.is_featured).toUpperCase() === "TRUE" ? 1 : 0, active: String(r.is_active).toUpperCase() === "FALSE" ? 0 : 1, image: r.image_url.trim() || null, order: i });
});

// ---------- report ----------
const byCat = {}; out.forEach((p) => (byCat[p.category] = (byCat[p.category] ?? 0) + 1));
const mapByName = out.filter((p) => p.by === "name").length;
console.log(`${dry ? "DRY RUN (nothing written)" : "IMPORT"}: ${raw.length} rows read, ${out.length} products ready${notes.skipped ? `, ${notes.skipped} skipped (no name or slug)` : ""}`);
console.log("\nNew category            products");
Object.entries(byCat).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`  ${k.padEnd(22)} ${v}`));
console.log(`\nCategory chosen from the old category: ${out.length - mapByName - byCat.other || 0}; from the product name: ${mapByName}; unmatched (went to "other"): ${byCat.other ?? 0}`);
console.log(`Stock: ${notes.tracked} with a counted quantity, ${notes.untracked} not counted (availability confirmed by phone), ${notes.soldOut} sold out`);
console.log(`Price: ${notes.noPrice.length} without a price (quote only). Old price ignored for ${notes.droppedCompare.length} (lower than price).`);
const withImg = out.filter((p) => p.image).length;
console.log(`Addresses shortened: ${notes.longSlug.length} (old links redirect). Names shortened: ${notes.longName.length}.`);
console.log(`Images: ${withImg} image links saved in the database (not shown on the site yet).`);

// Old category address -> the new category it maps to (most common choice among its products).
// The website uses this file to redirect old /category/... links, so Google keeps the old ranking.
{
  const votes = {};
  for (const p of out) if (p.oldCat) { votes[p.oldCat] ??= {}; votes[p.oldCat][p.category] = (votes[p.oldCat][p.category] ?? 0) + 1; }
  const map = Object.fromEntries(Object.entries(votes).sort().map(([k, v]) => [k, Object.entries(v).sort((a, b) => b[1] - a[1])[0][0]]));
  writeFileSync("data/category-redirects.json", JSON.stringify(map, null, 1));
}
mkdirSync("../import", { recursive: true });
const rep = [`# Import report (${dry ? "dry run" : "imported"})`, "", `Rows: ${raw.length}. Products: ${out.length}.`, "", "## Products by new category", ...Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`),
  "", `## Went to "other" (${notes.other.length}). Check these and move them in the admin`, ...notes.other.map((x) => `- ${x}`),
  "", `## Shortened addresses: the old link redirects to the new one (${notes.longSlug.length})`, ...notes.longSlug.map((x) => `- ${x}`),
  "", `## Names shortened to ${NAME_MAX} characters (full text kept at the start of the description)`, ...notes.longName.map((x) => `- ${x}`),
  "", `## No price: quote only (${notes.noPrice.length})`, ...notes.noPrice.map((x) => `- ${x}`),
  "", "## Old category to new category (every old category, with how many products)", ...Object.entries(out.reduce((a, p) => { const k = `${p.oldCat || "(none)"} -> ${p.category}`; a[k] = (a[k] ?? 0) + 1; return a; }, {})).sort().map(([k, v]) => `- ${k}: ${v}`)].join("\n");
writeFileSync("../import/import-report.md", rep);
console.log("\nFull report: import/import-report.md");
if (dry) process.exit(0);

// ---------- write ----------
const db = openDatabase(process.env.DATABASE_PATH || path.join(process.cwd(), "data", "st.db"));
const cats = JSON.parse(readFileSync("data/categories.json", "utf8"));
db.exec("BEGIN IMMEDIATE");
try {
  const ci = db.prepare("INSERT OR IGNORE INTO categories (slug,en,bn,hint,sort) VALUES (?,?,?,?,?)");
  cats.forEach((c, i) => ci.run(c.slug, c.en, c.bn, c.hint, i));

  // the 12 sample products are replaced by the real ones (hidden instead of deleted if an order used them)
  const samples = JSON.parse(readFileSync("data/products.json", "utf8")).map((p) => p.slug).filter((s) => !out.some((p) => p.slug === s));
  let removed = 0, hidden = 0;
  for (const s of samples) {
    const used = db.prepare("SELECT 1 FROM order_items WHERE slug = ?").get(s);
    if (used) { db.prepare("UPDATE products SET active = 0 WHERE slug = ?").run(s); hidden++; }
    else { removed += Number(db.prepare("DELETE FROM products WHERE slug = ?").run(s).changes); }
  }

  const rd = db.prepare("INSERT INTO slug_redirects (old_slug, slug) VALUES (?, ?) ON CONFLICT(old_slug) DO UPDATE SET slug = excluded.slug");
  redirects.forEach(([o, n]) => rd.run(o, n));
  const existing = db.prepare("SELECT sku FROM products WHERE slug = ?");
  const used = new Set(db.prepare("SELECT sku FROM products").all().map((r) => r.sku));
  let n = 0; const nextSku = () => { let s; do { s = `STI-${String(++n).padStart(4, "0")}`; } while (used.has(s)); used.add(s); return s; };
  const ins = db.prepare(`INSERT INTO products (slug,name,sku,category,price,compare_price,stock,summary,description,specs,featured,image_url,active)
                          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
                          ON CONFLICT(slug) DO UPDATE SET name=excluded.name, category=excluded.category, price=excluded.price, compare_price=excluded.compare_price,
                            stock=excluded.stock, summary=excluded.summary, description=excluded.description, specs=excluded.specs, featured=excluded.featured, image_url=excluded.image_url, active=excluded.active`);
  let added = 0, updated = 0;
  for (const p of out) {
    const had = existing.get(p.slug);
    const sku = p.sku && !used.has(p.sku) ? (used.add(p.sku), p.sku) : had ? had.sku : nextSku();
    ins.run(p.slug, p.name, sku, p.category, p.price, p.compare, p.stock, p.summary, p.description, p.specs, p.featured, p.image, p.active);
    had ? updated++ : added++;
  }
  db.exec("COMMIT");
  console.log(`\nDone: ${added} added, ${updated} updated. Sample products: ${removed} removed, ${hidden} hidden.`);
} catch (e) {
  db.exec("ROLLBACK");
  console.error("Import failed, nothing was changed:", e.message);
  process.exit(1);
}
