"use client";
import { useEffect, useState } from "react";

// Floating button, appears after the visitor has scrolled down a screen or so.
export default function BackToTop({ label }: { label: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const up = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    // move keyboard focus to the top of the page so tabbing continues from there
    (document.querySelector(".skip") as HTMLElement | null)?.focus({ preventScroll: true });
  };

  return (
    <button type="button" className={`totop${show ? " on" : ""}`} onClick={up} aria-label={label} title={label} tabIndex={show ? 0 : -1} aria-hidden={!show}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
    </button>
  );
}
