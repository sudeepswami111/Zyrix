"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, LayoutGroup, useInView } from "framer-motion";
import { Sparkles, Activity, MousePointerClick, SquareTerminal } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

const COLS = [
  { icon: Sparkles, heading: "Zero-Yawn", text: "Lessons you never zone out of." },
  { icon: Activity, heading: "Real-time", text: "Change a value, see it update." },
  { icon: MousePointerClick, heading: "Interactive", text: "Step, pause, rewind." },
  { icon: SquareTerminal, heading: "eXecution", text: "Real Python, running in your browser." },
] as const;

const TOKENS = [
  { id: "z", text: "Z", keep: true },
  { id: "f1", text: "ERO-", keep: false },
  { id: "y", text: "Y", keep: true },
  { id: "f2", text: "AWN\u00A0", keep: false },
  { id: "r", text: "R", keep: true },
  { id: "f3", text: "EAL-TIME\u00A0", keep: false },
  { id: "i", text: "I", keep: true },
  { id: "f4", text: "NTERACTIVE\u00A0E", keep: false },
  { id: "x", text: "X", keep: true },
  { id: "f5", text: "ECUTION", keep: false },
] as const;

type Phase = "phrase" | "spotlight" | "zyrix";

export function ZeroYawnStrip() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { amount: 0.25 });

  const [phase, setPhase] = useState<Phase>("phrase");

  useEffect(() => {
    if (reducedMotion || !isInView) return;

    let t0: NodeJS.Timeout;
    let t1: NodeJS.Timeout;
    let t2: NodeJS.Timeout;
    let t3: NodeJS.Timeout;

    const scheduleCycle = (resetDelay: number) => {
      t0 = setTimeout(() => setPhase("phrase"), resetDelay);
      // 1. Highlight Z, Y, R, I, X before extracting
      t1 = setTimeout(() => setPhase("spotlight"), resetDelay + 1600);
      // 2. Fade filler letters out & glide Z, Y, R, I, X together into ZYRIX
      t2 = setTimeout(() => setPhase("zyrix"), resetDelay + 2150);
      // 3. Hold ZYRIX, then expand smoothly back to full phrase
      t3 = setTimeout(() => scheduleCycle(0), resetDelay + 5400);
    };

    scheduleCycle(0);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [reducedMotion, isInView]);

  const isCollapsed = phase === "zyrix";
  const isSpotlight = phase === "spotlight";

  return (
    <section
      ref={sectionRef}
      className="relative z-30 py-16 sm:py-20 border-y border-[var(--zy-border)]"
      style={{ background: "var(--zy-bg)", backgroundColor: "var(--zy-bg)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Phrase -> ZYRIX animated extraction heading */}
        <div className="mb-10 flex items-center justify-center min-h-[40px]">
          <span className="sr-only">
            Zero-Yawn Real-time Interactive eXecution — ZYRIX
          </span>

          {reducedMotion ? (
            <p
              aria-hidden="true"
              className="text-[10px] sm:text-xs font-mono tracking-[0.08em] sm:tracking-[0.16em] uppercase text-center"
            >
              {TOKENS.map((tok) => (
                <span
                  key={tok.id}
                  style={{
                    color: tok.keep ? "var(--zy-accent)" : "var(--zy-muted)",
                    fontWeight: tok.keep ? 700 : 400,
                  }}
                >
                  {tok.text}
                </span>
              ))}
              <span className="ml-2 font-bold" style={{ color: "var(--zy-text)" }}>
                → ZYRIX
              </span>
            </p>
          ) : (
            <LayoutGroup id="zero-yawn-zyrix">
              <motion.div
                aria-hidden="true"
                onClick={() =>
                  setPhase((p) => (p === "zyrix" ? "phrase" : "zyrix"))
                }
                title="Click to toggle ZYRIX reveal"
                className="inline-flex items-center justify-center cursor-pointer select-none font-mono uppercase text-[9.5px] sm:text-xs"
                animate={{
                  letterSpacing: isCollapsed ? "0.22em" : "0.1em",
                }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {TOKENS.map((tok) => {
                    if (!tok.keep && isCollapsed) return null;

                    if (tok.keep) {
                      const isMint = tok.id === "x";
                      return (
                        <motion.span
                          key={tok.id}
                          layout="position"
                          transition={{
                            layout: {
                              type: "spring",
                              stiffness: 240,
                              damping: 26,
                            },
                            duration: 0.4,
                          }}
                          animate={{
                            scale: isCollapsed ? 1.55 : isSpotlight ? 1.18 : 1,
                            y: isSpotlight ? -2 : 0,
                            marginLeft: isCollapsed ? "0.08em" : "0em",
                            marginRight: isCollapsed ? "0.08em" : "0em",
                            color: isCollapsed
                              ? isMint
                                ? "var(--zy-run-text)"
                                : "var(--zy-text)"
                              : "var(--zy-accent)",
                            textShadow: isCollapsed
                              ? isMint
                                ? "0 0 18px rgba(63,224,190,0.55)"
                                : "0 0 18px rgba(162,139,255,0.5)"
                              : isSpotlight
                              ? "0 0 12px rgba(162,139,255,0.55)"
                              : "none",
                          }}
                          className="inline-block font-bold"
                        >
                          {tok.text}
                        </motion.span>
                      );
                    }

                    return (
                      <motion.span
                        key={tok.id}
                        layout="position"
                        initial={{ opacity: 0, filter: "blur(3px)" }}
                        animate={{
                          opacity: isSpotlight ? 0.32 : 1,
                          filter: "blur(0px)",
                        }}
                        exit={{
                          opacity: 0,
                          y: 6,
                          scale: 0.82,
                          filter: "blur(4px)",
                          transition: { duration: 0.28, ease: "easeOut" },
                        }}
                        transition={{ duration: 0.35 }}
                        className="inline-block"
                        style={{ color: "var(--zy-muted)" }}
                      >
                        {tok.text}
                      </motion.span>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </LayoutGroup>
          )}
        </div>

        {/* Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--zy-border)]">
          {COLS.map((col, i) => {
            const Icon = col.icon;
            return (
              <motion.div
                key={col.heading}
                className="px-6 py-8 flex flex-col items-center sm:items-start text-center sm:text-left"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.09,
                  ease: [0.22, 1, 0.36, 1],
                }}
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
