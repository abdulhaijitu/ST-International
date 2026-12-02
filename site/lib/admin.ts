import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, tx } from "./db";
import { can, type Perm } from "./roles";

// ---------- passwords and sessions ----------
export function hashPassword(pw: string): string {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("hex")}$${scryptSync(pw, salt, 64).toString("hex")}`;
}
function verifyPassword(pw: string, stored: string): boolean {
  const [alg, saltHex, hashHex] = stored.split("$");
  if (alg !== "scrypt" || !saltHex || !hashHex) return false;
  const want = Buffer.from(hashHex, "hex");
  const got = scryptSync(pw, Buffer.from(saltHex, "hex"), 64);
  return want.length === got.length && timingSafeEqual(want, got);
}
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const COOKIE = "st_admin";
const SESSION_DAYS = 7;

// Failed-login limiter (in memory: resets on restart, fine for one small server).
const g = globalThis as unknown as { __fails?: Map<string, { n: number; until: number }> };
const fails = (g.__fails ??= new Map());
export function lockedOut(key: string) { const f = fails.get(key); return !!f && f.until > Date.now() && f.n >= 5; }

export async function login(email: string, password: string, key: string): Promise<"ok" | "bad" | "locked"> {
  if (lockedOut(key)) return "locked";
  const u = db().prepare("SELECT id, pass_hash FROM admin_users WHERE email = ? AND active = 1").get(email.trim().toLowerCase()) as { id: number; pass_hash: string } | undefined;
  // always run a hash so timing does not reveal whether the email exists
  const ok = u ? verifyPassword(password, u.pass_hash) : (verifyPassword(password, "scrypt$00$00"), false);
  if (!ok || !u) {
    const f = fails.get(key) ?? { n: 0, until: 0 };
    fails.set(key, { n: f.n + 1, until: Date.now() + 10 * 60_000 });
    return "bad";
  }
  fails.delete(key);
  const token = randomBytes(32).toString("hex");
  const exp = new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString();
  db().prepare("DELETE FROM admin_sessions WHERE expires_at < ?").run(new Date().toISOString());
  db().prepare("INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?,?,?)").run(sha(token), u.id, exp);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/admin", maxAge: SESSION_DAYS * 86_400 });
  return "ok";
}
export async function logout() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) db().prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(sha(t));
  c.delete({ name: COOKIE, path: "/admin" });
}
export type Admin = { id: number; email: string; name: string; role: string };
export async function currentAdmin(): Promise<Admin | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const r = db().prepare("SELECT u.id, u.email, u.name, u.role FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? AND u.active = 1").get(sha(t), new Date().toISOString()) as Admin | undefined;
  return r ?? null;
}
export async function requireAdmin() {
  const a = await currentAdmin();
  if (!a) redirect("/admin/login");
  return a;
}

// Use on every admin page and in every action: signed in AND allowed. The role is read from the
// database on each request, so a role change or a switched-off login takes effect at once.
export async function requirePerm(perm: Perm) {
  const a = await requireAdmin();
  if (!can(a.role, perm)) redirect("/admin?denied=1");
  return a;
}

// ---------- statuses ----------
export const ORDER_STATUSES = ["new", "confirmed", "dispatched", "delivered", "cancelled"] as const;
export const LEAD_STATUSES = ["new", "contacted", "quoted", "closed"] as const;

// ---------- queries ----------
const one = <T,>(sql: string, ...a: (string | number)[]) => db().prepare(sql).get(...a) as T | undefined;
const all = <T,>(sql: string, ...a: (string | number)[]) => db().prepare(sql).all(...a) as T[];

export type OrderRow = { id: number; order_no: string; created_at: string; status: string; name: string; phone: string; email: string | null; address: string; district: string; note: string | null; subtotal: number; payment: string; source: string; created_by: string | null };
export type ItemRow = { slug: string; name: string; sku: string; unit: number; qty: number };

export function dashboard() {
  const n = (sql: string) => (one<{ n: number }>(sql)?.n ?? 0);
  return {
    newOrders: n("SELECT COUNT(*) n FROM orders WHERE status = 'new'"),
    newQuotes: n("SELECT COUNT(*) n FROM quotes WHERE status = 'new'"),
    newMessages: n("SELECT COUNT(*) n FROM messages WHERE status = 'new'"),
    lowStock: all<{ sku: string; name: string; stock: number; slug: string }>("SELECT sku,name,stock,slug FROM products WHERE active = 1 AND stock IS NOT NULL AND stock <= 3 ORDER BY stock, name LIMIT 10"),
    recent: all<OrderRow>("SELECT * FROM orders ORDER BY id DESC LIMIT 5"),
    revenue: n("SELECT COALESCE(SUM(subtotal),0) n FROM orders WHERE status IN ('confirmed','dispatched','delivered')"),
  };
}
export const listOrders = (status?: string) =>
  status && (ORDER_STATUSES as readonly string[]).includes(status)
    ? all<OrderRow>("SELECT * FROM orders WHERE status = ? ORDER BY id DESC LIMIT 200", status)
    : all<OrderRow>("SELECT * FROM orders ORDER BY id DESC LIMIT 200");
export const getOrder = (id: number) => {
  const o = one<OrderRow>("SELECT * FROM orders WHERE id = ?", id);
  return o ? { o, items: all<ItemRow>("SELECT slug,name,sku,unit,qty FROM order_items WHERE order_id = ?", id) } : undefined;
};
// Cancelling puts the stock back. A cancelled order cannot be reopened (place a new order instead).
export function setOrderStatus(id: number, status: string): "ok" | "invalid" | "closed" {
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return "invalid";
  return tx((d) => {
    const o = d.prepare("SELECT status FROM orders WHERE id = ?").get(id) as { status: string } | undefined;
    if (!o) return "invalid" as const;
    if (o.status === "cancelled") return o.status === status ? ("ok" as const) : ("closed" as const);
    if (status === "cancelled") {
      const items = d.prepare("SELECT slug, qty FROM order_items WHERE order_id = ?").all(id) as { slug: string; qty: number }[];
      const up = d.prepare("UPDATE products SET stock = stock + ? WHERE slug = ?");
      for (const i of items) up.run(i.qty, i.slug);
    }
    d.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
    return "ok" as const;
  });
}
export type QuoteRow = { id: number; created_at: string; status: string; item: string; org: string; phone: string; email: string | null; note: string | null; lang: string | null; source: string; created_by: string | null };
export type MessageRow = { id: number; created_at: string; status: string; name: string; phone: string; email: string | null; message: string; lang: string | null };
export const listQuotes = () => all<QuoteRow>("SELECT * FROM quotes ORDER BY id DESC LIMIT 200");
export const listMessages = () => all<MessageRow>("SELECT * FROM messages ORDER BY id DESC LIMIT 200");
export function setLeadStatus(table: "quotes" | "messages", id: number, status: string) {
  if (!(LEAD_STATUSES as readonly string[]).includes(status)) return;
  db().prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).run(status, id);
}

export type AdminProduct = { slug: string; name: string; brand: string | null; model: string | null; sku: string; category: string; price: number | null; compare_price: number | null; stock: number | null; summary: string; description: string; featured: number; specs: string; active: number; image_url: string | null };
export const adminProducts = (q?: string) => {
  const like = `%${(q ?? "").trim()}%`;
  return all<AdminProduct>("SELECT * FROM products WHERE name LIKE ? OR sku LIKE ? OR COALESCE(brand,'') LIKE ? OR COALESCE(model,'') LIKE ? ORDER BY rowid DESC LIMIT 200", like, like, like, like);
};
export const adminProduct = (slug: string) => one<AdminProduct>("SELECT * FROM products WHERE slug = ?", slug);
export const adminCategories = () => all<{ slug: string; en: string }>("SELECT slug, en FROM categories ORDER BY sort, slug");

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "product";
export type ProductInput = { name: string; brand: string; model: string; sku: string; category: string; price: string; comparePrice: string; stock: string; summary: string; description: string; specs: string; active: boolean; featured: boolean; imageUrl: string };
const intOrNull = (v: string) => { const t = v.trim(); if (t === "") return null; const n = Number(t); return Number.isInteger(n) && n >= 0 ? n : NaN; };

export function saveProduct(input: ProductInput, slug?: string): { ok: true; slug: string } | { ok: false; error: string } {
  const name = input.name.trim(), sku = input.sku.trim();
  if (!name || !sku) return { ok: false, error: "Name and SKU are required." };
  const price = intOrNull(input.price), compare = intOrNull(input.comparePrice), stock = intOrNull(input.stock);
  if (Number.isNaN(price) || Number.isNaN(compare) || Number.isNaN(stock)) return { ok: false, error: "Price, old price and stock must be whole numbers (or empty)." };
  if (compare != null && price != null && compare < price) return { ok: false, error: "Compare price must not be lower than the price." };
  if (!one("SELECT 1 FROM categories WHERE slug = ?", input.category)) return { ok: false, error: "Choose a category." };
  const image = input.imageUrl.trim();
  if (image && !/^https:\/\/\S+$/.test(image)) return { ok: false, error: "The photo link must start with https://" };
  const specs = input.specs.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(":"); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, ""]; });
  try {
    return tx((d) => {
      if (slug) {
        d.prepare("UPDATE products SET name=?, brand=?, model=?, sku=?, category=?, price=?, compare_price=?, stock=?, summary=?, description=?, specs=?, active=?, featured=?, image_url=? WHERE slug=?")
          .run(name, input.brand.trim() || null, input.model.trim() || null, sku, input.category, price, compare, stock, input.summary.trim(), input.description.trim(), JSON.stringify(specs), input.active ? 1 : 0, input.featured ? 1 : 0, image || null, slug);
        return { ok: true as const, slug };
      }
      let s = slugify(name), n = 2;
      while (d.prepare("SELECT 1 FROM products WHERE slug = ?").get(s)) s = `${slugify(name)}-${n++}`;
      d.prepare("INSERT INTO products (slug,name,brand,model,sku,category,price,compare_price,stock,summary,description,specs,active,featured,image_url) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .run(s, name, input.brand.trim() || null, input.model.trim() || null, sku, input.category, price, compare, stock, input.summary.trim(), input.description.trim(), JSON.stringify(specs), input.active ? 1 : 0, input.featured ? 1 : 0, image || null);
      return { ok: true as const, slug: s };
    });
  } catch (e) {
    if (String((e as Error).message).includes("UNIQUE")) return { ok: false, error: "That SKU is already used by another product." };
    throw e;
  }
}
