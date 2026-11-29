"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, TrendingUp, Layers, Zap } from "lucide-react";
import { LiveExecutionPanel } from "@/components/LiveExecutionPanel";
import { LearningPathVisual } from "@/components/home/LearningPathVisual";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

/* ── Data insight visual (panel 02) ──────────────────────────────── */
function DataInsightVisual() {
  const [state, setState] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setState((s) => (s + 1) % 3), 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex flex-col gap-4 w-full h-full">
      {/* Animated chart area */}
      <div
        className="rounded-2xl border border-[var(--zy-border)] p-5 overflow-hidden"
        style={{ background: "rgba(255,255,255,0.03)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-mono" style={{ color: "var(--zy-muted)" }}>
            {["RAW DATA", "CLEANED", "VISUALISED"][state]}
          </span>
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: "var(--zy-data)", boxShadow: "0 0 6px var(--zy-data)" }}
          />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={state}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35 }}
          >
            {state === 0 && (
              /* Messy table */
              <svg viewBox="0 0 320 140" className="w-full" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((r) =>
                  [0, 1, 2].map((c) => (
                    <rect
                      key={`${r}-${c}`}
                      x={8 + c * 102}
                      y={8 + r * 26}
                      width={94}
                      height={18 + ((r + c) % 3) * 4}
                      rx="3"
                      fill={`rgba(162,139,255,${0.06 + (r + c) % 3 * 0.07})`}
                    />
                  ))
                )}
              </svg>
            )}
            {state === 1 && (
              /* Clean table with header */
              <svg viewBox="0 0 320 140" className="w-full" aria-hidden="true">
                <rect x="8" y="8" width="304" height="22" rx="4" fill="rgba(124,92,255,0.35)" />
                {[1, 2, 3, 4].map((r) => (
                  <rect key={r} x="8" y={8 + r * 26} width="304" height="20" rx="4" fill={`rgba(162,139,255,${r % 2 === 0 ? 0.05 : 0.11})`} />
                ))}
              </svg>
            )}
            {state === 2 && (
              /* Bar chart */
              <svg viewBox="0 0 320 140" className="w-full" aria-hidden="true">
                {[55, 85, 65, 110, 78, 95, 60].map((h, i) => (
                  <rect
                    key={i}
                    x={12 + i * 42}
                    y={130 - h}
                    width="30"
                    height={h}
                    rx="4"
                    fill={i === 3 ? "rgba(63,224,190,0.75)" : `rgba(124,92,255,${0.4 + i * 0.04})`}
                  />
                ))}
                <line x1="8" y1="130" x2="310" y2="130" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              </svg>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 3-stat row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Layers, label: "Pandas", value: "DataFrames" },
          { icon: TrendingUp, label: "statsmodels", value: "Regression" },
          { icon: Zap, label: "scikit-learn", value: "ML models" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--zy-border)] p-3 flex flex-col gap-1"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <span style={{ color: "var(--zy-data)" }}>
                <Icon className="w-4 h-4" />
              </span>
              <span className="text-xs font-semibold" style={{ color: "var(--zy-text)", fontFamily: "var(--font-sora), sans-serif" }}>
                {item.value}
              </span>
              <span className="text-[10px] font-mono" style={{ color: "var(--zy-muted)" }}>
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Code snippet */}
      <div
        className="rounded-xl border border-[var(--zy-border)] p-4 font-mono text-xs leading-relaxed"
        style={{ background: "rgba(0,0,0,0.3)", color: "var(--zy-muted)" }}
      >
        <span style={{ color: "#7C5CFF" }}>import</span>{" "}
        <span style={{ color: "#A28BFF" }}>pandas</span>{" "}
        <span style={{ color: "#7C5CFF" }}>as</span>{" "}
        <span style={{ color: "#A28BFF" }}>pd</span>
        <br />
        df = pd.<span style={{ color: "#3FE0BE" }}>read_csv</span>
        <span style={{ color: "var(--zy-text)" }}>(</span>
        <span style={{ color: "#A28BFF" }}>&quot;sales.csv&quot;</span>
        <span style={{ color: "var(--zy-text)" }}>)</span>
        <br />
        df.<span style={{ color: "#3FE0BE" }}>describe</span>()
      </div>
    </div>
  );
}

/* ── Panel data ─────────────────────────────────────────────────── */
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

/* ── Single sticky panel ─────────────────────────────────────────── */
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
  const opacity = useTransform(scrollYProgress, [0.6, 1], [1, 0.5]);

  return (
    <div
      style={{
        position: "sticky",
        top: `calc(72px + ${index * 16}px)`,
        zIndex: 10 + index,
      }}
    >
      <motion.div
        ref={ref}
        className="rounded-[24px] border border-[var(--zy-border)] overflow-hidden"
        style={{
          scale,
          opacity,
          height: "calc(100vh - 160px)",
          background:
            "linear-gradient(135deg, #2A1B5E 0%, #180F38 50%, #0E0B16 100%)",
        }}
      >
        {/* Inner: two-column layout, vertically centered */}
        <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
          {/* Left: text column */}
          <div className="flex flex-col justify-center px-10 sm:px-14 py-12 lg:border-r border-[var(--zy-border)]">
            <p
              className="text-[11px] font-mono tracking-widest uppercase mb-3"
              style={{ color: "var(--zy-accent)" }}
            >
              {panel.label}
            </p>
            <h2
              className="text-3xl sm:text-4xl font-semibold leading-tight"
              style={{
                fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                color: "var(--zy-text)",
              }}
            >
              {panel.h2}
            </h2>
            <p
              className="text-base mt-4 leading-relaxed"
              style={{
                color: "var(--zy-muted)",
                fontFamily: "var(--font-figtree), var(--font-sans), sans-serif",
                maxWidth: "36ch",
              }}
            >
              {panel.tagline}
            </p>
            <Link
              href={panel.linkHref}
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold hover:underline underline-offset-4 w-fit"
              style={{ color: "var(--zy-accent)" }}
            >
              {panel.linkText}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Right: visual column, fills full height with padding */}
          <div className="flex flex-col justify-center px-8 sm:px-12 py-12 overflow-hidden">
            {visual}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ── StickyPanels container ───────────────────────────────────────── */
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
    <div className="relative px-4 sm:px-6 pb-32" style={{ paddingTop: "2px" }}>
      <div className="flex flex-col" style={{ gap: "4px" }}>
        {PANELS.map((panel, i) => (
          <StickyPanel key={panel.label} panel={panel} index={i} visual={visuals[i]} />
        ))}
      </div>
    </div>
  );
}
