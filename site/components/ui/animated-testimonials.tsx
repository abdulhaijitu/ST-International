"use client";
// Animated testimonials (21st.dev), adapted: uses the motion and lucide packages already in the
// project, fixed tilt angles (random ones differ between server and browser), site colours,
// translated button labels, and an initials card when a customer has no photo.
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type Testimonial = { quote: string; name: string; designation: string; src?: string };

const tilts = [-6, 5, -3, 8, -8, 4];

export function AnimatedTestimonials({
  testimonials, autoplay = false, prevLabel, nextLabel, className,
}: { testimonials: Testimonial[]; autoplay?: boolean; prevLabel: string; nextLabel: string; className?: string }) {
  const [active, setActive] = useState(0);
  const n = testimonials.length;
  const next = () => setActive((p) => (p + 1) % n);
  const prev = () => setActive((p) => (p - 1 + n) % n);

  useEffect(() => {
    if (!autoplay || n < 2) return;
    const id = setInterval(() => setActive((p) => (p + 1) % n), 6000);
    return () => clearInterval(id);
  }, [autoplay, n]);

  if (n === 0) return null;
  const current = testimonials[active];
  const button = "grid size-11 cursor-pointer place-items-center rounded-full border border-solid border-black/10 bg-white text-brand hover:bg-brand-light";

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("mx-auto grid max-w-4xl grid-cols-1 items-center gap-8 md:grid-cols-[2fr_3fr] md:gap-14", className)}>
        <div className="relative mx-auto aspect-square w-full max-w-[min(280px,70vw)]">
          {testimonials.map((item, i) => {
            const on = i === active;
            return (
              <motion.div
                key={item.name}
                initial={false}
                animate={{ opacity: on ? 1 : 0.6, scale: on ? 1 : 0.94, rotate: on ? 0 : tilts[i % tilts.length], zIndex: on ? n + 1 : n - i, y: on ? [0, -40, 0] : 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="absolute inset-0 origin-bottom overflow-hidden rounded-3xl bg-brand shadow-lg"
              >
                {item.src ? (
                  <Image src={item.src} alt="" fill sizes="280px" draggable={false} className="object-cover" />
                ) : (
                  <span aria-hidden className="grid h-full w-full place-items-center text-7xl font-bold text-white/30">
                    {item.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <motion.figure key={active} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.25 }} className="m-0" aria-live="polite">
            <Quote className="size-7 text-accent" aria-hidden />
            <blockquote className="mx-0 mt-3 mb-0 text-lg leading-relaxed text-[#34403b]">{current.quote}</blockquote>
            <figcaption className="mt-5">
              <div className="text-lg font-bold text-[#18201d]">{current.name}</div>
              <div className="text-sm text-muted">{current.designation}</div>
            </figcaption>
          </motion.figure>
          {n > 1 && (
            <div className="flex gap-3">
              <button type="button" onClick={prev} aria-label={prevLabel} className={button}><ArrowLeft className="size-5" aria-hidden /></button>
              <button type="button" onClick={next} aria-label={nextLabel} className={button}><ArrowRight className="size-5" aria-hidden /></button>
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}

export default AnimatedTestimonials;
