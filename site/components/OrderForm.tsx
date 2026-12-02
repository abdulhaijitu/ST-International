"use client";
import { useActionState, useEffect, useState } from "react";
import { manualOrderAction } from "@/lib/admin-actions";

type Hit = { slug: string; name: string; model: string; price: number | null; imageUrl: string };
type Line = { slug: string; name: string; unit: string; qty: string };
const taka = (n: number) => "৳" + n.toLocaleString("en-US");

// Admin "New order" form: search a product, add it as a line, set the agreed price and quantity.
export default function OrderForm({ payments, statuses }: { payments: [string, string][]; statuses: string[] }) {
  const [state, action, pending] = useActionState(manualOrderAction, null);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const term = q.trim();

  useEffect(() => {
    if (term.length < 2) { setHits([]); return; }
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?lang=en&q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d) setHits(d.fallback ? [] : d.products); })
        .catch(() => {});
    }, 200);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [term]);

  const add = (h: Hit) => {
    setLines((ls) => (ls.some((l) => l.slug === h.slug) ? ls : [...ls, { slug: h.slug, name: h.model ? `${h.name} (${h.model})` : h.name, unit: h.price == null ? "" : String(h.price), qty: "1" }]));
    setQ(""); setHits([]);
  };
  const set = (slug: string, k: "unit" | "qty", v: string) => setLines((ls) => ls.map((l) => (l.slug === slug ? { ...l, [k]: v.replace(/[^\d]/g, "") } : l)));
  const total = lines.reduce((a, l) => a + (Number(l.unit) || 0) * (Number(l.qty) || 0), 0);

  return (
    <form action={action}>
      {state?.error && <p className="msg err" role="alert">{state.error}</p>}
      <input type="hidden" name="lines" value={JSON.stringify(lines.map((l) => ({ slug: l.slug, unit: l.unit, qty: l.qty })))} />
      <div className="box">
        <h2 style={{ marginTop: 0 }}>Products</h2>
        <label htmlFor="psearch">Find a product (name, model or SKU)</label>
        <input id="psearch" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" placeholder="Type at least 2 letters" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (hits[0]) add(hits[0]); } }} />
        {hits.length > 0 && (
          <ul className="picker">
            {hits.map((h) => (
              <li key={h.slug}>
                <button type="button" className="ghost" onClick={() => add(h)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {h.imageUrl ? <img className="thumb" src={h.imageUrl} alt="" referrerPolicy="no-referrer" /> : <span className="thumb" />}
                  <span>{h.name}{h.model && <span className="muted"> · {h.model}</span>}</span>
                  <b>{h.price == null ? "quote only" : taka(h.price)}</b>
                </button>
              </li>
            ))}
          </ul>
        )}
        {term.length >= 2 && hits.length === 0 && <p className="muted">No product found for “{term}”.</p>}
        {lines.length === 0 ? <p className="muted" style={{ marginTop: 14 }}>No products added yet.</p> : (
          <table className="t" style={{ marginTop: 14 }}><thead><tr><th>Product</th><th>Unit price (৳)</th><th>Qty</th><th>Line</th><th /></tr></thead><tbody>
            {lines.map((l) => (
              <tr key={l.slug}>
                <td>{l.name}</td>
                <td><input className="num" inputMode="numeric" aria-label={`Unit price for ${l.name}`} value={l.unit} onChange={(e) => set(l.slug, "unit", e.target.value)} required /></td>
                <td><input className="num" inputMode="numeric" aria-label={`Quantity for ${l.name}`} value={l.qty} onChange={(e) => set(l.slug, "qty", e.target.value)} required /></td>
                <td>{taka((Number(l.unit) || 0) * (Number(l.qty) || 0))}</td>
                <td><button type="button" className="ghost" onClick={() => setLines((ls) => ls.filter((x) => x.slug !== l.slug))} aria-label={`Remove ${l.name}`}>Remove</button></td>
              </tr>
            ))}
            <tr><td colSpan={3} style={{ textAlign: "right" }}><b>Subtotal</b></td><td colSpan={2}><b>{taka(total)}</b></td></tr>
          </tbody></table>
        )}
        <p className="muted">The price starts as the website price; change it to what you agreed with the customer. Stock is reduced when the order is saved.</p>
      </div>
      <div className="box">
        <h2 style={{ marginTop: 0 }}>Customer</h2>
        <div className="grid2">
          <div>
            <label htmlFor="name">Name or institution *</label><input id="name" name="name" required maxLength={200} />
            <label htmlFor="phone">Phone *</label><input id="phone" name="phone" required inputMode="tel" maxLength={40} />
            <label htmlFor="email">Email</label><input id="email" name="email" type="email" maxLength={200} />
          </div>
          <div>
            <label htmlFor="address">Address</label><input id="address" name="address" maxLength={500} />
            <label htmlFor="district">District</label><input id="district" name="district" maxLength={100} />
            <label htmlFor="note">Note</label><input id="note" name="note" maxLength={1000} />
          </div>
        </div>
        <div className="grid2">
          <div><label htmlFor="payment">Payment</label><select id="payment" name="payment" defaultValue="cod">{payments.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div><label htmlFor="status">Status</label><select id="status" name="status" defaultValue="confirmed">{statuses.map((s) => <option key={s}>{s}</option>)}</select></div>
        </div>
      </div>
      <p><button type="submit" disabled={pending || lines.length === 0}>{pending ? "Saving…" : "Save order"}</button></p>
    </form>
  );
}
