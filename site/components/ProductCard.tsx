import Link from "next/link";
import { Lang, t, taka } from "@/lib/i18n";
import { Product, availability, canAddToCart, getCategory } from "@/lib/data";
import { AddToCart } from "./CartBits";
import ProductImage from "./ProductImage";

export default async function ProductCard({ p, lang }: { p: Product; lang: Lang }) {
  const cat = await getCategory(p.category);
  const href = `/${lang}/product/${p.slug}`;
  const av = availability(p);
  return (
    <article className="p">
      <Link href={href} className="img" aria-label={p.name}>
        {cat && <span className="tag">{cat[lang]}</span>}
        <ProductImage src={p.imageUrl} alt={p.name} fallback={p.model || p.sku} />
      </Link>
      <div className="body">
        {p.brand && <span className="brand">{p.brand}</span>}
        <h3><Link href={href}>{p.name}</Link></h3>
        {p.model && <span className="model">{t(lang, "model")}: {p.model}</span>}
        <span className="stock">● {av === "in" ? t(lang, "inStock") : av === "confirm" ? t(lang, "availConfirm") : t(lang, "outStock")}</span>
        {p.price == null
          ? <div className="price q">{t(lang, "priceOnReq")}</div>
          : <div className="price">{taka(p.price)}{p.comparePrice && <s>{taka(p.comparePrice)}</s>}</div>}
        <div className="row">
          {!canAddToCart(p)
            ? <Link className="btn a" href={`/${lang}/request-quote?product=${encodeURIComponent(p.name)}`}>{t(lang, "quote")}</Link>
            : <AddToCart slug={p.slug} lang={lang} />}
          <Link className="btn ghost" href={href}>{t(lang, "details")}</Link>
        </div>
      </div>
    </article>
  );
}
