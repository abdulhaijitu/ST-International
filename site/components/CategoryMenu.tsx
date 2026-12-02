"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Beaker, ChevronDown, Droplets, FlaskConical, GraduationCap, HardHat, LayoutGrid, Package, Scale, ShieldCheck, Shirt, TestTubes, type LucideIcon } from "lucide-react";
import type { Category } from "@/lib/data";
import { Lang, t } from "@/lib/i18n";

const ICONS: Record<string, LucideIcon> = {
  "lab-equipment": FlaskConical, "glass-plasticware": Beaker, weighing: Scale, "water-soil-testing": Droplets,
  "textile-lab": Shirt, "civil-soil-testing": HardHat, safety: ShieldCheck, "education-kits": GraduationCap,
  "consumables-test-kits": TestTubes, other: Package,
};

// Desktop category bar: one "All categories" button that opens a panel with every category, plus the
// first few categories as direct links. Opens on click or mouse-over; closes on Esc, outside click,
// or when the page changes. Phones use the bottom dock and the products page instead.
export default function CategoryMenu({ lang, cats }: { lang: Lang; cats: Category[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const path = usePathname();
  const current = useSearchParams().get("cat");

  useEffect(() => { setOpen(false); }, [path, current]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); box.current?.querySelector("button")?.focus(); } };
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  const hover = (to: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(to), to ? 80 : 220);
  };
  const href = (slug?: string) => `/${lang}/products${slug ? `?cat=${slug}` : ""}`;

  return (
    <div className="cbar"><div className="wrap" ref={box} onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <button type="button" className="cbtn" aria-expanded={open} aria-controls="cpanel" onClick={() => { clearTimeout(timer.current); setOpen((v) => !v); }}>
        <LayoutGrid size={18} aria-hidden /> {t(lang, "allCategories")} <ChevronDown size={16} aria-hidden className={open ? "up" : ""} />
      </button>
      <nav className="clinks" aria-label={t(lang, "category")}>
        {cats.slice(0, 5).map((c) => <Link key={c.slug} href={href(c.slug)} className={current === c.slug ? "on" : ""}>{c[lang]}</Link>)}
        <Link href={href()} className="call">{t(lang, "allProducts")} →</Link>
      </nav>
      <div className="cpanel" id="cpanel" hidden={!open}>
        <ul>
          {cats.map((c) => {
            const Icon = ICONS[c.slug] ?? Package;
            return (
              <li key={c.slug}>
                <Link href={href(c.slug)} className={current === c.slug ? "on" : ""}>
                  <span className="cic"><Icon size={22} strokeWidth={1.8} aria-hidden /></span>
                  <span><b>{c[lang]}</b><small>{c.hint}</small></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div></div>
  );
}
