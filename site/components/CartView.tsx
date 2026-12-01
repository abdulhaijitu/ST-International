"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { Lang, t, taka } from "@/lib/i18n";

export type Slim = { slug: string; name: string; price: number | null; stock: number | null };

export default function CartView({ lang, products }: { lang: Lang; products: Slim[] }) {
  const { lines, ready, setQty, remove } = useCart();
  const map = new Map(products.map((p) => [p.slug, p]));
  const rows = lines.map((l) => ({ l, p: map.get(l.slug) })).filter((r): r is { l: typeof r.l; p: Slim } => !!r.p && r.p.price != null);
  const subtotal = rows.reduce((a, r) => a + (r.p.price as number) * r.l.qty, 0);

  if (!ready) return <p aria-busy="true">…</p>;
  if (rows.length === 0)
    return <div className="empty"><p>{t(lang, "cartEmpty")}</p><Link className="btn a" href={`/${lang}/products`}>{t(lang, "continueShop")}</Link></div>;

  return (
    <div className="cartgrid">
      <ul className="clines">
        {rows.map(({ l, p }) => (
          <li key={p.slug}>
            <div className="cname"><Link href={`/${lang}/product/${p.slug}`}>{p.name}</Link><span>{taka(p.price as number)}</span></div>
            <label className="cqty">{t(lang, "qty")}
              <input type="number" min={1} max={Math.min(99, p.stock ?? 99)} value={l.qty} onChange={(e) => setQty(p.slug, Number(e.target.value))} />
            </label>
            <b className="ctot">{taka((p.price as number) * l.qty)}</b>
            <button type="button" className="clink" onClick={() => remove(p.slug)} aria-label={`${t(lang, "remove")}: ${p.name}`}>{t(lang, "remove")}</button>
          </li>
        ))}
      </ul>
      <aside className="csum">
        <div className="row2"><span>{t(lang, "subtotal")}</span><b>{taka(subtotal)}</b></div>
        <p className="vat">{t(lang, "deliveryNote")}</p>
        <Link className="btn g" style={{ width: "100%", justifyContent: "center" }} href={`/${lang}/checkout`}>{t(lang, "toCheckout")}</Link>
        <p className="vat" style={{ marginTop: 12 }}><Link className="lnk" href={`/${lang}/request-quote`}>{t(lang, "quoteInstead")}</Link></p>
      </aside>
    </div>
  );
}
