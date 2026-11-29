"use client";

import React from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

function ContourSVG({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 300"
      fill="none"
      className={`zy-motion-drift ${className ?? ""}`}
      aria-hidden="true"
      style={{ animation: "zy-contour-drift 90s linear infinite" }}
    >
      {Array.from({ length: 18 }, (_, i) => (
        <ellipse
          key={i}
          cx="150"
          cy="150"
          rx={35 + i * 9}
          ry={24 + i * 6}
          stroke={`rgba(162,139,255,${(0.18 + (i % 5) * 0.075).toFixed(2)})`}
          strokeWidth="1"
          fill="none"
          transform={`rotate(${(i * 13) % 360} 150 150)`}
        />
      ))}
    </svg>
  );
}

function LetterReveal({
  char,
  delay,
  reducedMotion,
}: {
  char: string;
  delay: number;
  reducedMotion: boolean;
}) {
  if (char === " ") return <span>&nbsp;</span>;
  return (
    <span
      className="inline-block"
      style={{
        // Extra vertical room so descenders/ascenders are never clipped
        overflow: "clip",
        lineHeight: "1.0",
        paddingBottom: "0.08em",
      }}
    >
      <motion.span
        className="inline-block"
        // Default visible — reveal enhances, never hides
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

export function GiantWordmarkSection() {
  const reducedMotion = usePrefersReducedMotion();
  const wordmarkStyle: React.CSSProperties = {
    fontFamily: "var(--font-sora), var(--font-display), sans-serif",
    fontWeight: 700,
    fontSize: "clamp(72px, 17vw, 300px)",
    letterSpacing: "-0.04em",
    lineHeight: 0.88,
    color: "var(--zy-text)",
  };

  return (
    <section
      className="py-20 relative overflow-hidden text-center"
      style={{ background: "var(--zy-bg)" }}
    >
      {/* Contour behind */}
      <ContourSVG className="pointer-events-none absolute inset-0 w-full h-full opacity-20" />

      <div className="max-w-screen-2xl mx-auto px-6 relative z-10">
        {/* Label */}
        <p
          className="text-xs font-mono tracking-widest uppercase mb-8"
          style={{ color: "var(--zy-muted)" }}
        >
          LEARN DATA SCIENCE BY SEEING IT WORK
        </p>

        {/* Desktop: single row */}
        <div className="hidden md:flex items-center justify-center" style={wordmarkStyle}>
          {"ZERO".split("").map((ch, i) => (
            <LetterReveal key={`z${i}`} char={ch} delay={i * 0.05} reducedMotion={reducedMotion} />
          ))}
          {/* Mint bar */}
          <span
            className="inline-block self-center rounded-sm mx-[0.04em]"
            style={{
              width: "0.06em",
              height: "0.55em",
              background: "var(--zy-data)",
              flexShrink: 0,
            }}
          />
          {"YAWN".split("").map((ch, i) => (
            <LetterReveal key={`y${i}`} char={ch} delay={0.2 + i * 0.05} reducedMotion={reducedMotion} />
          ))}
        </div>

        {/* Mobile: stacked */}
        <div className="flex md:hidden flex-col items-center" style={wordmarkStyle}>
          <div>{"ZERO".split("").map((ch, i) => <LetterReveal key={i} char={ch} delay={i * 0.05} reducedMotion={reducedMotion} />)}</div>
          <div>{"YAWN".split("").map((ch, i) => <LetterReveal key={i} char={ch} delay={0.2 + i * 0.05} reducedMotion={reducedMotion} />)}</div>
        </div>
      </div>
    </section>
  );
}
