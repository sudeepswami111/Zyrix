"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { PlayCircle, BookOpen, SquareTerminal, Box } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

const CARDS = [
  {
    icon: PlayCircle,
    title: "Watch",
    desc: "A narrated walkthrough.",
    pos: "absolute top-[4%] left-[1%]",
    rot: "-2deg",
    parallax: [-32, 10] as [number, number],
  },
  {
    icon: BookOpen,
    title: "Story",
    desc: "Learn through Asha's story.",
    pos: "absolute top-[8%] right-[1%]",
    rot: "2.5deg",
    parallax: [-8, 36] as [number, number],
  },
  {
    icon: SquareTerminal,
    title: "Sandbox",
    desc: "Run real Python in your browser.",
    pos: "absolute bottom-[4%] left-[3%]",
    rot: "1.5deg",
    parallax: [10, -28] as [number, number],
  },
  {
    icon: Box,
    title: "3D",
    desc: "See the code run in 3D.",
    pos: "absolute bottom-[4%] right-[2%]",
    rot: "-3deg",
    parallax: [36, -8] as [number, number],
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
      className="w-52 sm:w-60 rounded-2xl border border-[var(--zy-border)] p-5"
      style={{
        background: "var(--zy-surface)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3), inset 0 0 20px rgba(162,139,255,0.08)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        ...style,
      }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className="w-10 h-10 rounded-xl border border-[var(--zy-border)] flex items-center justify-center"
        style={{ background: "var(--zy-surface-2)" }}
      >
        <span style={{ color: "var(--zy-accent)" }}><Icon className="w-5 h-5" /></span>
      </div>
      <p
        className="text-sm font-semibold mt-3"
        style={{
          color: "var(--zy-text)",
          fontFamily: "var(--font-sora), var(--font-display), sans-serif",
        }}
      >
        {title}
      </p>
      <p className="text-xs mt-1" style={{ color: "var(--zy-muted)" }}>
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

  const parallaxValues = CARDS.map((c) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(scrollYProgress, [0, 1], c.parallax)
  );

  return (
    <section
      ref={sectionRef}
      className="py-32 relative overflow-hidden"
      style={{ background: "var(--zy-bg)" }}
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Headline */}
        <div className="overflow-hidden text-center">
          <motion.h2
            className="text-4xl sm:text-5xl font-semibold"
            style={{
              fontFamily: "var(--font-sora), var(--font-display), sans-serif",
              color: "var(--zy-text)",
            }}
            initial={reducedMotion ? false : { y: "100%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Learn every concept{" "}
            <span
              style={{
                fontFamily: "var(--font-instrument-serif), var(--font-serif), serif",
                fontStyle: "italic",
                color: "var(--zy-muted)",
              }}
            >
              visually
            </span>
          </motion.h2>
        </div>

        {/* Desktop: absolute positioned cards around the heading */}
        <div className="hidden md:block relative min-h-[480px] mt-6">
          {/* Re-render heading as a centered anchor for the cards */}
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
        <div className="grid md:hidden grid-cols-2 gap-4 mt-10">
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
