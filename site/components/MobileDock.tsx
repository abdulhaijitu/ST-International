"use client";
import { usePathname } from "next/navigation";
import { FileText, Home, LayoutGrid, Phone, ShoppingCart } from "lucide-react";
import { FloatingDockNav } from "@/components/ui/floating-dock-navigation";
import { useCart } from "@/lib/cart";
import { Lang, t } from "@/lib/i18n";

// Phone and tablet bottom bar. Hidden on wide screens, where the header has these.
export default function MobileDock({ lang, tel }: { lang: Lang; tel: string }) {
  const path = usePathname() || "";
  const { count, ready } = useCart();
  // English pages may be served without the /en prefix, so compare without it
  const page = path.replace(/^\/(en|bn)(?=\/|$)/, "") || "/";
  const icon = { size: 20, strokeWidth: 1.9 };
  return (
    <FloatingDockNav
      label="Mobile"
      className="min-[961px]:hidden"
      items={[
        { href: `/${lang}`, label: t(lang, "home"), icon: <Home {...icon} />, active: page === "/" },
        { href: `/${lang}/products`, label: t(lang, "products"), icon: <LayoutGrid {...icon} />, active: page.startsWith("/product") },
        { href: `/${lang}/cart`, label: t(lang, "cart"), icon: <ShoppingCart {...icon} />, active: page === "/cart" || page === "/checkout", badge: ready ? count : 0 },
        { href: `/${lang}/request-quote`, label: t(lang, "quote"), icon: <FileText {...icon} />, highlight: true, active: page === "/request-quote" },
        { href: tel, label: t(lang, "call"), icon: <Phone {...icon} /> },
      ]}
    />
  );
}
