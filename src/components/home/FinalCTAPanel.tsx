"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

function MagneticCTA({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [xy, setXY] = useState({ x: 0, y: 0 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setXY({
      x: (e.clientX - (rect.left + rect.width / 2)) * 0.15,
      y: (e.clientY - (rect.top + rect.height / 2)) * 0.15,
    });
  };

  return (
    <div
      ref={ref}
      className="inline-block mt-6"
      onMouseMove={onMove}
      onMouseLeave={() => setXY({ x: 0, y: 0 })}
    >
      <motion.div
        animate={{ x: xy.x, y: xy.y }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
      >
        <Link
          href="/learn/module-1/episode-1"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-white transition-all duration-150 active:scale-[0.98]"
          style={{ background: "var(--zy-accent-fill)" }}
        >
          Run your first line
          <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>
    </div>
  );
}

export function FinalCTAPanel() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section
      className="py-20 px-4 sm:px-6"
      style={{ background: "var(--zy-bg)" }}
    >
      <div
        className="max-w-6xl mx-auto rounded-[28px] border border-[var(--zy-border)] p-10 sm:p-16"
        style={{ background: "linear-gradient(135deg, var(--zy-surface) 0%, var(--zy-bg) 100%)" }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div>
            <h2
              className="text-3xl sm:text-4xl font-semibold"
              style={{
                fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                color: "var(--zy-text)",
              }}
            >
              Start with one line of Python.
            </h2>
            <p
              className="text-base mt-3"
              style={{
                color: "var(--zy-muted)",
                fontFamily: "var(--font-figtree), var(--font-sans), sans-serif",
              }}
            >
              No setup. No install. Just open the lesson and run.
            </p>
            <MagneticCTA reducedMotion={reducedMotion} />
          </div>

          {/* Right: static code mockup */}
          <div
            className="rounded-2xl border border-[var(--zy-border)] overflow-hidden"
            style={{ background: "#0D0A18" }}
          >
            {/* Title bar */}
            <div
              className="flex items-center gap-1.5 px-4 py-3 border-b border-white/8"
              aria-hidden="true"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
              <span className="ml-2 text-[11px] font-mono text-white/40">runner.py</span>
            </div>
            {/* Lines */}
            <div className="px-5 py-4 font-mono text-sm space-y-2">
              <div style={{ color: "rgba(241,238,250,0.5)" }}>
                <span className="text-white/20 mr-3 select-none">1</span>score = 90
              </div>
              <div
                className="pl-1 border-l-2 border-[var(--zy-accent-fill)]"
                style={{ background: "rgba(124,92,255,0.15)", color: "var(--zy-text)" }}
              >
                <span className="text-white/20 mr-3 select-none">2</span>score += 5
              </div>
              <div style={{ color: "rgba(241,238,250,0.5)" }}>
                <span className="text-white/20 mr-3 select-none">3</span>print(score)
              </div>
              <div className="mt-2 pt-2 border-t border-white/8" style={{ color: "var(--zy-data)" }}>
                → 95
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
