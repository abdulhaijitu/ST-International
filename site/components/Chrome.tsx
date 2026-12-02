import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { Lang, t } from "@/lib/i18n";
import { allCategories, EMAIL, PHONE, WHATSAPP } from "@/lib/data";
import LangSwitch from "./LangSwitch";
import { CartLink } from "./CartBits";
import BackToTop from "./BackToTop";
import MobileDock from "./MobileDock";
import { WordmarkFooter } from "./ui/wordmark-footer";

export async function Header({ lang }: { lang: Lang }) {
  const cats = await allCategories();
  return (
    <>
      <a className="skip" href="#main">{t(lang, "skip")}</a>
      <div className="top"><div className="wrap">
        <span>📞 {PHONE} · ✉ {EMAIL}</span>
        <span>{t(lang, "tagline")}</span>
      </div></div>
      <header>
        <div className="wrap hd">
          <Link className="logo" href={`/${lang}`} aria-label="ST International"><Image src="/logo.webp" alt="ST International" width={118} height={57} priority /></Link>
          <form className="search" action={`/${lang}/products`} role="search">
            <input name="q" placeholder={t(lang, "searchPh")} aria-label={t(lang, "search")} />
            <button type="submit">{t(lang, "search")}</button>
          </form>
          <nav aria-label="Main">
            <Suspense fallback={null}><LangSwitch lang={lang} /></Suspense>
            <Link className="hide" href={`/${lang}/about`}>{t(lang, "about")}</Link>
            <Link className="hide" href={`/${lang}/contact`}>{t(lang, "contactUs")}</Link>
            <CartLink lang={lang} />
            <Link className="cta-sm" href={`/${lang}/request-quote`}>{t(lang, "getQuote")}</Link>
          </nav>
        </div>
        <div className="cats-bar"><div className="wrap">
          <Link href={`/${lang}/products`}>{t(lang, "allProducts")}</Link>
          {cats.map((c) => <Link key={c.slug} href={`/${lang}/products?cat=${c.slug}`}>{c[lang]}</Link>)}
        </div></div>
      </header>
    </>
  );
}

export async function Footer({ lang }: { lang: Lang }) {
  const cats = await allCategories();
  const tel = `tel:+88${PHONE.replace("-", "")}`;
  return (
    <>
      <WordmarkFooter
        name="ST International"
        year={new Date().getFullYear()}
        brand={<Image className="flogo" src="/logo.webp" alt="ST International" width={118} height={57} />}
        description={<>{t(lang, "footAddr")}<br />{t(lang, "hours")}</>}
        columns={[
          { title: t(lang, "products"), links: [...cats.slice(0, 4).map((x) => ({ label: x[lang], href: `/${lang}/products?cat=${x.slug}` })), { label: t(lang, "allProducts"), href: `/${lang}/products` }] },
          { title: t(lang, "company"), links: [{ label: t(lang, "about"), href: `/${lang}/about` }, { label: t(lang, "contactUs"), href: `/${lang}/contact` }, { label: t(lang, "quotePageTitle"), href: `/${lang}/request-quote` }] },
          { title: t(lang, "contact"), links: [{ label: PHONE, href: tel }, { label: "01713-297170", href: "tel:+8801713297170" }, { label: "WhatsApp", href: `https://wa.me/${WHATSAPP}` }, { label: EMAIL, href: `mailto:${EMAIL}` }] },
        ]}
        credit={{ prefix: t(lang, "credit"), label: "Creation Tech", href: "https://creationtechbd.com/" }}
        legalLinks={[
          { label: t(lang, "privacy"), href: `/${lang}/privacy-policy` },
          { label: t(lang, "terms"), href: `/${lang}/terms-conditions` },
          { label: t(lang, "refund"), href: `/${lang}/refund-policy` },
        ]}
      />
      <BackToTop label={t(lang, "backToTop")} />
      <a className="fab" href={`https://wa.me/${WHATSAPP}`} rel="noopener">💬 WhatsApp</a>
      <MobileDock lang={lang} tel={tel} />
    </>
  );
}
