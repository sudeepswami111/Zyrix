"use client";

import React from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

function LetterReveal({ char, delay, reducedMotion }: { char: string; delay: number; reducedMotion: boolean }) {
  if (char === " ") return <span>&nbsp;</span>;
  return (
    <span
      className="inline-block"
      style={{ overflow: "clip", lineHeight: "1.0", paddingBottom: "0.08em" }}
    >
      <motion.span
        className="inline-block"
        initial={reducedMotion ? false : { y: "108%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -60px 0px" }}
        transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ willChange: "transform" }}
      >
        {char}
      </motion.span>
    </span>
  );
}

export function PreFooterWordmark() {
  const reducedMotion = usePrefersReducedMotion();
  const wordmarkStyle: React.CSSProperties = {
    fontFamily: "var(--font-sora), var(--font-display), sans-serif",
    fontWeight: 700,
    fontSize: "clamp(100px, 20vw, 380px)",
    letterSpacing: "-0.04em",
    lineHeight: 0.88,
    color: "var(--zy-text)",
  };

  return (
    <section
      className="pt-20 pb-0 relative overflow-hidden text-center"
      style={{ background: "var(--zy-bg)" }}
    >
      <div className="relative z-10">
        <div style={wordmarkStyle}>
          {"ZYRIX".split("").map((ch, i) => (
            <LetterReveal key={i} char={ch} delay={i * 0.06} reducedMotion={reducedMotion} />
          ))}
        </div>
      </div>

      {/* Violet glow rising from bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-32"
        style={{
          background: "radial-gradient(ellipse at 50% 100%, rgba(124,92,255,0.3) 0%, transparent 70%)",
        }}
      />
    </section>
  );
}
