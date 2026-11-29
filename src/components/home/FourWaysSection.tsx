"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { PlayCircle, BookOpen, SquareTerminal, Box } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

const CARDS = [
  {
    icon: PlayCircle,
    title: "Watch",
    desc: "A narrated walkthrough of every concept.",
    pos: "absolute top-[6%] left-[2%]",
    rot: "-2deg",
  },
  {
    icon: BookOpen,
    title: "Story",
    desc: "Learn through Asha's story.",
    pos: "absolute top-[6%] right-[2%]",
    rot: "2.5deg",
  },
  {
    icon: SquareTerminal,
    title: "Sandbox",
    desc: "Run real Python in your browser.",
    pos: "absolute bottom-[6%] left-[4%]",
    rot: "1.5deg",
  },
  {
    icon: Box,
    title: "3D",
    desc: "See the code run in 3D space.",
    pos: "absolute bottom-[6%] right-[3%]",
    rot: "-3deg",
  },
] as const;

function GlassCard({
  icon: Icon,
  title,
  desc,
  style,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  style?: React.CSSProperties;
  delay: number;
}) {
  return (
    <motion.div
      className="w-56 sm:w-64 rounded-2xl border border-[var(--zy-border)] p-5"
      style={{
        background: "rgba(22,18,34,0.92)",
        boxShadow:
          "0 8px 40px rgba(0,0,0,0.55), inset 0 0 24px rgba(162,139,255,0.08), 0 0 0 1px rgba(162,139,255,0.12)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        ...style,
      }}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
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
    </motion.div>
  );
}

export function FourWaysSection() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // 4 fixed parallax transforms — hooks called at top level, NOT in .map()
  const p0 = useTransform(scrollYProgress, [0, 1], [-40, 60]);
  const p1 = useTransform(scrollYProgress, [0, 1], [-12, 80]);
  const p2 = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const p3 = useTransform(scrollYProgress, [0, 1], [30, -90]);
  const parallaxValues = [p0, p1, p2, p3];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{
        height: reducedMotion ? "auto" : "200vh",
        background: "var(--zy-bg)",
      }}
    >
      {/* Sticky inner stage */}
      <div
        style={{
          position: reducedMotion ? "relative" : "sticky",
          top: 0,
          height: reducedMotion ? "auto" : "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "4rem 1.5rem",
        }}
      >
        {/* Headline */}
        <div className="overflow-hidden text-center mb-4">
          <motion.h2
            className="text-4xl sm:text-5xl font-semibold"
            style={{
              fontFamily: "var(--font-sora), var(--font-display), sans-serif",
              color: "var(--zy-text)",
            }}
            initial={reducedMotion ? false : { y: "105%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Learn every concept{" "}
            <span
              style={{
                fontFamily:
                  "var(--font-instrument-serif), var(--font-serif), serif",
                fontStyle: "italic",
                color: "var(--zy-muted)",
              }}
            >
              visually
            </span>
          </motion.h2>
        </div>

        {/* Desktop: absolute positioned cards around the heading */}
        <div className="hidden md:block relative w-full max-w-4xl" style={{ height: "460px" }}>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p
              className="text-4xl font-semibold opacity-0"
              style={{ fontFamily: "var(--font-sora), sans-serif" }}
            >
              Learn every concept visually
            </p>
          </div>
          {CARDS.map((card, i) => (
            <motion.div
              key={card.title}
              className={card.pos}
              style={{
                rotate: card.rot,
                y: reducedMotion ? 0 : parallaxValues[i],
              }}
            >
              <GlassCard
                icon={card.icon}
                title={card.title}
                desc={card.desc}
                delay={i * 0.12}
              />
            </motion.div>
          ))}
        </div>

        {/* Mobile: 2×2 grid */}
        <div className="grid md:hidden grid-cols-2 gap-4 mt-10 w-full max-w-sm">
          {CARDS.map((card, i) => (
            <GlassCard
              key={card.title}
              icon={card.icon}
              title={card.title}
              desc={card.desc}
              delay={i * 0.1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
