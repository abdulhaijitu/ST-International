"use client";
// Floating dock navigation (21st.dev), adapted: items are real links, the active one follows the
// address, labels are always visible (phones have no hover) and the magnify effect is mouse-only.
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DockItem {
  icon: ReactNode;
  label: string;
  href: string;
  active?: boolean;
  badge?: number;
  highlight?: boolean;
}

export function FloatingDockNav({ items, label = "Dock", className }: { items: DockItem[]; label?: string; className?: string }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const scale = (i: number) => (hovered === null ? 1 : ([1.18, 1.09, 1.04][Math.abs(hovered - i)] ?? 1));

  return (
    <nav
      aria-label={label}
      className={cn("pointer-events-none fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(8px,env(safe-area-inset-bottom))]", className)}
    >
      <ul className="pointer-events-auto mx-auto my-0 flex max-w-md list-none items-end gap-1 rounded-2xl border border-solid border-black/10 bg-white/90 p-1.5 shadow-2xl backdrop-blur-xl">
        {items.map((item, i) => (
          <li key={item.href} className="min-w-0 flex-1">
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
              onPointerLeave={() => setHovered(null)}
              style={{ transform: `scale(${scale(i)})` }}
              className={cn(
                "relative flex h-13 origin-bottom flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] leading-tight text-muted transition-[transform,background-color,color] duration-300 ease-out active:bg-black/5 motion-reduce:transition-none",
                item.active && "bg-brand-light font-semibold text-brand",
                item.highlight && "bg-accent font-bold text-[#2b1d00]",
              )}
            >
              <span className="relative" aria-hidden="true">
                {item.icon}
                {!!item.badge && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-4 rounded-full bg-accent px-1 text-center text-[10px] leading-4 font-bold text-[#2b1d00]">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="max-w-full truncate px-0.5">{item.label}</span>
              {!!item.badge && <span className="sr-only">({item.badge})</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
