import { randomInt } from "node:crypto";
import { db, tx } from "./db";
import { rankProducts } from "./search";

export type Product = {
  slug: string; name: string; brand?: string; model?: string; sku: string; category: string;
  price: number | null; comparePrice?: number;
  // null = stock is not tracked; the order is accepted and availability is confirmed by phone
  stock: number | null; summary: string; description: string; featured: boolean; imageUrl?: string; specs: string[][];
};
export type Category = { slug: string; en: string; bn: string; hint: string };

export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100";
export const PHONE = "01715-575665";
export const WHATSAPP = "8801715575665";
export const EMAIL = "info@stinternationalbd.com";
// Above this price the primary action is "Quote" instead of "Add to cart".
export const QUOTE_ABOVE = 50000;
// Set true only after the owner (and ideally a lawyer) has reviewed lib/policies.ts.
// While false, policy pages show a draft notice and are kept out of search results.
export const POLICIES_APPROVED = false;

type Row = { slug: string; name: string; brand: string | null; model: string | null; sku: string; category: string; price: number | null; compare_price: number | null; stock: number | null; summary: string; description: string; featured: number; image_url: string | null; specs: string };
const toProduct = (r: Row): Product => ({
  slug: r.slug, name: r.name, ...(r.brand ? { brand: r.brand } : {}), ...(r.model ? { model: r.model } : {}), sku: r.sku, category: r.category,
  price: r.price, ...(r.compare_price ? { comparePrice: r.compare_price } : {}), stock: r.stock, summary: r.summary, description: r.description ?? "", featured: !!r.featured, ...(r.image_url ? { imageUrl: r.image_url } : {}), specs: JSON.parse(r.specs || "[]"),
});

// Data layer (SQLite). Screens only call these functions.
export async function allProducts(): Promise<Product[]> {
  return (db().prepare("SELECT * FROM products WHERE active = 1 ORDER BY rowid").all() as Row[]).map(toProduct);
}
export async function allCategories(): Promise<Category[]> {
  return db().prepare("SELECT slug,en,bn,hint FROM categories ORDER BY sort, slug").all() as Category[];
}
export async function getProduct(slug: string): Promise<Product | undefined> {
  const r = db().prepare("SELECT * FROM products WHERE slug = ? AND active = 1").get(slug) as Row | undefined;
  return r ? toProduct(r) : undefined;
}
export async function redirectFor(slug: string): Promise<string | undefined> {
  return (db().prepare("SELECT slug FROM slug_redirects WHERE old_slug = ?").get(slug) as { slug: string } | undefined)?.slug;
}
export async function getCategory(slug: string): Promise<Category | undefined> {
  return db().prepare("SELECT slug,en,bn,hint FROM categories WHERE slug = ?").get(slug) as Category | undefined;
}

export type Query = { q?: string; cat?: string; min?: number; max?: number; stock?: boolean; sort?: string };
export async function searchProducts(f: Query): Promise<Product[]> {
  const q = f.q?.trim();
  // with a search term the list comes back best match first (see lib/search.ts)
  const base = q ? rankProducts(await allProducts(), await allCategories(), q) : await allProducts();
  let r = base.filter((p) => {
    if (f.cat && p.category !== f.cat) return false;
    if (f.min != null && (p.price ?? 0) < f.min) return false;
    if (f.max != null && (p.price ?? Infinity) > f.max) return false;
    if (f.stock && p.stock != null && p.stock <= 0) return false;
    return true;
  });
  if (f.sort === "low") r = [...r].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  if (f.sort === "high") r = [...r].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  return r;
}
export const needsQuote = (p: Product) => p.price == null || p.price >= QUOTE_ABOVE;
// in = counted in stock, confirm = not tracked (availability confirmed by phone), out = tracked and zero
export const availability = (p: Product): "in" | "confirm" | "out" => (p.stock == null ? "confirm" : p.stock > 0 ? "in" : "out");
export const canAddToCart = (p: Product) => p.price != null && p.price < QUOTE_ABOVE && availability(p) !== "out";

// ---- writes ----
export type QuoteIn = { item: string; org: string; phone: string; email: string; note: string; lang: string };
export async function saveQuote(q: QuoteIn) {
  return Number(db().prepare("INSERT INTO quotes (item,org,phone,email,note,lang) VALUES (?,?,?,?,?,?)").run(q.item, q.org, q.phone, q.email, q.note, q.lang).lastInsertRowid);
}
export type MessageIn = { name: string; phone: string; email: string; message: string; lang: string };
export async function saveMessage(m: MessageIn) {
  db().prepare("INSERT INTO messages (name,phone,email,message,lang) VALUES (?,?,?,?,?)").run(m.name, m.phone, m.email, m.message, m.lang);
}

export type Customer = { name: string; phone: string; email: string; address: string; district: string; note: string };
export type OrderResult = { ok: true; orderNo: string; subtotal: number } | { ok: false; error: "invalid" | "stock" };

// Prices and stock are read and checked inside one transaction, and stock is reduced in the same
// transaction, so two buyers cannot both take the last unit.
export async function placeOrder(c: Customer, lines: { slug: string; qty: number }[], lang: string): Promise<OrderResult> {
  if (lines.length === 0 || lines.length > 50) return { ok: false, error: "invalid" };
  return tx((d) => {
    const items: { slug: string; name: string; sku: string; unit: number; qty: number }[] = [];
    for (const l of lines) {
      const qty = Math.floor(Number(l.qty));
      const p = d.prepare("SELECT slug,name,sku,price,stock FROM products WHERE slug = ? AND active = 1").get(String(l.slug)) as { slug: string; name: string; sku: string; price: number | null; stock: number | null } | undefined;
      if (!p || p.price == null || !(qty >= 1 && qty <= 99)) return { ok: false, error: "invalid" } as const;
      if (p.stock != null && qty > p.stock) return { ok: false, error: "stock" } as const;
      items.push({ slug: p.slug, name: p.name, sku: p.sku, unit: p.price, qty });
    }
    const subtotal = items.reduce((a, i) => a + i.unit * i.qty, 0);
    const now = new Date();
    const day = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    let orderNo = "";
    for (let i = 0; i < 20 && !orderNo; i++) {
      const cand = `STI-${day}-${randomInt(1000, 9999)}`;
      if (!d.prepare("SELECT 1 FROM orders WHERE order_no = ?").get(cand)) orderNo = cand;
    }
    if (!orderNo) return { ok: false, error: "invalid" } as const;
    const o = d.prepare("INSERT INTO orders (order_no,name,phone,email,address,district,note,subtotal,payment,lang) VALUES (?,?,?,?,?,?,?,?,'cod',?)")
      .run(orderNo, c.name, c.phone, c.email, c.address, c.district, c.note, subtotal, lang);
    const ins = d.prepare("INSERT INTO order_items (order_id,slug,name,sku,unit,qty) VALUES (?,?,?,?,?,?)");
    const dec = d.prepare("UPDATE products SET stock = stock - ? WHERE slug = ? AND stock IS NOT NULL");
    for (const i of items) { ins.run(Number(o.lastInsertRowid), i.slug, i.name, i.sku, i.unit, i.qty); dec.run(i.qty, i.slug); }
    return { ok: true, orderNo, subtotal } as const;
  });
}
