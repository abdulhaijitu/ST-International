import { NextResponse, after } from "next/server";
import { placeOrder } from "@/lib/data";
import { alertOrder } from "@/lib/notify";

// Prices, stock and totals come from the database, never from the browser.
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "bad json" }, { status: 400 }); }
  const s = (k: string, max: number) => String(b[k] ?? "").trim().slice(0, max);
  const customer = { name: s("name", 200), phone: s("phone", 40), email: s("email", 200), address: s("address", 600), district: s("district", 100), note: s("note", 1000) };
  if (!customer.name || !customer.address || !customer.district || !/^[+\d][\d\s-]{6,}$/.test(customer.phone))
    return NextResponse.json({ error: "invalid" }, { status: 422 });
  const raw = (Array.isArray(b.items) ? b.items.slice(0, 50) : []) as { slug?: unknown; qty?: unknown }[];
  const lines = raw.map((i) => ({ slug: String(i?.slug ?? ""), qty: Number(i?.qty) }));
  const r = await placeOrder(customer, lines, s("lang", 2));
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.error === "stock" ? 409 : 422 });
  after(() => alertOrder(r.orderNo));
  return NextResponse.json({ ok: true, orderNo: r.orderNo, subtotal: r.subtotal });
}
