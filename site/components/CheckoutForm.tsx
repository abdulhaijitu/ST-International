"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useCart } from "@/lib/cart";
import { Lang, t, taka } from "@/lib/i18n";
import type { Slim } from "./CartView";

export default function CheckoutForm({ lang, products }: { lang: Lang; products: Slim[] }) {
  const { lines, ready, clear } = useCart();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "err" | "stock" | "missing">("idle");
  const map = new Map(products.map((p) => [p.slug, p]));
  const rows = lines.map((l) => ({ l, p: map.get(l.slug) })).filter((r): r is { l: typeof r.l; p: Slim } => !!r.p && r.p.price != null);
  const subtotal = rows.reduce((a, r) => a + (r.p.price as number) * r.l.qty, 0);

  if (!ready) return <p aria-busy="true">…</p>;
  if (rows.length === 0) return <div className="empty"><p>{t(lang, "cartEmpty")}</p><Link className="btn a" href={`/${lang}/products`}>{t(lang, "continueShop")}</Link></div>;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    if (!d.name?.trim() || !d.phone?.trim() || !d.address?.trim() || !d.district?.trim()) return setState("missing");
    setState("sending");
    try {
      const r = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, lang, items: rows.map((x) => ({ slug: x.l.slug, qty: x.l.qty })) }) });
      if (r.status === 409) return setState("stock");
      if (!r.ok) throw new Error();
      const { orderNo } = await r.json();
      clear();
      router.push(`/${lang}/order-confirmed?no=${encodeURIComponent(orderNo)}`);
    } catch { setState("err"); }
  }

  return (
    <div className="cartgrid">
      <form onSubmit={submit} noValidate className="qcard">
        <h2>{t(lang, "delivTo")}</h2>
        <label htmlFor="o-name">{t(lang, "fName")} *</label><input id="o-name" name="name" autoComplete="name" required />
        <label htmlFor="o-phone">{t(lang, "fPhone")} *</label><input id="o-phone" name="phone" inputMode="tel" placeholder="01XXXXXXXXX" autoComplete="tel" required />
        <label htmlFor="o-email">{t(lang, "fEmail")}</label><input id="o-email" name="email" type="email" autoComplete="email" />
        <label htmlFor="o-addr">{t(lang, "fAddr")} *</label><textarea id="o-addr" name="address" rows={3} autoComplete="street-address" required />
        <label htmlFor="o-dist">{t(lang, "fDistrict")} *</label><input id="o-dist" name="district" required />
        <label htmlFor="o-note">{t(lang, "fOrderNote")}</label><textarea id="o-note" name="note" rows={2} />
        <h2 style={{ marginTop: 18 }}>{t(lang, "payment")}</h2>
        <label className="payopt"><input type="radio" name="pay" value="cod" defaultChecked /> <span><b>{t(lang, "cod")}</b><br /><small>{t(lang, "codP")}</small></span></label>
        <p className="vat">{t(lang, "onlineSoon")}</p>
        <button className="btn g" type="submit" disabled={state === "sending"}>{state === "sending" ? t(lang, "placing") : t(lang, "placeOrder")}</button>
        <div role="status" aria-live="polite" style={{ marginTop: 10, fontSize: 14, color: "var(--red)" }}>
          {state === "missing" && t(lang, "required")}
          {state === "err" && t(lang, "orderErr")}
          {state === "stock" && t(lang, "stockErr")}
        </div>
      </form>
      <aside className="csum">
        <ul className="mini">{rows.map(({ l, p }) => <li key={p.slug}><span>{p.name} × {l.qty}</span><b>{taka((p.price as number) * l.qty)}</b></li>)}</ul>
        <div className="row2"><span>{t(lang, "subtotal")}</span><b>{taka(subtotal)}</b></div>
        <p className="vat">{t(lang, "deliveryNote")}</p>
        <Link className="lnk" href={`/${lang}/cart`}>← {t(lang, "cart")}</Link>
      </aside>
    </div>
  );
}
