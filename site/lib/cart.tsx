"use client";
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Line = { slug: string; qty: number };
type Ctx = { lines: Line[]; count: number; ready: boolean; add: (slug: string, n?: number) => void; setQty: (slug: string, n: number) => void; remove: (slug: string) => void; clear: () => void };

const KEY = "st_cart_v1";
const C = createContext<Ctx | null>(null);
const clamp = (n: number) => Math.max(1, Math.min(99, Math.floor(n) || 1));

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(raw)) setLines(raw.filter((l) => l && typeof l.slug === "string").map((l) => ({ slug: l.slug, qty: clamp(l.qty) })));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} }, [lines, ready]);

  const add = useCallback((slug: string, n = 1) => setLines((ls) => ls.some((l) => l.slug === slug) ? ls.map((l) => l.slug === slug ? { ...l, qty: clamp(l.qty + n) } : l) : [...ls, { slug, qty: clamp(n) }]), []);
  const setQty = useCallback((slug: string, n: number) => setLines((ls) => ls.map((l) => l.slug === slug ? { ...l, qty: clamp(n) } : l)), []);
  const remove = useCallback((slug: string) => setLines((ls) => ls.filter((l) => l.slug !== slug)), []);
  const clear = useCallback(() => setLines([]), []);
  const value = useMemo(() => ({ lines, count: lines.reduce((a, l) => a + l.qty, 0), ready, add, setQty, remove, clear }), [lines, ready, add, setQty, remove, clear]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useCart() {
  const c = useContext(C);
  if (!c) throw new Error("CartProvider missing");
  return c;
}
