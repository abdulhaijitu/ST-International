import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import QuoteForm from "@/components/QuoteForm";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: `${t(lang, "quotePageTitle")} | ST International`,
    description: t(lang, "quickQuoteP"),
    alternates: { canonical: `/${lang}/request-quote`, languages: { en: "/en/request-quote", bn: "/bn/request-quote" } },
  };
}

export default async function RequestQuote({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ product?: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { product } = await searchParams;
  return (
    <div className="wrap" style={{ padding: "32px 20px 64px", maxWidth: 640 }}>
      <h1 style={{ fontSize: 32, marginBottom: 6 }}>{t(lang, "quotePageTitle")}</h1>
      <p style={{ color: "var(--muted)", marginBottom: 18 }}>{t(lang, "quickQuoteP")}</p>
      <div className="qcard"><QuoteForm lang={lang} item={product ?? ""} /></div>
    </div>
  );
}
