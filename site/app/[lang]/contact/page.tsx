import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { EMAIL, PHONE, SITE, WHATSAPP } from "@/lib/data";
import { AnimatedText } from "@/components/ui/animated-text";
import ContactForm from "@/components/ContactForm";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: t(lang, "contactTitle"),
    description: t(lang, "contactDesc"),
    alternates: { canonical: `/${lang}/contact`, languages: { en: "/en/contact", bn: "/bn/contact", "x-default": "/en/contact" } },
  };
}

// The office, as pinned by the owner on Google Maps
const GEO = { lat: 23.721613484169392, lng: 90.41979601809055 };
const tel = (n: string) => `tel:+88${n.replace(/-/g, "")}`;

export default async function Contact({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const map = `https://www.google.com/maps/search/?api=1&query=${GEO.lat},${GEO.lng}`;
  // Google's keyless embed; centred on the office pin
  const embed = `https://www.google.com/maps?q=${GEO.lat},${GEO.lng}&hl=${lang}&z=17&output=embed`;
  const ld = {
    "@context": "https://schema.org", "@type": "ContactPage", url: `${SITE}/${lang}/contact`, name: t(lang, "contactTitle"),
    mainEntity: { "@type": "Organization", name: "ST International", email: EMAIL, telephone: ["+8801715575665", "+8801713297170"],
      address: { "@type": "PostalAddress", streetAddress: "Mamun Mansion, 52/2, Toyenbee Circular Road, Hatkhola, Tikatuli", addressLocality: "Dhaka", postalCode: "1203", addressCountry: "BD" },
      geo: { "@type": "GeoCoordinates", latitude: GEO.lat, longitude: GEO.lng },
      openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], opens: "09:00", closes: "18:00" }] },
  };
  return (
    <div className="wrap" style={{ padding: "32px 20px 64px" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1 style={{ fontSize: 34, marginBottom: 6 }}><AnimatedText text={t(lang, "contactUs")} /></h1>
      <p style={{ color: "var(--muted)", marginBottom: 24 }}>{t(lang, "contactLead")}</p>
      <div className="cgrid">
        <div className="cinfo">
          <section><h2>{t(lang, "address")}</h2><address style={{ fontStyle: "normal" }}>{t(lang, "footAddr")}</address><a className="lnk" href={map} target="_blank" rel="noopener noreferrer">{t(lang, "viewMap")} ↗</a></section>
          <section><h2>{t(lang, "phone")}</h2><a href={tel(PHONE)}>{PHONE}</a><br /><a href={tel("01713-297170")}>01713-297170</a><br /><a className="lnk" href={`https://wa.me/${WHATSAPP}`} rel="noopener">WhatsApp ↗</a></section>
          <section><h2>{t(lang, "emailL")}</h2><a href={`mailto:${EMAIL}`}>{EMAIL}</a></section>
          <section><h2>{t(lang, "openHours")}</h2>{t(lang, "hours")}<br /><span style={{ color: "var(--muted)" }}>{t(lang, "friday")}</span></section>
          <p className="vat"><Link className="lnk" href={`/${lang}/request-quote`}>{t(lang, "needQuote")} →</Link></p>
        </div>
        <div className="qcard">
          <h2>{t(lang, "sendMsg")}</h2>
          <ContactForm lang={lang} />
        </div>
      </div>
      <iframe className="map" src={embed} title={`${t(lang, "address")}: ST International`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
    </div>
  );
}
