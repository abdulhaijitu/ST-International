import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { allProducts } from "@/lib/data";
import CheckoutForm from "@/components/CheckoutForm";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: `${t(lang, "checkout")} | ST International`, robots: { index: false, follow: false } } : {};
}

export default async function Checkout({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const slim = (await allProducts()).map((p) => ({ slug: p.slug, name: p.name, price: p.price, stock: p.stock }));
  return (
    <div className="wrap" style={{ padding: "32px 20px 64px" }}>
      <h1 style={{ fontSize: 32, marginBottom: 18 }}>{t(lang, "checkout")}</h1>
      <CheckoutForm lang={lang} products={slim} />
    </div>
  );
}
