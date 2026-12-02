"use client";
// The word-by-word blur-in text effect from the 21st.dev animated testimonials, as its own piece
// so page headings can use it. Screen readers get the plain text; reduced-motion users get no blur.
import { motion, MotionConfig } from "motion/react";

export function AnimatedText({ text, className }: { text: string; className?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <span className={className} aria-label={text} role="text">
        {text.split(" ").map((word, i, all) => (
          <motion.span
            key={i}
            aria-hidden
            initial={{ filter: "blur(10px)", opacity: 0, y: 8 }}
            animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut", delay: 0.08 * i }}
            style={{ display: "inline-block", whiteSpace: "pre" }}
          >
            {word}{i < all.length - 1 ? " " : ""}
          </motion.span>
        ))}
      </span>
    </MotionConfig>
  );
}

export default AnimatedText;
