"use client";
// Wordmark footer (21st.dev), adapted: shared cn(), next/link, a logo slot, legal links,
// Bangla-safe headings, and a large name sized to fit a long wordmark on one line.
import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

// at least 44 px tall wherever a finger taps it
const tap = "max-md:inline-flex max-md:min-h-11 max-md:items-center pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center";
const heading = "m-0 text-[12px] font-semibold tracking-[0.12em] uppercase [&:lang(bn)]:text-[14px] [&:lang(bn)]:tracking-normal";

export type FooterLink = { label: string; href: string };
export type FooterColumn = { title: string; links: FooterLink[] };

export interface WordmarkFooterProps extends React.HTMLAttributes<HTMLElement> {
  name: string;
  year: number;
  brand?: React.ReactNode;
  description?: React.ReactNode;
  navLabel?: string;
  columns: FooterColumn[];
  legalLinks?: FooterLink[];
  /** A small credit line under the copyright row, e.g. who built the site. */
  credit?: { prefix: string; label: string; href: string };
}

export function WordmarkFooter({ name, year, brand, description, navLabel = "Footer", columns, legalLinks = [], credit, className, ...props }: WordmarkFooterProps) {
  return (
    <footer className={cn("relative overflow-hidden bg-background text-foreground", className)} {...props}>
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 pt-14 pb-10 max-md:gap-6 max-md:pt-10 max-md:pb-6 md:grid-cols-12">
        <div className="md:col-span-4">
          {brand}
          <span className="block text-[24px] leading-tight font-bold">{name}</span>
          {description && <div className="mt-3 max-w-[320px] text-[14px] leading-[22px] text-muted-foreground">{description}</div>}
        </div>
        <nav aria-label={navLabel} className="grid grid-cols-3 gap-6 max-md:hidden md:col-span-8">
          {columns.map((col) => (
            <div key={col.title} className="min-w-0">
              <p className={heading}>{col.title}</p>
              <ul className="mx-0 mt-4 mb-0 grid list-none gap-2.5 p-0 pointer-coarse:mt-2 pointer-coarse:gap-0">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className={cn("text-[14px] wrap-anywhere text-muted-foreground transition-colors hover:text-foreground", tap)}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        {/* phones: each column folds away; tap a heading to open it */}
        <nav aria-label={navLabel} className="-mx-3 grid gap-1 md:hidden">
          {columns.map((col) => (
            <details key={col.title} className="group rounded-2xl open:bg-foreground/5">
              <summary className="flex h-13 cursor-pointer list-none items-center justify-between px-3 [&::-webkit-details-marker]:hidden">
                <span className={heading}>{col.title}</span>
                <Plus className="size-4 text-muted-foreground transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true" />
              </summary>
              <ul className="m-0 list-none px-3 pb-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="block py-3 text-[15px] wrap-anywhere text-muted-foreground">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
      </div>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-5 pb-4 text-[13px] text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="m-0 tabular-nums">© {year} {name}</p>
        {legalLinks.length > 0 && (
          <span className="flex flex-wrap gap-x-4">
            {legalLinks.map((l) => <Link key={l.href} href={l.href} className={cn("hover:text-foreground", tap)}>{l.label}</Link>)}
          </span>
        )}
      </div>
      {credit && (
        <p className="mx-auto mt-0 mb-0 w-full max-w-[1200px] px-5 pb-4 text-[13px] text-muted-foreground">
          {credit.prefix}{" "}
          <a href={credit.href} target="_blank" rel="noopener" className={cn("font-semibold text-foreground underline-offset-4 hover:underline", tap)}>{credit.label}</a>
        </p>
      )}
      {/* the name, set large and fading into the background */}
      <p
        aria-hidden="true"
        className="pointer-events-none m-0 -mb-[0.15em] bg-linear-to-b from-primary/30 to-transparent to-85% bg-clip-text text-center text-[clamp(32px,11.5vw,168px)] leading-none font-bold tracking-[-0.03em] whitespace-nowrap text-transparent select-none"
      >
        {name}
      </p>
    </footer>
  );
}

export default WordmarkFooter;
