import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { LANGS, isLang } from "@/lib/i18n";
import { SITE } from "@/lib/data";
import { Footer, Header } from "@/components/Chrome";
import { CartProvider } from "@/lib/cart";
import "../globals.css";

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export const metadata: Metadata = { metadataBase: new URL(SITE), applicationName: "ST International", icons: { icon: "/logo.webp", apple: "/logo.webp" } };

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
        <meta name="theme-color" content="#0f5a45" />
      </head>
      <body>
        <CartProvider>
          <Header lang={lang} />
          <main id="main">{children}</main>
          <Footer lang={lang} />
        </CartProvider>
      </body>
    </html>
  );
}
