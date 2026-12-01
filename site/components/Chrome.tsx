import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { Lang, t } from "@/lib/i18n";
import { allCategories, EMAIL, PHONE, WHATSAPP } from "@/lib/data";
import LangSwitch from "./LangSwitch";
import { CartLink } from "./CartBits";
import BackToTop from "./BackToTop";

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
  return (
    <>
      <footer><div className="wrap">
        <div className="fg">
          <div><Image className="flogo" src="/logo.webp" alt="ST International" width={118} height={57} /><h2>ST International</h2>{t(lang, "footAddr")}<br />{t(lang, "hours")}</div>
          <div><h2>{t(lang, "products")}</h2><ul>{cats.slice(0, 4).map((c) => <li key={c.slug}><Link href={`/${lang}/products?cat=${c.slug}`}>{c[lang]}</Link></li>)}</ul></div>
          <div><h2>{t(lang, "getQuote")}</h2><ul><li><Link href={`/${lang}/request-quote`}>{t(lang, "quotePageTitle")}</Link></li><li><Link href={`/${lang}/products`}>{t(lang, "allProducts")}</Link></li><li><Link href={`/${lang}/about`}>{t(lang, "about")}</Link></li></ul></div>
          <div><h2><Link href={`/${lang}/contact`}>{t(lang, "contact")}</Link></h2><a href={`tel:+88${PHONE.replace("-", "")}`}>{PHONE}</a><br />01713-297170<br /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
        </div>
        <div className="copy"><span>© {new Date().getFullYear()} ST International</span>
          <span className="legal"><Link href={`/${lang}/privacy-policy`}>{t(lang, "privacy")}</Link><Link href={`/${lang}/terms-conditions`}>{t(lang, "terms")}</Link><Link href={`/${lang}/refund-policy`}>{t(lang, "refund")}</Link></span></div>
      </div></footer>
      <BackToTop label={t(lang, "backToTop")} />
      <a className="fab" href={`https://wa.me/${WHATSAPP}`} rel="noopener">💬 WhatsApp</a>
      <nav className="mbar" aria-label="Mobile">
        <Link href={`/${lang}`}>{t(lang, "home")}</Link>
        <Link href={`/${lang}/products`}>{t(lang, "openCats")}</Link>
        <Link href={`/${lang}/cart`}>{t(lang, "cart")}</Link>
        <Link className="q" href={`/${lang}/request-quote`}>{t(lang, "quote")}</Link>
        <a href={`tel:+88${PHONE.replace("-", "")}`}>{t(lang, "call")}</a>
      </nav>
    </>
  );
}
