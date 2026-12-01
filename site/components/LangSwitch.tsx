"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { Lang } from "@/lib/i18n";

export default function LangSwitch({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}`;
  const qs = useSearchParams().toString();
  const swap = (to: Lang) => path.replace(/^\/(en|bn)/, `/${to}`) + (qs ? `?${qs}` : "");
  return (
    <span className="lang" role="group" aria-label="Language">
      <Link href={swap("en")} hrefLang="en" lang="en" className={lang === "en" ? "on" : ""} aria-current={lang === "en" ? "true" : undefined}>EN</Link>
      <Link href={swap("bn")} hrefLang="bn" lang="bn" className={lang === "bn" ? "on" : ""} aria-current={lang === "bn" ? "true" : undefined}>বাং</Link>
    </span>
  );
}
