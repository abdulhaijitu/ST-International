import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { allCategories, allProducts, getCategory, searchProducts } from "@/lib/data";
import ProductCard from "@/components/ProductCard";

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v?: string) => (v && !isNaN(Number(v)) ? Number(v) : undefined);

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: SP }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const sp = await searchParams;
  const cat = await getCategory(one(sp.cat) ?? "");
  const filtered = Object.keys(sp).some((k) => k !== "cat" && sp[k]);
  const name = cat ? cat[lang] : t(lang, "allProducts");
  return {
    title: `${name} | ST International`,
    description: `${name}: ${t(lang, "homeDesc")}`,
    // filtered or sorted result pages are not indexed; the clean category page is
    robots: filtered ? { index: false, follow: true } : undefined,
    alternates: { canonical: `/${lang}/products${cat ? `?cat=${cat.slug}` : ""}`, languages: { en: `/en/products${cat ? `?cat=${cat.slug}` : ""}`, bn: `/bn/products${cat ? `?cat=${cat.slug}` : ""}` } },
  };
}

export default async function Products({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: SP }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const sp = await searchParams;
  const q = one(sp.q), cat = one(sp.cat), sort = one(sp.sort);
  const items = await searchProducts({ q, cat, min: num(one(sp.min)), max: num(one(sp.max)), stock: one(sp.stock) === "1", sort });
  const cats = await allCategories();
  const active = await getCategory(cat ?? "");
  // nothing matched: still offer some products to look at
  const everything = items.length === 0 ? await allProducts() : [];
  const suggested = [...everything.filter((p) => p.featured), ...everything.filter((p) => !p.featured)].slice(0, 6);
  return (
    <div className="wrap" style={{ padding: "24px 20px 56px" }}>
      <div className="crumb"><a href={`/${lang}`}>{t(lang, "home")}</a> › {active ? <><a href={`/${lang}/products`}>{t(lang, "products")}</a> › {active[lang]}</> : t(lang, "products")}</div>
      <h1 style={{ fontSize: 32, margin: "4px 0 18px" }}>{active ? active[lang] : t(lang, "allProducts")}</h1>
      <div className="plist">
        <aside aria-label={t(lang, "filters")}>
          {/* phones and tablets: the panel stays closed until asked for, so products come first */}
          <input type="checkbox" id="filt-toggle" className="sr" />
          <label htmlFor="filt-toggle" className="filt-btn">{t(lang, "category")} · {t(lang, "filters")}</label>
          <form action={`/${lang}/products`} method="get" className="filt">
            {q && <input type="hidden" name="q" value={q} />}
            <h2>{t(lang, "category")}</h2>
            <ul>
              <li><a href={`/${lang}/products`} className={!cat ? "on" : ""}>{t(lang, "allProducts")}</a></li>
              {cats.map((c) => <li key={c.slug}><a href={`/${lang}/products?cat=${c.slug}`} className={cat === c.slug ? "on" : ""}>{c[lang]}</a></li>)}
            </ul>
            <h2>{t(lang, "filters")}</h2>
            {cat && <input type="hidden" name="cat" value={cat} />}
            <label htmlFor="min">{t(lang, "minP")}</label><input id="min" name="min" type="number" min="0" defaultValue={one(sp.min)} />
            <label htmlFor="max">{t(lang, "maxP")}</label><input id="max" name="max" type="number" min="0" defaultValue={one(sp.max)} />
            <label className="chk"><input type="checkbox" name="stock" value="1" defaultChecked={one(sp.stock) === "1"} /> {t(lang, "inStockOnly")}</label>
            <label htmlFor="sort">{t(lang, "sortLabel")}</label>
            <select id="sort" name="sort" defaultValue={sort ?? ""}>
              <option value="">{t(lang, "sortNew")}</option>
              <option value="low">{t(lang, "sortLow")}</option>
              <option value="high">{t(lang, "sortHigh")}</option>
            </select>
            <button className="btn g" type="submit">{t(lang, "apply")}</button>
          </form>
        </aside>
        <div>
          <p style={{ color: "var(--muted)", marginBottom: 14 }}>{items.length} {t(lang, "results")}{q ? ` · “${q}”` : ""}</p>
          {items.length === 0
            ? <>
                <div className="empty"><p>{t(lang, "noResults")}</p><a className="btn a" href={`/${lang}/request-quote${q ? `?product=${encodeURIComponent(q)}` : ""}`}>{t(lang, "getQuote")}</a></div>
                {suggested.length > 0 && <><h2 style={{ fontSize: 22, margin: "28px 0 14px" }}>{t(lang, "youMayLike")}</h2><div className="pgrid three">{suggested.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}</div></>}
              </>
            : <div className="pgrid three">{items.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}</div>}
        </div>
      </div>
    </div>
  );
}
