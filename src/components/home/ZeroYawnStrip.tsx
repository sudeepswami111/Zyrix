"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Activity, MousePointerClick, SquareTerminal } from "lucide-react";

const COLS = [
  { icon: Sparkles, heading: "Zero-Yawn", text: "Lessons you never zone out of." },
  { icon: Activity, heading: "Real-time", text: "Change a value, see it update." },
  { icon: MousePointerClick, heading: "Interactive", text: "Step, pause, rewind." },
  { icon: SquareTerminal, heading: "eXecution", text: "Real Python, running in your browser." },
] as const;

// Characters of the full phrase where their position in "ZERO-YAWN Real-time Interactive eXecution"
// Z, R, I, X should be highlighted
const PHRASE = "Zero-Yawn Real-time Interactive eXecution";
const HIGHLIGHTED = new Set(["Z", "R", "I", "X"]);

export function ZeroYawnStrip() {
  return (
    <section
      className="relative z-30 py-16 sm:py-20 border-y border-[var(--zy-border)]"
      style={{ background: "var(--zy-bg)", backgroundColor: "var(--zy-bg)" }}
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Phrase heading */}
        <p className="text-xs font-mono tracking-widest uppercase text-center mb-10">
          {PHRASE.split("").map((ch, i) => (
            <span
              key={i}
              style={{
                color: HIGHLIGHTED.has(ch) ? "var(--zy-accent)" : "var(--zy-muted)",
                fontWeight: HIGHLIGHTED.has(ch) ? 600 : 400,
              }}
            >
              {ch}
            </span>
          ))}
        </p>

        {/* Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--zy-border)]">
          {COLS.map((col, i) => {
            const Icon = col.icon;
            return (
              <motion.div
                key={col.heading}
                className="px-6 py-8 flex flex-col items-center sm:items-start text-center sm:text-left"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] }}
              >
                <div
                  className="w-10 h-10 rounded-xl border border-[var(--zy-border)] flex items-center justify-center mb-4"
                  style={{ background: "var(--zy-surface-2)" }}
                >
                  <Icon className="w-5 h-5" style={{ color: "var(--zy-accent)" }} />
                </div>
                <h3
                  className="text-[22px] font-semibold"
                  style={{
                    color: "var(--zy-text)",
                    fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                  }}
                >
                  {col.heading}
                </h3>
                <p className="text-base mt-1" style={{ color: "var(--zy-muted)" }}>
                  {col.text}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
