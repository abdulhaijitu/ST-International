import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lang, isLang, t } from "@/lib/i18n";
import { POLICIES_APPROVED, EMAIL, PHONE } from "@/lib/data";
import { POLICIES, POLICY_UPDATED, getPolicy } from "@/lib/policies";

type Slug = (typeof POLICIES)[number]["slug"];

export function policyMetadata(slug: Slug) {
  return async ({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> => {
    const { lang } = await params;
    const p = getPolicy(slug);
    if (!isLang(lang) || !p) return {};
    return {
      title: `${p.title[lang]} | ST International`,
      description: p.desc[lang],
      // drafts stay out of search results until the owner approves them
      robots: POLICIES_APPROVED ? undefined : { index: false, follow: true },
      alternates: { canonical: `/${lang}/${slug}`, languages: { en: `/en/${slug}`, bn: `/bn/${slug}`, "x-default": `/en/${slug}` } },
    };
  };
}

export function policyPage(slug: Slug) {
  return async function Page({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    const p = getPolicy(slug);
    if (!isLang(lang) || !p) notFound();
    const l: Lang = lang;
    const date = new Date(POLICY_UPDATED).toLocaleDateString(l === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
    return (
      <div className="wrap" style={{ padding: "32px 20px 64px", maxWidth: 800 }}>
        <nav className="crumb" aria-label="Breadcrumb"><Link href={`/${l}`}>{t(l, "home")}</Link> › {p.title[l]}</nav>
        {!POLICIES_APPROVED && <p className="draftbar" role="note">{t(l, "policyDraft")}</p>}
        <h1 style={{ fontSize: 34, margin: "6px 0 4px" }}>{p.title[l]}</h1>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>{t(l, "lastUpdated")}: {date}</p>
        <p style={{ margin: "16px 0 8px" }}>{p.intro[l]}</p>
        {p.sections.map((s, i) => (
          <section key={i} className="pol">
            <h2>{i + 1}. {s.h[l]}</h2>
            {s.p[l].map((x, j) => <p key={j}>{x}</p>)}
          </section>
        ))}
        <section className="pol">
          <h2>{t(l, "policyContact")}</h2>
          <p>{PHONE} · <a href={`mailto:${EMAIL}`}>{EMAIL}</a> · <Link href={`/${l}/contact`}>{t(l, "contactUs")}</Link></p>
        </section>
        <nav className="polnav" aria-label="Policies">
          {POLICIES.filter((x) => x.slug !== slug).map((x) => <Link key={x.slug} href={`/${l}/${x.slug}`}>{x.title[l]}</Link>)}
        </nav>
      </div>
    );
  };
}
