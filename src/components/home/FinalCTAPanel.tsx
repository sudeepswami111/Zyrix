"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

const CODE_STEPS = [
  { line: 1, code: "score = 90", badge: "score → 90" },
  { line: 2, code: "score += 5", badge: "score → 95" },
  { line: 3, code: "print(score)", badge: "stdout: 95" },
] as const;

function MagneticCTA({ reducedMotion }: { reducedMotion: boolean }) {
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
          style={{
            background: "var(--zy-accent-fill)",
            boxShadow: "0 4px 24px rgba(124,92,255,0.35)",
          }}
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
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { amount: 0.2 });
  const hasEntered = useInView(sectionRef, { once: true, amount: 0.1 });

  // Active execution step (0, 1, 2) cycling cleanly while visible
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    if (reducedMotion || !isInView) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % CODE_STEPS.length);
    }, 1500);
    return () => clearInterval(timer);
  }, [reducedMotion, isInView]);

  const displayedOutput = activeStep === 0 ? "90" : "95";

  return (
    <section
      ref={sectionRef}
      className="py-20 px-4 sm:px-6"
      style={{ background: "var(--zy-bg)" }}
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
        animate={reducedMotion || hasEntered ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-6xl mx-auto rounded-[28px] border border-[var(--zy-border)] p-10 sm:p-16 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, var(--zy-surface) 0%, var(--zy-bg) 100%)",
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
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

          {/* Right: live stepping code runner */}
          <div
            className="rounded-2xl border border-[var(--zy-border)] overflow-hidden shadow-2xl"
            style={{ background: "#0D0A18" }}
          >
            {/* Title bar */}
            <div
              className="flex items-center justify-between px-4 py-3 border-b border-white/8"
              aria-hidden="true"
            >
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                <span className="ml-2 text-[11px] font-mono text-white/40">
                  runner.py
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-white/45">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: "var(--zy-data)",
                    boxShadow: "0 0 6px var(--zy-data)",
                  }}
                />
                step {activeStep + 1}/3
              </div>
            </div>

            {/* Lines */}
            <div className="px-5 py-4 font-mono text-sm space-y-2">
              {CODE_STEPS.map((item, idx) => {
                const isActive = activeStep === idx;
                return (
                  <div
                    key={item.line}
                    className="relative flex items-center justify-between rounded px-2 py-1 transition-colors duration-200"
                    style={{
                      color: isActive ? "#F1EEFA" : "rgba(241,238,250,0.5)",
                    }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="cta-runner-active-line"
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded border-l-2 border-[var(--zy-accent-fill)]"
                        style={{ background: "rgba(124,92,255,0.16)" }}
                      />
                    )}
                    <div className="relative z-10 flex items-center">
                      <span className="text-white/25 mr-3 select-none">
                        {item.line}
                      </span>
                      <span>{item.code}</span>
                    </div>
                    {isActive && (
                      <motion.span
                        initial={reducedMotion ? false : { opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="relative z-10 text-[11px] px-2 py-0.5 rounded-full"
                        style={{
                          background: "rgba(63,224,190,0.12)",
                          color: "var(--zy-data)",
                        }}
                      >
                        {item.badge}
                      </motion.span>
                    )}
                  </div>
                );
              })}

              <div className="mt-2 pt-2 border-t border-white/8 flex items-center gap-2 text-sm">
                <span style={{ color: "var(--zy-data)" }}>→</span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={displayedOutput}
                    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    style={{ color: "var(--zy-data)" }}
                  >
                    {displayedOutput}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
