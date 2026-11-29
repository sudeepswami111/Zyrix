"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

export function IntroOverlay() {
  const reducedMotion = usePrefersReducedMotion();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    try {
      if (sessionStorage.getItem("zyrix-intro-seen")) return;
      sessionStorage.setItem("zyrix-intro-seen", "1");
    } catch {
      // sessionStorage unavailable — skip intro
      return;
    }
    setShow(true);
    const t = setTimeout(() => setShow(false), 1400);
    return () => clearTimeout(t);
  }, [reducedMotion]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none select-none"
          style={{ background: "var(--zy-bg)" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-8">
            {/* Z stroke animation */}
            <svg
              width="90"
              height="80"
              viewBox="0 0 90 80"
              fill="none"
              aria-hidden="true"
            >
              <motion.path
                d="M 15 12 L 75 12 L 15 68 L 75 68"
                stroke="var(--zy-accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.0, ease: "easeOut" }}
              />
            </svg>
            {/* Orbit rings */}
            <div className="relative w-16 h-16" aria-hidden="true">
              {[16, 24, 32].map((r, i) => (
                <div
                  key={r}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div
                    className="rounded-full border border-[var(--zy-accent)]"
                    style={{
                      width: r * 2,
                      height: r * 2,
                      opacity: 0.35 - i * 0.1,
                      animation: `zy-spin ${6 + i * 3}s linear infinite`,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
