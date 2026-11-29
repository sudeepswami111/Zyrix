"use client";

import React, { useRef, useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

const COPY =
  "Most courses ask you to memorize. Zyrix lets you watch. Every line of Python, every table and every model runs in front of you step by step, so the idea makes sense the first time.";

const ACCENT_WORDS = new Set(["watch.", "makes", "sense"]);

export function StatementSection() {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (reducedMotion) { setInView(true); return; }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); observer.disconnect(); } },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const words = COPY.split(" ");

  return (
    <section
      ref={ref}
      className="py-32 sm:py-40 relative"
      style={{ background: "var(--zy-bg)" }}
    >
      <div className="max-w-5xl mx-auto px-6">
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
          {words.map((word, i) => {
            const bare = word.replace(/[.,]/g, "");
            const isAccent = ACCENT_WORDS.has(word) || ACCENT_WORDS.has(bare);
            return (
              <span
                key={i}
                className="word inline-block mr-[0.25em]"
                style={{
                  color: isAccent ? "var(--zy-accent)" : "var(--zy-text)",
                  opacity: reducedMotion ? 1 : inView ? 1 : 0.2,
                  transition: reducedMotion
                    ? "none"
                    : `opacity 0.4s ease ${i * 0.03}s`,
                }}
              >
                {word}
              </span>
            );
          })}
          {" "}
          <BarChart3
            className="inline w-7 h-7 ml-1 align-middle"
            style={{ color: "var(--zy-data)" }}
          />
        </p>
      </div>
    </section>
  );
}
