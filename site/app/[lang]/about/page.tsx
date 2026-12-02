import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { allCategories } from "@/lib/data";
import { TailwindImageAccordion } from "@/components/ui/tailwind-image-accordion";
import { AnimatedText } from "@/components/ui/animated-text";
import { TEAM } from "@/data/people";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: `${t(lang, "aboutTitle")}`,
    description: t(lang, "aboutDesc"),
    alternates: { canonical: `/${lang}/about`, languages: { en: "/en/about", bn: "/bn/about", "x-default": "/en/about" } },
  };
}

export default async function About({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const cats = await allCategories();
  const cards = [1, 2, 3] as const;
  return (
    <>
      <div className="hero" style={{ padding: "44px 0" }}><div className="wrap" style={{ gridTemplateColumns: "1fr" }}>
        <div>
          <h1><AnimatedText text={t(lang, "aboutH1")} /></h1>
          <p style={{ maxWidth: 680 }}>{t(lang, "aboutLead")}</p>
          <div className="btns"><Link className="btn a" href={`/${lang}/request-quote`}>{t(lang, "aboutCta")}</Link><Link className="btn o" href={`/${lang}/contact`}>{t(lang, "contactUs")}</Link></div>
        </div>
      </div></div>

      <section><div className="wrap">
        <div className="sh"><div><h2>{t(lang, "aboutDo")}</h2></div></div>
        <div className="steps">
          {cards.map((n) => (
            <div className="step" key={n}><b>{t(lang, `aboutDo${n}` as "aboutDo1")}</b><p>{t(lang, `aboutDo${n}p` as "aboutDo1p")}</p></div>
          ))}
        </div>
      </div></section>

      <section style={{ background: "#fff", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}><div className="wrap duo">
        <div><h2>{t(lang, "aboutWho")}</h2><p style={{ marginTop: 10, color: "var(--muted)" }}>{t(lang, "aboutWhoP")}</p></div>
        <div><h2>{t(lang, "aboutHow")}</h2><p style={{ marginTop: 10, color: "var(--muted)" }}>{t(lang, "aboutHowP")}</p></div>
      </div></section>

      {TEAM.length > 0 && (
        <section style={{ paddingBottom: 0 }}><div className="wrap">
          <div className="sh"><div><h2>{t(lang, "team")}</h2><p>{t(lang, "teamP")}</p></div></div>
          <TailwindImageAccordion items={TEAM.map((m) => ({ title: m.name, description: m.role[lang], photo: m.photo }))} />
        </div></section>
      )}

      <section><div className="wrap">
        <div className="sh"><div><h2>{t(lang, "byCategory")}</h2></div></div>
        <div className="catgrid">
          {cats.map((c) => <Link key={c.slug} className="cat" href={`/${lang}/products?cat=${c.slug}`}><b>{c[lang]}</b><span>{c.hint}</span></Link>)}
        </div>
      </div></section>
    </>
  );
}
