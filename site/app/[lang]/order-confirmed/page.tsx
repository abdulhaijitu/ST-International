import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { PHONE } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: `${t(lang, "orderThanks")} | ST International`, robots: { index: false, follow: false } } : {};
}

export default async function Confirmed({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ no?: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const no = ((await searchParams).no ?? "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 30);
  return (
    <div className="wrap" style={{ padding: "48px 20px 80px", maxWidth: 640 }}>
      <div className="empty" role="status">
        <h1 style={{ fontSize: 30, marginBottom: 10 }}>✓ {t(lang, "orderThanks")}</h1>
        {no && <p>{t(lang, "orderNo")}: <b style={{ color: "var(--ink)" }}>{no}</b></p>}
        <p>{t(lang, "orderNext")}</p>
        <p>📞 {PHONE}</p>
        <Link className="btn a" href={`/${lang}/products`}>{t(lang, "continueShop")}</Link>
      </div>
    </div>
  );
}
