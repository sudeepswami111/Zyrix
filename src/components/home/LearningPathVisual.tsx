"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Terminal,
  Table2,
  Database,
  Sigma,
  BarChart3,
  BrainCircuit,
  Network,
  ScanEye,
} from "lucide-react";

const MODULES = [
  { icon: Terminal,    name: "Python Foundations", num: "01", color: "#A28BFF", progress: 92 },
  { icon: Table2,      name: "Data Structures",    num: "02", color: "#A28BFF", progress: 85 },
  { icon: Database,    name: "SQL & Databases",     num: "03", color: "#7C5CFF", progress: 78 },
  { icon: Sigma,       name: "Statistics",          num: "04", color: "#7C5CFF", progress: 70 },
  { icon: BarChart3,   name: "Data Analysis",       num: "05", color: "#3FE0BE", progress: 61 },
  { icon: BrainCircuit,name: "Machine Learning",    num: "06", color: "#3FE0BE", progress: 54 },
  { icon: Network,     name: "Neural Networks",     num: "07", color: "#A28BFF", progress: 42 },
  { icon: ScanEye,     name: "Deep Learning",       num: "08", color: "#7C5CFF", progress: 30 },
] as const;

// Module count is the only data-backed figure
const MODULE_COUNT = 8;

export function LearningPathVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const lineHeight = useTransform(scrollYProgress, [0.1, 0.8], ["0%", "100%"]);

  return (
    <div ref={ref} className="w-full h-full flex flex-col gap-6">

      {/* ── 2-column module grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {MODULES.map((m, i) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.name}
              className="flex items-center gap-3 rounded-xl p-3 border border-[var(--zy-border)]"
              style={{ background: "rgba(255,255,255,0.03)" }}
              initial={{ opacity: 0, x: i % 2 === 0 ? -12 : 12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.055, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Icon tile */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${m.color}22`, border: `1px solid ${m.color}44` }}
              >
                <Icon className="w-4 h-4" style={{ color: m.color }} />
              </div>

              {/* Name + progress bar */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span
                    className="text-xs font-semibold truncate"
                    style={{
                      color: "var(--zy-text)",
                      fontFamily: "var(--font-sora), sans-serif",
                    }}
                  >
                    {m.name}
                  </span>
                  <span
                    className="text-[10px] font-mono ml-2 flex-shrink-0"
                    style={{ color: "var(--zy-muted)" }}
                  >
                    {m.num}
                  </span>
                </div>
                {/* Progress bar */}
                <div
                  className="h-1 rounded-full overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.08)" }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: m.color }}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${m.progress}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: i * 0.06 + 0.2, ease: "easeOut" }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Stats strip — only data-backed figure: 8 modules ── */}
      <motion.div
        className="grid grid-cols-1 gap-2 rounded-2xl border border-[var(--zy-border)] px-6 py-4"
        style={{ background: "rgba(162,139,255,0.06)" }}
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="flex items-center gap-4">
          <span
            className="text-3xl font-semibold"
            style={{ color: "var(--zy-accent)", fontFamily: "var(--font-sora), sans-serif" }}
          >
            {MODULE_COUNT}
          </span>
          <span className="text-sm font-mono" style={{ color: "var(--zy-muted)" }}>
            Modules — from Python basics to deep learning
          </span>
        </div>
      </motion.div>

      {/* ── Animated vertical line (decorative, desktop only) ── */}
      <div className="hidden lg:block absolute left-0 top-0 bottom-0 w-px opacity-30 overflow-hidden pointer-events-none">
        <motion.div
          className="w-full rounded-full"
          style={{
            height: lineHeight,
            background: "linear-gradient(to bottom, var(--zy-accent-fill), var(--zy-data))",
          }}
        />
      </div>
    </div>
  );
}
