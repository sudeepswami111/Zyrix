"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, MotionValue } from "framer-motion";
import { PlayCircle, BookOpen, SquareTerminal, Box } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

/* ── Card data ──────────────────────────────────────────────────────── */
const CARDS = [
  {
    icon: PlayCircle,
    title: "Watch",
    desc: "A narrated walkthrough of every concept.",
    // Final resting position (desktop absolute layout)
    finalLeft: "2%",
    finalTop: "10%",
    finalRotate: -2,
    // Drop-in params
    stagger: 0.00,       // offset in q
    dropRot: -12,        // starting rotation in degrees
  },
  {
    icon: BookOpen,
    title: "Story",
    desc: "Learn through Asha's story.",
    finalRight: "2%",
    finalTop: "10%",
    finalRotate: 2.5,
    stagger: 0.05,
    dropRot: 12,
  },
  {
    icon: SquareTerminal,
    title: "Sandbox",
    desc: "Run real Python in your browser.",
    finalLeft: "4%",
    finalBottom: "10%",
    finalRotate: 1.5,
    stagger: 0.10,
    dropRot: -8,
  },
  {
    icon: Box,
    title: "3D",
    desc: "See the code run in 3D.",
    finalRight: "3%",
    finalBottom: "10%",
    finalRotate: -3,
    stagger: 0.15,
    dropRot: 10,
  },
] as const;

/* ── Mobile card — hooks at top-level, NOT inside .map() ───────────── */
function MobileDropCard({
  card,
  smoothQ,
}: {
  card: (typeof CARDS)[number];
  smoothQ: MotionValue<number>;
}) {
  const { stagger, dropRot, finalRotate, icon: Icon, title, desc } = card;
  const dropStart = Math.min(0.10 + stagger, 0.95);
  const dropEnd   = Math.min(0.55 + stagger, 1.0);
  const y       = useTransform(smoothQ, [dropStart, dropEnd], [-120, 0]);
  const opacity = useTransform(smoothQ, [dropStart, dropStart + 0.1], [0, 1]);
  const rotate  = useTransform(smoothQ, [dropStart, dropEnd], [dropRot, finalRotate]);
  return (
    <motion.div style={{ y, opacity, rotate }}>
      <CardInner icon={Icon} title={title} desc={desc} />
    </motion.div>
  );
}

