import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { LANGS, isLang, t, taka } from "@/lib/i18n";
import { allProducts, availability, canAddToCart, getCategory, getProduct, needsQuote, redirectFor, SITE, WHATSAPP } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import { AddToCart } from "@/components/CartBits";
import ProductImage from "@/components/ProductImage";

export const revalidate = 60;
export const generateStaticParams = async () => { const ps = await allProducts(); return LANGS.flatMap((lang) => ps.map((p) => ({ lang, slug: p.slug }))); };

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = await getProduct(slug);
  if (!isLang(lang) || !p) return {};
  const title = `${p.name}${p.model && !p.name.includes(p.model) ? ` ${p.model}` : ""} | ST International`;
  const desc = `${p.name}${p.model ? ` (${p.model})` : ""}: ${p.summary} ${t(lang, "quote")} · ${t(lang, "homeDesc").split(".")[0]}.`.slice(0, 160);
  return {
    title, description: desc,
    alternates: { canonical: `/${lang}/product/${slug}`, languages: { en: `/en/product/${slug}`, bn: `/bn/product/${slug}`, "x-default": `/en/product/${slug}` } },
    openGraph: { type: "website", title, description: desc, url: `/${lang}/product/${slug}`, ...(p.imageUrl ? { images: [{ url: p.imageUrl, alt: p.name }] } : {}) },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const p = await getProduct(slug);
  if (isLang(lang) && !p) { const to = await redirectFor(slug); if (to) permanentRedirect(`/${lang}/product/${to}`); }
  if (!isLang(lang) || !p) notFound();
  const cat = await getCategory(p.category);
  const quote = needsQuote(p);
  const similar = (await allProducts()).filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);
  const url = `${SITE}/${lang}/product/${p.slug}`;
  const ld = [
    { "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.sku, ...(p.model ? { mpn: p.model } : {}), ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}), description: p.summary, ...(p.imageUrl ? { image: [p.imageUrl] } : {}),
      ...(p.price != null ? { offers: { "@type": "Offer", url, priceCurrency: "BDT", price: String(p.price), availability: availability(p) === "out" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", seller: { "@type": "Organization", name: "ST International" } } } : {}) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: t(lang, "home"), item: `${SITE}/${lang}` },
      { "@type": "ListItem", position: 2, name: cat?.[lang] ?? t(lang, "products"), item: `${SITE}/${lang}/products${cat ? `?cat=${cat.slug}` : ""}` },
      { "@type": "ListItem", position: 3, name: p.name, item: url } ] },
  ];
  const quoteHref = `/${lang}/request-quote?product=${encodeURIComponent(p.name)}`;
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`${p.name}${p.model ? ` (${p.model})` : ""}`)}`;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="wrap">
        <nav className="crumb" aria-label="Breadcrumb">
          <Link href={`/${lang}`}>{t(lang, "home")}</Link> › <Link href={`/${lang}/products`}>{t(lang, "products")}</Link>
          {cat && <> › <Link href={`/${lang}/products?cat=${cat.slug}`}>{cat[lang]}</Link></>} › {p.name}
        </nav>
        <div className="pd">
          <div className="gal"><div className="main"><ProductImage src={p.imageUrl} alt={p.name} fallback={p.model || p.sku} priority /></div></div>
          <div className="info">
            {p.brand && <span className="brand">{p.brand}</span>}
            <h1>{p.name}</h1>
            <div className="meta">{p.model && <span>{t(lang, "model")}: <b>{p.model}</b></span>}<span>SKU: <b>{p.sku}</b></span></div>
            <div className="pbox">
              {p.price == null
                ? <div className="big" style={{ fontSize: 22 }}>{t(lang, "priceOnReq")}</div>
                : <div className="big">{taka(p.price)}{p.comparePrice && <s>{taka(p.comparePrice)}</s>}<span className="badge">● {availability(p) === "in" ? t(lang, "inStock") : availability(p) === "confirm" ? t(lang, "availConfirm") : t(lang, "outStock")}</span></div>}
              <div className="btns" style={{ marginTop: 16 }}>
                <Link className={`btn ${quote ? "a" : "o2"}`} href={quoteHref}>{t(lang, "reqThis")}</Link>
                <a className="btn wa" href={wa} rel="noopener">{t(lang, "askWa")}</a>
              </div>
              {canAddToCart(p) && <div style={{ marginTop: 12 }}><AddToCart slug={p.slug} lang={lang} className="btn g" /></div>}
              <div className="lines"><div><div>{t(lang, "warrantyLine")}</div></div></div>
              <div className="bulk">{t(lang, "govt")}</div>
            </div>
          </div>
        </div>

        <div className="tabs"><span className="on" style={{ padding: "12px 20px", fontWeight: 600, color: "var(--green)", borderBottom: "3px solid var(--green)" }}>{t(lang, "specs")}</span></div>
        <div className="panel" style={{ gridTemplateColumns: "1fr" }}>
          {p.specs.length === 0
            ? <p>{t(lang, "specsEmpty")}</p>
            : <table><tbody>{p.specs.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>}
        </div>
        {p.description && (
          <section className="pdesc"><h2>{t(lang, "description")}</h2>{p.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}</section>
        )}
      </div>
      {similar.length > 0 && (
        <section><div className="wrap">
          <div className="sh"><div><h2>{t(lang, "similar")}</h2></div></div>
          <div className="pgrid">{similar.map((x) => <ProductCard key={x.slug} p={x} lang={lang} />)}</div>
        </div></section>
      )}
    </>
  );
}
