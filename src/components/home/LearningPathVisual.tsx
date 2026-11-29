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
  { icon: Terminal, name: "Python Foundations", num: "01" },
  { icon: Table2, name: "Data Structures", num: "02" },
  { icon: Database, name: "SQL & Databases", num: "03" },
  { icon: Sigma, name: "Statistics", num: "04" },
  { icon: BarChart3, name: "Data Analysis", num: "05" },
  { icon: BrainCircuit, name: "Machine Learning", num: "06" },
  { icon: Network, name: "Neural Networks", num: "07" },
  { icon: ScanEye, name: "Deep Learning", num: "08" },
] as const;

export function LearningPathVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const lineHeight = useTransform(scrollYProgress, [0.1, 0.8], ["0%", "100%"]);

  return (
    <div ref={ref} className="relative">
      {/* Mobile: horizontal scroll row */}
      <div className="flex md:hidden gap-3 overflow-x-auto pb-3 scrollbar-none">
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.name}
              className="flex-shrink-0 flex flex-col items-center gap-1.5 w-20"
            >
              <div
                className="w-9 h-9 rounded-full border border-[var(--zy-border)] flex items-center justify-center"
                style={{ background: "var(--zy-surface-2)" }}
              >
                <Icon className="w-4 h-4" style={{ color: "var(--zy-accent)" }} />
              </div>
              <span
                className="text-[9px] text-center leading-tight"
                style={{ color: "var(--zy-muted)" }}
              >
                {m.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* Desktop: vertical list with animated line */}
      <div className="hidden md:block relative pl-14 max-h-96 overflow-hidden">
        {/* Animated vertical line */}
        <div className="absolute left-[26px] top-0 bottom-0 w-px overflow-hidden">
          <motion.div
            className="w-full rounded-full"
            style={{
              height: lineHeight,
              background: "var(--zy-accent-fill)",
              opacity: 0.5,
            }}
          />
        </div>

        <div className="flex flex-col gap-4">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.name} className="flex items-center gap-3">
                <div
                  className="absolute left-0 w-9 h-9 rounded-full border border-[var(--zy-border)] flex items-center justify-center"
                  style={{ background: "var(--zy-surface-2)" }}
                >
                  <Icon className="w-4 h-4" style={{ color: "var(--zy-accent)" }} />
                </div>
                <span
                  className="text-xs font-mono w-5"
                  style={{ color: "var(--zy-muted)" }}
                >
                  {m.num}
                </span>
                <span
                  className="text-sm"
                  style={{
                    color: "var(--zy-text)",
                    fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                  }}
                >
                  {m.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