/* ── Desktop card — hooks called at component top-level ──────────────── */
function DropCard({
  card,
  smoothQ,
  reducedMotion,
}: {
  card: (typeof CARDS)[number];
  smoothQ: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const { icon: Icon, title, desc, stagger, dropRot, finalRotate } = card;

  // Drop-in phase: 0.10+stagger → 0.55+stagger, clamped to [0,1]
  const dropStart = Math.min(0.10 + stagger, 0.95);
  const dropEnd   = Math.min(0.55 + stagger, 1.0);

  const y       = useTransform(smoothQ, [dropStart, dropEnd], [-260, 0]);
  const opacity = useTransform(smoothQ, [dropStart, dropStart + 0.08], [0, 1]);
  const rotate  = useTransform(smoothQ, [dropStart, dropEnd], [dropRot, finalRotate]);

  // Parallax phase: 0.55 → 1.00
  const parallaxRange = card.title === "Watch" || card.title === "Story" ? [-40, 40] : [40, -40];
  const parallaxY = useTransform(smoothQ, [0.55, 1.0], parallaxRange);

  const finalStyle: React.CSSProperties = {
    position: "absolute" as const,
    ...("finalLeft" in card ? { left: card.finalLeft } : {}),
    ...("finalRight" in card ? { right: card.finalRight } : {}),
    ...("finalTop" in card ? { top: card.finalTop } : {}),
    ...("finalBottom" in card ? { bottom: card.finalBottom } : {}),
  };

  if (reducedMotion) {
    return (
      <div
        style={{ ...finalStyle, transform: `rotate(${finalRotate}deg)` }}
        className="w-56 sm:w-64"
      >
        <CardInner icon={Icon} title={title} desc={desc} />
      </div>
    );
  }

  return (
    <motion.div
      style={{
        ...finalStyle,
        y: parallaxY,
        rotate,
        opacity,
        translateY: y,
      }}
    >
      <CardInner icon={Icon} title={title} desc={desc} />
    </motion.div>
  );
}

function CardInner({
  icon: Icon,
  title,
  desc,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <div
      className="w-56 sm:w-64 rounded-2xl border border-[var(--zy-border)] p-5"
      style={{
        background: "rgba(22,18,34,0.92)",
        boxShadow:
          "0 8px 40px rgba(0,0,0,0.55), inset 0 0 24px rgba(162,139,255,0.08), 0 0 0 1px rgba(162,139,255,0.12)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
      }}
    >
      <div
        className="w-9 h-9 rounded-xl border border-[var(--zy-border)] flex items-center justify-center"
        style={{ background: "rgba(124,92,255,0.15)" }}
      >
        <span style={{ color: "var(--zy-accent)" }}>
          <Icon className="w-5 h-5" />
        </span>
      </div>
      <p
        className="text-lg font-semibold mt-3"
        style={{
          color: "var(--zy-text)",
          fontFamily: "var(--font-sora), var(--font-display), sans-serif",
        }}
      >
        {title}
      </p>
      <p className="text-sm mt-1" style={{ color: "var(--zy-muted)" }}>
        {desc}
      </p>
    </div>
  );
}

/* ── Main FourWaysSection ───────────────────────────────────────────── */
export function FourWaysSection() {
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothQ = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  // Headline: drops in from above at q = 0.00 → 0.25
  const headlineY       = useTransform(smoothQ, [0.0, 0.25], [-140, 0]);
  const headlineOpacity = useTransform(smoothQ, [0.0, 0.18], [0, 1]);
  const headlineBlur    = useTransform(smoothQ, [0.0, 0.25], [8, 0]);

  if (reduced) {
    return (
      <section style={{ background: "var(--zy-bg)", position: "relative" }} aria-label="Learn every concept visually">
        <div className="max-w-6xl mx-auto px-6 py-24">
          <h2
            className="text-4xl sm:text-5xl font-semibold text-center mb-16"
            style={{ fontFamily: "var(--font-sora), var(--font-display), sans-serif", color: "var(--zy-text)" }}
          >
            Learn every concept{" "}
            <span style={{ fontFamily: "var(--font-instrument-serif), var(--font-serif), serif", fontStyle: "italic", color: "var(--zy-muted)", paddingRight: "0.12em" }}>
              visually
            </span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CARDS.map((card) => (
              <CardInner key={card.title} icon={card.icon} title={card.title} desc={card.desc} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Learn every concept visually"
      style={{
        height: "220vh",
        background: "var(--zy-bg)",
        position: "relative",
      }}
    >
      {/* Sticky stage */}
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {/* Headline — drops in from above, sits in FRONT of cards (z-index) */}
        <motion.div
          className="relative z-20 text-center mb-6 px-6"
          style={{
            y: headlineY,
            opacity: headlineOpacity,
            filter: useTransform(headlineBlur, (v: number) => `blur(${v}px)`),
          }}
        >
          <h2
            className="text-4xl sm:text-5xl font-semibold"
            style={{
              fontFamily: "var(--font-sora), var(--font-display), sans-serif",
              color: "var(--zy-text)",
            }}
          >
            Learn every concept{" "}
            <span
              style={{
                fontFamily: "var(--font-instrument-serif), var(--font-serif), serif",
                fontStyle: "italic",
                color: "var(--zy-muted)",
                paddingRight: "0.12em",
                paddingLeft: "0.02em",
              }}
            >
              visually
            </span>
          </h2>
        </motion.div>

        {/* Desktop: absolute card cloud BEHIND the headline */}
        <div
          className="hidden md:block relative w-full max-w-4xl z-10"
          style={{ height: "460px" }}
          aria-hidden="true"
        >
          {CARDS.map((card) => (
            <DropCard
              key={card.title}
              card={card}
              smoothQ={smoothQ}
              reducedMotion={false}
            />
          ))}
        </div>

        {/* Mobile: 2×2 grid */}
        <div className="grid md:hidden grid-cols-2 gap-4 mt-8 w-full max-w-sm px-4">
          {CARDS.map((card) => (
            <MobileDropCard key={card.title} card={card} smoothQ={smoothQ} />
          ))}
        </div>
      </div>
    </section>
  );
}
