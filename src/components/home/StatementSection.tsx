"use client";

import React, { useRef } from "react";
import { BarChart3 } from "lucide-react";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

const COPY =
  "Most courses ask you to memorize. Zyrix lets you watch. Every line of Python, every table and every model runs in front of you step by step, so the idea makes sense the first time.";

const ACCENT_WORDS = new Set(["watch.", "makes", "sense"]);

/** Each word is its own component so useTransform is called at component top-level (no hooks in loop) */
function WordSpan({
  word,
  index,
  total,
  scrollYProgress,
  reducedMotion,
}: {
  word: string;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const bare = word.replace(/[.,]/g, "");
  const isAccent = ACCENT_WORDS.has(word) || ACCENT_WORDS.has(bare);

  // Map this word's position to a [start, end] range within [0, 0.90] of the scroll
  const startPct = (index / total) * 0.72;
  const endPct = Math.min(startPct + 0.18, 0.95);

  const opacity = useTransform(scrollYProgress, [startPct, endPct], [0.12, 1]);

  if (reducedMotion) {
    return (
      <span
        className="inline-block mr-[0.25em]"
        style={{ color: isAccent ? "var(--zy-accent)" : "var(--zy-text)" }}
      >
        {word}
      </span>
    );
  }

  return (
    <motion.span
      className="inline-block mr-[0.25em]"
      style={{
        opacity,
        color: isAccent ? "var(--zy-accent)" : "var(--zy-text)",
      }}
    >
      {word}
    </motion.span>
  );
}

export function StatementSection() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const words = COPY.split(" ");

  return (
    <section
      ref={sectionRef}
      style={{
        height: reducedMotion ? "auto" : "220vh",
        background: "var(--zy-bg)",
        position: "relative",
      }}
    >
      {/* Sticky inner container */}
      <div
        style={{
          position: reducedMotion ? "relative" : "sticky",
          top: reducedMotion ? 0 : "0vh",
          height: reducedMotion ? "auto" : "100vh",
          display: "flex",
          alignItems: "center",
          padding: "0",
        }}
      >
        <div className="max-w-5xl mx-auto px-6 py-32">
          {/* Label */}
          <p
            className="text-xs font-mono tracking-widest uppercase mb-10"
            style={{ color: "var(--zy-muted)" }}
          >
            WHAT ZYRIX DOES DIFFERENTLY
          </p>

          {/* Statement paragraph */}
          <p
            className="text-2xl sm:text-3xl lg:text-4xl leading-relaxed"
            style={{
              fontFamily: "var(--font-sora), var(--font-display), sans-serif",
              fontWeight: 500,
            }}
          >
            {words.map((word, i) => (
              <WordSpan
                key={i}
                word={word}
                index={i}
                total={words.length}
                scrollYProgress={scrollYProgress}
                reducedMotion={reducedMotion}
              />
            ))}
            {" "}
            <span style={{ display: "inline-flex", alignItems: "center", color: "var(--zy-data)" }}>
              <BarChart3 className="inline w-7 h-7 ml-1 align-middle" />
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
