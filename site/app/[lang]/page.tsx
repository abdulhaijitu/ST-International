import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { allCategories, allProducts, EMAIL, PHONE, SITE } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import { PhotoDeck } from "@/components/ui/photo-deck";
import { AnimatedTestimonials } from "@/components/ui/animated-testimonials";
import { TESTIMONIALS } from "@/data/people";

const alt = (path: string) => ({
  canonical: `/en${path}`.replace("/en", ""),
});

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: t(lang, "homeTitle"),
    description: t(lang, "homeDesc"),
    alternates: { canonical: `/${lang}`, languages: { en: "/en", bn: "/bn", "x-default": "/en" } },
    openGraph: { type: "website", siteName: "ST International", title: t(lang, "homeTitle"), description: t(lang, "homeDesc"), url: `/${lang}` },
  };
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const cats = await allCategories();
  const everything = await allProducts();
  const featured = [...everything.filter((p) => p.featured), ...everything.filter((p) => !p.featured)].slice(0, 4);
  // hero cards: products that have a photo, at most one per category so the range shows
  const seen = new Set<string>();
  const deck = [...everything.filter((p) => p.featured), ...everything.filter((p) => !p.featured)]
    .filter((p) => p.imageUrl && !seen.has(p.category) && seen.add(p.category))
    .slice(0, 6)
    .map((p) => ({ src: p.imageUrl!, title: p.name, place: cats.find((c) => c.slug === p.category)?.[lang] ?? "", note: p.model ? `${t(lang, "model")}: ${p.model}` : undefined, href: `/${lang}/product/${p.slug}` }));
  const ld = [
    { "@context": "https://schema.org", "@type": "Organization", name: "ST International", url: SITE, logo: `${SITE}/logo.webp`, email: EMAIL, telephone: ["+8801715575665", "+8801713297170"],
      address: { "@type": "PostalAddress", streetAddress: "Mamun Mansion, 52/2, Toyenbee Circular Road, Hatkhola, Tikatuli", addressLocality: "Dhaka", postalCode: "1203", addressCountry: "BD" } },
    { "@context": "https://schema.org", "@type": "WebSite", name: "ST International", url: SITE,
      potentialAction: { "@type": "SearchAction", target: `${SITE}/${lang}/products?q={search_term_string}`, "query-input": "required name=search_term_string" } },
  ];
  void alt; void PHONE;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="hero"><div className="wrap">
        <PhotoDeck
          label={t(lang, "popular")}
          prevLabel={t(lang, "prevItem")}
          nextLabel={t(lang, "nextItem")}
          photos={deck}
          intro={
            <div>
              <div className="eyebrow">{t(lang, "eyebrow")}</div>
              <h1>{t(lang, "h1a")}{" "}<br />{t(lang, "h1b")}</h1>
              <p>{t(lang, "heroP")}</p>
              <div className="btns">
                <Link className="btn a" href={`/${lang}/request-quote`}>{t(lang, "requestQuote")}</Link>
                <Link className="btn o" href={`/${lang}/products`}>{t(lang, "browse")}</Link>
              </div>
            </div>
          }
        />
      </div></div>

      <section><div className="wrap">
        <div className="sh"><div><h2>{t(lang, "byCategory")}</h2></div><Link href={`/${lang}/products`}>{t(lang, "viewAll")}</Link></div>
        <div className="catgrid">
          {cats.map((c) => (
            <Link key={c.slug} className="cat" href={`/${lang}/products?cat=${c.slug}`}>
              <b>{c[lang]}</b><span>{c.hint}</span>
            </Link>
          ))}
        </div>
      </div></section>

      <section style={{ paddingTop: 0 }}><div className="wrap">
        <div className="sh"><div><h2>{t(lang, "popular")}</h2></div><Link href={`/${lang}/products`}>{t(lang, "viewAll")}</Link></div>
        <div className="pgrid">{featured.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}</div>
      </div></section>

      {TESTIMONIALS.length > 0 && (
        <section style={{ paddingTop: 0 }}><div className="wrap">
          <div className="sh"><div><h2>{t(lang, "testimonials")}</h2></div></div>
          <AnimatedTestimonials
            autoplay
            prevLabel={t(lang, "prevQuote")}
            nextLabel={t(lang, "nextQuote")}
            testimonials={TESTIMONIALS.map((x) => ({ name: x.name, designation: x.designation[lang], quote: x.quote[lang], src: x.photo }))}
          />
        </div></section>
      )}

      <section style={{ background: "#fff", borderTop: "1px solid var(--line)" }}><div className="wrap">
        <div className="sh"><div><h2>{t(lang, "howTitle")}</h2></div></div>
        <div className="steps">
          {(["1", "2", "3"] as const).map((n) => (
            <div className="step" key={n}><div className="n">{n}</div><b>{t(lang, `how${n}` as "how1")}</b><p>{t(lang, `how${n}p` as "how1p")}</p></div>
          ))}
        </div>
      </div></section>
    </>
  );
}
