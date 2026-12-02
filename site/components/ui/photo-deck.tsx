"use client";
// Photo deck (21st.dev), adapted for the home page hero: an `intro` slot for the page headline,
// product cards that link to their pages, translated button labels, and reduced-motion support.
import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence, MotionConfig, useMotionValue, useTransform, useReducedMotion, animate, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import ProductImage from "@/components/ProductImage";
import { cn } from "@/lib/utils";

/* ---------- odometer ---------- */

function Reel({ digit, lh }: { digit: number; lh: number }) {
  return (
    <span className="inline-block overflow-hidden align-top" style={{ height: lh }}>
      <motion.span className="flex flex-col" initial={false} animate={{ y: -digit * lh }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
        {Array.from({ length: 10 }).map((_, d) => (
          <span key={d} className="block text-center" style={{ height: lh, lineHeight: `${lh}px` }}>{d}</span>
        ))}
      </motion.span>
    </span>
  );
}

function Odometer({ value, size = 15, pad = 2 }: { value: number; size?: number; pad?: number }) {
  const lh = Math.round(size * 1.2);
  const chars = String(value).padStart(pad, "0").split("");
  return (
    <span className="inline-flex tabular-nums" style={{ fontSize: size, height: lh }} role="img" aria-label={String(value)}>
      <span aria-hidden className="inline-flex select-none">
        {chars.map((c, i) => <Reel key={chars.length - i} digit={Number(c)} lh={lh} />)}
      </span>
    </span>
  );
}

/* ---------- deck ---------- */

export interface DeckPhoto {
  src: string;
  title: string;
  place: string;
  note?: string;
  href: string;
}

export interface PhotoDeckProps {
  photos: DeckPhoto[];
  label: string;
  prevLabel: string;
  nextLabel: string;
  intro?: React.ReactNode;
  className?: string;
}

const tilt = [-2.5, 3, -4, 2];
const ease: [number, number, number, number] = [0.42, 0, 0, 1];
const fade = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

export function PhotoDeck({ photos, label, prevLabel, nextLabel, intro, className }: PhotoDeckProps) {
  const [order, setOrder] = React.useState(() => photos.map((_, i) => i));
  const [leaving, setLeaving] = React.useState<{ id: number; dir: 1 | -1 } | null>(null);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-14, 0, 14]);
  const busy = React.useRef(false);
  const entering = React.useRef(false);
  const dragged = React.useRef(false);
  const calm = useReducedMotion();

  const next = React.useCallback(
    (dir: 1 | -1 = 1) => {
      if (busy.current) return;
      busy.current = true;
      setLeaving({ id: order[0], dir });
      animate(x, dir * 520, { duration: calm ? 0 : 0.4, ease: [0.42, 0, 1, 1] }).then(() => {
        setOrder((o) => [...o.slice(1), o[0]]);
        x.set(0);
        setLeaving(null);
        busy.current = false;
      });
    },
    [order, x, calm],
  );

  const prev = React.useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    entering.current = true;
    setLeaving({ id: order[order.length - 1], dir: -1 });
    setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
  }, [order]);

  // the previous card flies back in from the left, the reverse of next
  React.useLayoutEffect(() => {
    if (!entering.current) return;
    entering.current = false;
    x.set(-520);
    animate(x, 0, { duration: calm ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }).then(() => {
      setLeaving(null);
      busy.current = false;
    });
  }, [order, x, calm]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x;
    const v = info.velocity.x;
    const flick = Math.abs(v) > 600 && Math.abs(dx) > 40 && Math.sign(v) === Math.sign(dx);
    if (Math.abs(dx) > 100 || flick) next(dx > 0 ? 1 : -1);
    else animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
  };

  if (photos.length === 0) return <div className={className}>{intro}</div>;

  const current = photos[order[0]];
  const visible = order.slice(0, 4);
  const button = "grid size-11 cursor-pointer place-items-center rounded-[10px] border border-solid";

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("grid w-full grid-cols-1 items-center gap-8 min-[961px]:grid-cols-[1.15fr_.85fr] min-[961px]:gap-14", className)}>
        {/* copy column */}
        <div className="flex min-w-0 flex-col gap-7">
          {intro}
          <div role="region" aria-roledescription="carousel" aria-label={label} onKeyDown={onKeyDown} className="border-0 border-t border-solid border-white/15 pt-5">
            {/* fixed height so the page does not jump between short and long names */}
            <div className="h-28 overflow-hidden" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={order[0]} initial="hidden" animate="show" exit="exit" variants={{ show: { transition: { staggerChildren: 0.05 } } }}>
                  <motion.p variants={fade} className="m-0! text-[13px]! text-[#a9d4c4]!">{current.place}</motion.p>
                  <motion.div variants={fade} className="mt-1">
                    <Link href={current.href} className="line-clamp-2 text-[19px] leading-snug font-semibold text-white hover:underline">{current.title}</Link>
                  </motion.div>
                  {current.note && <motion.p variants={fade} className="m-0! mt-1! line-clamp-2 text-[14px]! text-[#cfe5dc]!">{current.note}</motion.p>}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-4 flex items-center justify-between gap-6">
              <div className="flex items-center gap-1.5 text-[15px] text-white">
                <Odometer value={order[0] + 1} />
                <span className="text-white/50">/</span>
                <span className="text-white/50 tabular-nums">{String(photos.length).padStart(2, "0")}</span>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={prev} aria-label={prevLabel} className={cn(button, "border-white/50 bg-transparent text-white")}>
                  <ArrowLeft className="size-[18px]" aria-hidden />
                </button>
                <button type="button" onClick={() => next(1)} aria-label={nextLabel} className={cn(button, "border-white bg-white text-brand")}>
                  <ArrowRight className="size-[18px]" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* deck: swipe or drag the top card; a plain click opens the product */}
        <div className="relative mx-auto mt-4 aspect-[4/5] w-full max-w-[min(340px,78vw)] select-none">
          {visible.slice().reverse().map((id) => {
            const depth = visible.indexOf(id);
            const isTop = depth === 0;
            const p = photos[id];
            return (
              <motion.div
                key={id}
                className={cn("absolute inset-0", !isTop && "pointer-events-none")}
                style={{ zIndex: 10 - depth }}
                initial={false}
                animate={{ scale: 1 - depth * 0.045, y: depth * -18, rotate: isTop ? 0 : tilt[depth % tilt.length], opacity: depth > 2 ? 0 : 1 }}
                transition={{ duration: 0.6, ease }}
              >
                <motion.div
                  className={cn("h-full w-full overflow-hidden rounded-[14px] bg-white shadow-xl", isTop && "cursor-grab touch-pan-y active:cursor-grabbing")}
                  style={isTop ? { x, rotate } : undefined}
                  drag={isTop && !leaving ? "x" : false}
                  dragMomentum={false}
                  onPointerDown={() => { dragged.current = false; }}
                  onDragStart={() => { dragged.current = true; }}
                  onDragEnd={isTop ? onDragEnd : undefined}
                >
                  <Link
                    href={p.href}
                    tabIndex={-1}
                    aria-hidden
                    draggable={false}
                    onClick={(e) => dragged.current && e.preventDefault()}
                    className="grid h-full w-full place-items-center p-4 text-center text-muted [&_img]:pointer-events-none [&_img]:h-full [&_img]:min-h-0 [&_img]:w-full [&_img]:object-contain"
                  >
                    <ProductImage src={p.src} alt={p.title} fallback={p.title} priority={depth < 2} />
                  </Link>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </MotionConfig>
  );
}

export default PhotoDeck;
