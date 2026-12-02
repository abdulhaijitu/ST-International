// Orders and quote requests typed in by staff (phone, WhatsApp or walk-in customers).
import { randomInt } from "node:crypto";
import { db, tx } from "./db";
import { LEAD_STATUSES, ORDER_STATUSES } from "./admin";

export const PAYMENTS = { cod: "Cash on delivery", bank: "Bank transfer", mobile: "bKash / Nagad", invoice: "Invoice / PO", cash: "Cash (paid)" } as const;
export const paymentLabel = (p: string) => (PAYMENTS as Record<string, string>)[p] ?? p;

export type ManualLine = { slug: string; qty: number; unit: number };
export type ManualOrder = { name: string; phone: string; email: string; address: string; district: string; note: string; payment: string; status: string };

const PHONE = /^[+\d][\d\s-]{6,}$/;

// The unit price is whatever staff agreed with the customer, so it can differ from the website price
// and quote-only products can be sold. Stock is checked and reduced in the same transaction.
export function placeManualOrder(c: ManualOrder, lines: ManualLine[], by: string): { ok: true; id: number } | { ok: false; error: string } {
  if (!c.name.trim()) return { ok: false, error: "Enter the customer's name." };
  if (!PHONE.test(c.phone.trim())) return { ok: false, error: "Enter a valid phone number." };
  if (!(c.payment in PAYMENTS)) return { ok: false, error: "Choose a payment method." };
  if (!(ORDER_STATUSES as readonly string[]).includes(c.status) || c.status === "cancelled") return { ok: false, error: "Choose a status." };
  if (lines.length === 0) return { ok: false, error: "Add at least one product." };
  if (lines.length > 50) return { ok: false, error: "An order can have at most 50 lines." };
  return tx((d) => {
    const items: { slug: string; name: string; sku: string; unit: number; qty: number }[] = [];
    for (const l of lines) {
      const p = d.prepare("SELECT slug,name,sku,stock FROM products WHERE slug = ?").get(String(l.slug)) as { slug: string; name: string; sku: string; stock: number | null } | undefined;
      if (!p) return { ok: false, error: "One of the products no longer exists. Remove it and try again." } as const;
      if (!Number.isInteger(l.qty) || l.qty < 1 || l.qty > 9999) return { ok: false, error: `Quantity for “${p.name}” must be a whole number from 1 to 9999.` } as const;
      if (!Number.isInteger(l.unit) || l.unit < 0 || l.unit > 100_000_000) return { ok: false, error: `Enter the unit price for “${p.name}” (whole taka).` } as const;
      const already = items.filter((i) => i.slug === p.slug).reduce((a, i) => a + i.qty, 0);
      if (p.stock != null && l.qty + already > p.stock) return { ok: false, error: `Only ${p.stock} of “${p.name}” in stock.` } as const;
      items.push({ slug: p.slug, name: p.name, sku: p.sku, unit: l.unit, qty: l.qty });
    }
    const subtotal = items.reduce((a, i) => a + i.unit * i.qty, 0);
    const now = new Date();
    const day = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    let orderNo = "";
    for (let i = 0; i < 20 && !orderNo; i++) {
      const cand = `STI-${day}-${randomInt(1000, 9999)}`;
      if (!d.prepare("SELECT 1 FROM orders WHERE order_no = ?").get(cand)) orderNo = cand;
    }
    if (!orderNo) return { ok: false, error: "Could not make an order number. Try again." } as const;
    const o = d.prepare("INSERT INTO orders (order_no,name,phone,email,address,district,note,subtotal,payment,status,lang,source,created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,'admin',?)")
      .run(orderNo, c.name.trim().slice(0, 200), c.phone.trim().slice(0, 40), c.email.trim().slice(0, 200) || null, c.address.trim().slice(0, 500), c.district.trim().slice(0, 100), c.note.trim().slice(0, 1000) || null, subtotal, c.payment, c.status, "en", by);
    const id = Number(o.lastInsertRowid);
    const ins = d.prepare("INSERT INTO order_items (order_id,slug,name,sku,unit,qty) VALUES (?,?,?,?,?,?)");
    const dec = d.prepare("UPDATE products SET stock = stock - ? WHERE slug = ? AND stock IS NOT NULL");
    for (const i of items) { ins.run(id, i.slug, i.name, i.sku, i.unit, i.qty); dec.run(i.qty, i.slug); }
    return { ok: true, id } as const;
  });
}

export function addManualQuote(q: { item: string; org: string; phone: string; email: string; note: string; status: string }, by: string): { ok: true } | { ok: false; error: string } {
  if (!q.item.trim()) return { ok: false, error: "Write what the customer needs." };
  if (!q.org.trim()) return { ok: false, error: "Enter the customer or institution name." };
  if (!PHONE.test(q.phone.trim())) return { ok: false, error: "Enter a valid phone number." };
  const status = (LEAD_STATUSES as readonly string[]).includes(q.status) ? q.status : "new";
  db().prepare("INSERT INTO quotes (item,org,phone,email,note,lang,status,source,created_by) VALUES (?,?,?,?,?,?,?,'admin',?)")
    .run(q.item.trim().slice(0, 500), q.org.trim().slice(0, 200), q.phone.trim().slice(0, 40), q.email.trim().slice(0, 200) || null, q.note.trim().slice(0, 3000) || null, "en", status, by);
  return { ok: true };
}
