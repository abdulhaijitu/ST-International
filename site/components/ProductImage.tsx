"use client";
import { ReactNode, useState } from "react";

// Shows the product photo. If the link is missing or the picture fails to load (old storage removed,
// network error), it falls back to the neutral placeholder instead of a broken-image icon.
export default function ProductImage({ src, alt, fallback, priority = false }: { src?: string; alt: string; fallback: ReactNode; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span aria-hidden>{fallback}</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
