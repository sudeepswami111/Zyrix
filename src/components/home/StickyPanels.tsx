"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LiveExecutionPanel } from "@/components/LiveExecutionPanel";
import { LearningPathVisual } from "@/components/home/LearningPathVisual";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

/* ── Inline data insight cycling visual ───────────────────────────── */
function DataInsightVisual() {
  const [state, setState] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setState((s) => (s + 1) % 4), 2200);
    return () => clearInterval(t);
  }, []);

  const frames = [
    // State 0: messy table
    <svg key="t0" viewBox="0 0 240 160" className="w-full" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((r) =>
        [0, 1, 2].map((c) => (
          <rect
            key={`${r}-${c}`}
            x={8 + c * 76}
            y={8 + r * 30}
            width={70}
            height={20 + ((r + c) % 3) * 4}
            rx="3"
            fill={`rgba(162,139,255,${0.08 + (r + c) % 3 * 0.06})`}
          />
        ))
      )}
    </svg>,
    // State 1: clean table
    <svg key="t1" viewBox="0 0 240 160" className="w-full" aria-hidden="true">
      <rect x="8" y="8" width="224" height="22" rx="4" fill="rgba(124,92,255,0.3)" />
      {[1, 2, 3, 4].map((r) => (
        <rect key={r} x="8" y={8 + r * 26} width="224" height="22" rx="4" fill={`rgba(162,139,255,${r % 2 === 0 ? 0.06 : 0.12})`} />
      ))}
    </svg>,
    // State 2: bar chart
    <svg key="t2" viewBox="0 0 240 160" className="w-full" aria-hidden="true">
      {[60, 90, 70, 110, 80].map((h, i) => (
        <rect
          key={i}
          x={20 + i * 44}
          y={150 - h}
          width="34"
          height={h}
          rx="3"
          fill={i === 3 ? "rgba(63,224,190,0.7)" : "rgba(124,92,255,0.5)"}
        />
      ))}
    </svg>,
    // State 3: scatter + regression line
    <svg key="t3" viewBox="0 0 240 160" className="w-full" aria-hidden="true">
      {[[30, 120], [55, 95], [80, 75], [105, 60], [135, 45], [160, 30], [185, 20]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill="rgba(162,139,255,0.7)" />
      ))}
      <line x1="20" y1="140" x2="210" y2="10" stroke="rgba(63,224,190,0.8)" strokeWidth="2" strokeLinecap="round" />
    </svg>,
  ];

  return (
    <div
      className="rounded-2xl border border-[var(--zy-border)] p-4 overflow-hidden"
      style={{ background: "var(--zy-surface-2)" }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={state}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          {frames[state]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ── Panel data ────────────────────────────────────────────────────── */
const PANELS = [
  {
    label: "01 / RUN IT YOURSELF",
    h2: "Change the value. Watch it run.",
    tagline: "Change the operator and watch the box update.",
    linkText: "Run your first line",
    linkHref: "/learn/module-1/episode-1",
  },
  {
    label: "02 / DATA TO INSIGHT",
    h2: "Python, SQL, Pandas. One connected path.",
    tagline: "Python, SQL, Pandas, statistics and machine learning, one connected path.",
    linkText: "See the curriculum",
    linkHref: "/curriculum",
  },
  {
    label: "03 / YOUR PATH",
    h2: "8 modules. One clear path.",
    tagline: "From variables to machine learning — every concept connected.",
    linkText: "See the full curriculum",
    linkHref: "/curriculum",
  },
] as const;

/* ── Single sticky panel ───────────────────────────────────────────── */
function StickyPanel({
  panel,
  index,
  visual,
}: {
  panel: (typeof PANELS)[number];
  index: number;
  visual: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0.6, 1], [1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0.6, 1], [1, 0.6]);

  return (
    <div
      style={{
        position: "sticky",
        top: `calc(4rem + ${index * 20}px)`,
        zIndex: 10 + index,
      }}
    >
      <motion.div
        ref={ref}
        className="rounded-[28px] border border-[var(--zy-border)] overflow-hidden"
        style={{
          scale,
          opacity,
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, #2A1B5E 0%, #180F38 50%, #0E0B16 100%)",
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center p-10 sm:p-16 h-full">
          {/* Left: text */}
          <div>
            <p
              className="text-xs font-mono tracking-widest uppercase mb-2"
              style={{ color: "var(--zy-accent)" }}
            >
              {panel.label}
            </p>
            <h2
              className="text-3xl sm:text-4xl font-semibold mt-2"
              style={{
                fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                color: "var(--zy-text)",
              }}
            >
              {panel.h2}
            </h2>
            <p
              className="text-base mt-3"
              style={{
                color: "var(--zy-muted)",
                fontFamily: "var(--font-figtree), var(--font-sans), sans-serif",
                maxWidth: "38ch",
              }}
            >
              {panel.tagline}
            </p>
            <Link
              href={panel.linkHref}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold hover:underline underline-offset-4"
              style={{ color: "var(--zy-accent)" }}
            >
              {panel.linkText}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Right: visual */}
          <div className="w-full overflow-hidden">{visual}</div>
        </div>
      </motion.div>
    </div>
  );
}

/* ── StickyPanels container ────────────────────────────────────────── */
export function StickyPanels() {
  const visuals = [
    <div
      key="v1"
      className="rounded-2xl overflow-hidden border border-[var(--zy-border)]"
    >
      <LiveExecutionPanel />
    </div>,
    <DataInsightVisual key="v2" />,
    <LearningPathVisual key="v3" />,
  ];

  return (
    <div className="relative space-y-4 px-4 sm:px-6 pb-32">
      {PANELS.map((panel, i) => (
        <StickyPanel key={panel.label} panel={panel} index={i} visual={visuals[i]} />
      ))}
    </div>
  );
}
