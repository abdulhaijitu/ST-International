"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { Lang, t } from "@/lib/i18n";

export function CartLink({ lang }: { lang: Lang }) {
  const { count, ready } = useCart();
  return (
    <Link className="cartlink" href={`/${lang}/cart`} aria-label={`${t(lang, "cart")}${ready ? ` (${count})` : ""}`}>
      🛒 <span className="cartn" aria-hidden>{ready ? count : 0}</span>
    </Link>
  );
}

export function AddToCart({ slug, lang, className = "btn g" }: { slug: string; lang: Lang; className?: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={className} onClick={() => { add(slug); setDone(true); setTimeout(() => setDone(false), 1500); }}>
      {done ? `✓ ${t(lang, "added")}` : t(lang, "addCart")}
    </button>
  );
}
