"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Lang, t, taka } from "@/lib/i18n";
import ProductImage from "./ProductImage";

type Hit = { slug: string; name: string; model: string; cat: string; price: number | null; imageUrl: string };
type Result = { products: Hit[]; categories: { slug: string; name: string }[]; fallback: boolean; total: number };

// Header search with live suggestions. Without JavaScript it is still a plain form that opens the
// products page. Keys: Down/Up to move, Enter to open, Esc to close.
export default function SearchBox({ lang }: { lang: Lang }) {
  const router = useRouter();
  const path = usePathname();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const term = q.trim();

  useEffect(() => {
    if (term.length < 2) { setRes(null); return; }
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?lang=${lang}&q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: Result | null) => { if (d) { setRes(d); setActive(-1); } })
        .catch(() => {});
    }, 180);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [term, lang]);

  useEffect(() => { setOpen(false); }, [path]); // moved to another page

  const allHref = `/${lang}/products?q=${encodeURIComponent(term)}`;
  const options = !res ? [] : [
    ...res.categories.map((c) => `/${lang}/products?cat=${c.slug}`),
    ...res.products.map((p) => `/${lang}/product/${p.slug}`),
    ...(res.fallback ? [] : [allHref]),
  ];
  const show = open && res !== null && term.length >= 2;
  const go = (href: string) => { setOpen(false); router.push(href); };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { setOpen(false); return; }
    if (!show || options.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % options.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i <= 0 ? options.length - 1 : i - 1)); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); go(options[active]); }
  };

  let n = -1; // running option number, in the same order as `options`
  const opt = (href: string, body: React.ReactNode, cls = "") => {
    n++;
    return (
      <li key={href} id={`sopt-${n}`} role="option" aria-selected={n === active} className={`${cls}${n === active ? " on" : ""}`}>
        <Link href={href} tabIndex={-1} onClick={() => setOpen(false)}>{body}</Link>
      </li>
    );
  };

  return (
    <div className="swrap" ref={wrap} onBlur={(e) => { if (!wrap.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <form className="search" action={`/${lang}/products`} role="search" onSubmit={() => setOpen(false)}>
        <input
          name="q" value={q} autoComplete="off" enterKeyHint="search"
          placeholder={t(lang, "searchPh")} aria-label={t(lang, "search")}
          role="combobox" aria-expanded={show} aria-controls="sdrop" aria-autocomplete="list"
          aria-activedescendant={show && active >= 0 ? `sopt-${active}` : undefined}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        <button type="submit">{t(lang, "search")}</button>
      </form>
      {show && res && (
        <ul className="sdrop" id="sdrop" role="listbox" aria-label={t(lang, "suggestions")}>
          {res.fallback && <li className="shead" role="presentation">{t(lang, "noExact")}</li>}
          {res.categories.map((c) => opt(`/${lang}/products?cat=${c.slug}`, <><span className="scat">{t(lang, "category")}</span><b>{c.name}</b></>, "srow"))}
          {res.products.map((p) => opt(`/${lang}/product/${p.slug}`, (
            <>
              <span className="sthumb"><ProductImage src={p.imageUrl || undefined} alt="" fallback="" /></span>
              <span className="sinfo"><b>{p.name}</b><small>{[p.model, p.cat].filter(Boolean).join(" · ")}</small></span>
              {p.price != null && <span className="sprice">{taka(p.price)}</span>}
            </>
          ), "sprod"))}
          {!res.fallback && opt(allHref, <>{t(lang, "seeAll")} “{term}” ({res.total}) →</>, "sall")}
        </ul>
      )}
    </div>
  );
}
