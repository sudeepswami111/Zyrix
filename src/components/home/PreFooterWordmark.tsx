"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

const LETTERS = ["Z", "Y", "R", "I", "X"] as const;

function AnimatedLetter({
  char,
  index,
  inView,
  reducedMotion,
}: {
  char: string;
  index: number;
  inView: boolean;
  reducedMotion: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const isMint = char === "X";

  return (
    <span
      className="relative inline-block cursor-default select-none"
      style={{
        overflow: "clip",
        lineHeight: 1.0,
        paddingTop: "0.08em",
        paddingBottom: "0.12em",
      }}
      onMouseEnter={() => {
        if (!reducedMotion) setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.span
        className="inline-block"
        initial={reducedMotion ? false : { y: "105%", opacity: 0, rotateX: 25 }}
        animate={
          reducedMotion || inView
            ? {
                y: hovered ? "-0.06em" : "0%",
                opacity: 1,
                rotateX: 0,
                scale: hovered ? 1.04 : 1,
              }
            : { y: "105%", opacity: 0, rotateX: 25 }
        }
        transition={
          hovered
            ? { type: "spring", stiffness: 320, damping: 18 }
            : {
                duration: 0.75,
                delay: index * 0.065,
                ease: [0.22, 1, 0.36, 1],
              }
        }
        style={{
          willChange: "transform, opacity",
          color: hovered
            ? isMint
              ? "var(--zy-data)"
              : "var(--zy-accent)"
            : "var(--zy-text)",
          textShadow: hovered
            ? isMint
              ? "0 0 42px rgba(63, 224, 190, 0.45)"
              : "0 0 42px rgba(162, 139, 255, 0.45)"
            : "none",
          transition: "color 180ms ease, text-shadow 220ms ease",
        }}
      >
        {char}
      </motion.span>
    </span>
  );
}

export function PreFooterWordmark() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Observe the stationary section element (never a translated child) with a tiny threshold
  // so it always triggers reliably even at the very bottom of the page.
  const isInView = useInView(sectionRef, { once: true, amount: 0.05 });

  // Scroll-linked subtle scale + aura rise
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end end"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
  });
  const wordmarkScale = useTransform(smoothScroll, [0, 1], [0.92, 1]);
  const glowScale = useTransform(smoothScroll, [0, 1], [0.85, 1.1]);
  const glowOpacity = useTransform(smoothScroll, [0, 0.7, 1], [0.2, 0.75, 1]);

  // Interactive cursor spotlight across the wordmark
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 60,
    active: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, active: true });
  };

  const wordmarkStyle: React.CSSProperties = {
    fontFamily: "var(--font-sora), var(--font-display), sans-serif",
    fontWeight: 700,
    fontSize: "clamp(88px, 20vw, 340px)",
    letterSpacing: "-0.04em",
    lineHeight: 0.9,
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className="pt-16 sm:pt-24 pb-4 relative overflow-hidden text-center"
      style={{ background: "var(--zy-bg)" }}
      aria-label="Zyrix"
    >
      {/* Subtle orbital rings behind the wordmark */}
      <svg
        viewBox="0 0 600 260"
        fill="none"
        aria-hidden="true"
        className="zy-motion-drift pointer-events-none absolute inset-0 w-full h-full opacity-25"
        style={{ animation: "zy-contour-drift 75s linear infinite" }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse
            key={i}
            cx="300"
            cy="210"
            rx={130 + i * 52}
            ry={48 + i * 24}
            stroke={i % 2 === 0 ? "var(--zy-accent)" : "var(--zy-data)"}
            strokeOpacity={0.22 - i * 0.03}
            strokeWidth="1"
            strokeDasharray={i % 2 === 1 ? "4 8" : undefined}
          />
        ))}
      </svg>

      {/* Interactive pointer spotlight */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(124, 92, 255, 0.22), rgba(63, 224, 190, 0.08) 45%, transparent 72%)`,
          }}
        />
      )}

      {/* Small mono kicker above the wordmark */}
      <motion.div
        className="relative z-10 mb-3 sm:mb-4 flex items-center justify-center gap-2 text-[11px] font-mono tracking-[0.22em] uppercase"
        style={{ color: "var(--zy-muted)" }}
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={reducedMotion || isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <span
          className="inline-block w-1.5 h-1.5 rounded-full"
          style={{ background: "var(--zy-data)", boxShadow: "0 0 8px var(--zy-data)" }}
        />
        <span>EVERY CONCEPT · MADE VISUAL</span>
      </motion.div>

      {/* Giant ZYRIX Wordmark */}
      <motion.div
        className="relative z-10 px-4"
        style={reducedMotion ? undefined : { scale: wordmarkScale }}
      >
        <div className="inline-flex items-baseline justify-center" style={wordmarkStyle}>
          {LETTERS.map((ch, i) => (
            <AnimatedLetter
              key={ch}
              char={ch}
              index={i}
              inView={isInView}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </motion.div>

      {/* Bottom horizon shimmer line */}
      <motion.div
        aria-hidden="true"
        className="relative z-10 mx-auto mt-2 h-px max-w-4xl"
        initial={reducedMotion ? false : { scaleX: 0, opacity: 0 }}
        animate={reducedMotion || isInView ? { scaleX: 1, opacity: 0.7 } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, var(--zy-accent) 35%, var(--zy-data) 65%, transparent 100%)",
        }}
      />

      {/* Violet + Mint aura rising from bottom */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-44 origin-bottom"
        style={{
          scale: reducedMotion ? 1 : glowScale,
          opacity: reducedMotion ? 0.75 : glowOpacity,
          background:
            "radial-gradient(ellipse 65% 90% at 50% 100%, rgba(124,92,255,0.34) 0%, rgba(63,224,190,0.08) 45%, transparent 75%)",
        }}
      />
    </section>
  );
}
