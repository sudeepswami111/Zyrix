"use client";

import React, { useRef } from "react";
import {
  BarChart3,
  PlayCircle,
  BookOpen,
  SquareTerminal,
  Box,
} from "lucide-react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  MotionValue,
} from "framer-motion";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

/* ── Word data ──────────────────────────────────────────────────────── */
// keyword: which staircase card to trigger (0-indexed), null = plain word
const WORDS: Array<{ text: string; keyword: number | null }> = [
  { text: "Most",      keyword: null },
  { text: "courses",   keyword: null },
  { text: "ask",       keyword: null },
  { text: "you",       keyword: null },
  { text: "to",        keyword: null },
  { text: "memorize.", keyword: null },
  { text: "Zyrix",     keyword: null },
  { text: "lets",      keyword: null },
  { text: "you",       keyword: null },
  { text: "Watch,",    keyword: 0    },
  { text: "Story",     keyword: 1    },
  { text: "(learn",    keyword: null },
  { text: "through",   keyword: null },
  { text: "stories),", keyword: null },
  { text: "Sandbox",   keyword: 2    },
  { text: "(perform",  keyword: null },
  { text: "real",      keyword: null },
  { text: "code",      keyword: null },
  { text: "in",        keyword: null },
  { text: "your",      keyword: null },
  { text: "browser),", keyword: null },
  { text: "and",       keyword: null },
  { text: "3D",        keyword: 3    },
  { text: "(and",      keyword: null },
  { text: "also",      keyword: null },
  { text: "see",       keyword: null },
  { text: "the",       keyword: null },
  { text: "code",      keyword: null },
  { text: "run",       keyword: null },
  { text: "in",        keyword: null },
  { text: "a",         keyword: null },
  { text: "visualization).", keyword: null },
  { text: "Every",     keyword: null },
  { text: "line",      keyword: null },
  { text: "of",        keyword: null },
  { text: "Python,",   keyword: null },
  { text: "every",     keyword: null },
  { text: "table",     keyword: null },
  { text: "and",       keyword: null },
  { text: "every",     keyword: null },
  { text: "model",     keyword: null },
  { text: "runs",      keyword: null },
  { text: "in",        keyword: null },
  { text: "front",     keyword: null },
  { text: "of",        keyword: null },
  { text: "you",       keyword: null },
  { text: "step",      keyword: null },
  { text: "by",        keyword: null },
  { text: "step,",     keyword: null },
  { text: "so",        keyword: null },
  { text: "the",       keyword: null },
  { text: "idea",      keyword: null },
  { text: "makes",     keyword: null },
  { text: "sense",     keyword: null },
  { text: "the",       keyword: null },
  { text: "first",     keyword: null },
  { text: "time.",     keyword: null },
];

// The 4 keyword words appear at these indices in WORDS
const KEYWORD_INDICES = WORDS
  .map((w, i) => (w.keyword !== null ? i : -1))
  .filter((i) => i !== -1); // [9,10,14,22]

// p thresholds: keyword i triggers at the fraction when that keyword's word finishes lighting
// Phase 1: 0.00 → 0.60 covers all words
// 4 keywords at indices 9,10,14,22 out of 56 words → p thresholds ~0.15,0.28,0.41,0.54 (spec)
const KW_THRESHOLDS = [0.15, 0.28, 0.41, 0.54] as const;

/* ── Staircase card data ────────────────────────────────────────────── */
const STAIRS = [
  { label: "Watch",   desc: "A narrated walkthrough.",         Icon: PlayCircle,     xPct: 0   },
  { label: "Story",   desc: "Learn through Asha's story.",     Icon: BookOpen,       xPct: 8   },
  { label: "Sandbox", desc: "Run real Python in your browser.", Icon: SquareTerminal, xPct: 16  },
  { label: "3D",      desc: "See the code run in 3D.",          Icon: Box,            xPct: 24  },
] as const;

/* ── Individual word span ───────────────────────────────────────────── */
function WordSpan({
  text,
  isKeyword,
  startP,
  endP,
  smoothP,
}: {
  text: string;
  isKeyword: boolean;
  startP: number;
  endP: number;
  smoothP: MotionValue<number>;
}) {
  const opacity = useTransform(smoothP, [startP, endP], [0.12, 1]);
  return (
    <motion.span
      className="inline-block mr-[0.28em]"
      aria-hidden="true"
      style={{
        opacity,
        color: isKeyword ? "var(--zy-accent)" : "var(--zy-text)",
        fontWeight: isKeyword ? 600 : 400,
      }}
    >
      {text}
    </motion.span>
  );
}

/* ── Single staircase entry ─────────────────────────────────────────── */
function StairEntry({
  label,
  desc,
  Icon,
  xPct,
  threshold,
  smoothP,
  index,
}: {
  label: string;
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
  xPct: number;
  threshold: number;
  smoothP: MotionValue<number>;
  index: number;
}) {
  // Combined entry + exit: appear threshold-0.01→threshold+0.06, hold, exit 0.82→1.0
  const entryStart = threshold - 0.01;
  const entryEnd = threshold + 0.06;

  // Single combined y: entry -80→0, hold at 0, exit 0→-60
  const y = useTransform(
    smoothP,
    [entryStart, entryEnd, 0.82, 1.0],
    [-80, 0, 0, -60]
  );
  const opacity = useTransform(
    smoothP,
    [entryStart, entryEnd, 0.82, 1.0],
    [0, 1, 1, 0]
  );

  // Pill rotation
  const pillRotate = useTransform(smoothP, [entryStart, entryEnd], [-12, 0]);

  return (
    <motion.div
      aria-hidden="true"
      style={{
        marginLeft: `${xPct}%`,
        marginTop: index === 0 ? 0 : "0.1em",
        y,
        opacity,
      }}
      className="flex items-baseline gap-3"
    >
      {/* Pill */}
      <motion.span
        className="inline-flex items-center justify-center rounded-full border border-[var(--zy-border)] flex-shrink-0"
        style={{
          background: "var(--zy-surface-2)",
          boxShadow: "inset 0 0 8px rgba(162,139,255,0.15)",
          width: "1.4rem",
          height: "1.4rem",
          rotate: pillRotate,
        }}
      >
        <span style={{ color: "var(--zy-accent)" }}>
          <Icon className="w-3 h-3" />
        </span>
      </motion.span>

      {/* Word mask (slide-down reveal) — only the wrapper y animates; inner span is static */}
      <span style={{ overflow: "hidden", display: "inline-block", lineHeight: 1.1, paddingBottom: "0.08em" }}>
        <span
          style={{
            display: "inline-block",
            fontFamily: "var(--font-sora), var(--font-display), sans-serif",
            fontWeight: 500,
            fontSize: "clamp(48px, 6vw, 88px)",
            color: "var(--zy-text)",
          }}
        >
          {label}
        </span>
      </span>

      {/* Descriptor */}
      <motion.span
        style={{ opacity: useTransform(smoothP, [entryStart, entryEnd + 0.04], [0, 1]) }}
        className="text-sm self-end pb-1 hidden sm:inline-block"
        aria-hidden="true"
      >
        <span style={{
          fontFamily: "var(--font-figtree), var(--font-sans), sans-serif",
          fontSize: "15px",
          color: "var(--zy-muted)",
        }}>
          {desc}
        </span>
      </motion.span>
    </motion.div>
  );
}

/* ── Main StatementSection ─────────────────────────────────────────── */
export function StatementSection() {
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothP = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  // Words light up: 0.00→0.60 for the main sentence, 0.60→0.82 for the closing sentence
  // We split words into two phases
  const PHASE1_END_IDX = 31; // up to "visualization)."
  const PHASE1_P_END = 0.60;
  const PHASE2_P_START = 0.60;
  const PHASE2_P_END = 0.82;

  // BarChart3 pill appears at p=0.82
  const barChartOpacity = useTransform(smoothP, [0.80, 0.86], [0, 1]);

  // Exit: entire pinned content drifts up
  const exitY = useTransform(smoothP, [0.82, 1.0], [0, -60]);
  const exitOpacity = useTransform(smoothP, [0.82, 1.0], [1, 0]);

  if (reduced) {
    return (
      <section
        style={{ background: "var(--zy-bg)", position: "relative" }}
        aria-label="What Zyrix does differently"
      >
        <div className="max-w-7xl mx-auto px-6 py-24">
          <p className="text-xs font-mono tracking-widest uppercase mb-10" style={{ color: "var(--zy-muted)" }}>
            WHAT ZYRIX DOES DIFFERENTLY
          </p>
          <div className="grid lg:grid-cols-[42%_55%] gap-12 items-start">
            {/* Paragraph — reduced motion: all lit */}
            <p className="text-[22px] leading-relaxed" style={{ fontFamily: "var(--font-sora), sans-serif", color: "var(--zy-text)", maxWidth: "42ch" }}>
              {WORDS.map((w, i) => (
                <span key={i} className="inline-block mr-[0.28em]" style={{ color: w.keyword !== null ? "var(--zy-accent)" : "var(--zy-text)", fontWeight: w.keyword !== null ? 600 : 400 }}>{w.text}</span>
              ))}{" "}
              <span style={{ color: "var(--zy-data)", display: "inline-flex", alignItems: "center" }}>
                <BarChart3 className="inline w-6 h-6 ml-1" />
              </span>
            </p>
            {/* Staircase — reduced motion: final state */}
            <div className="flex flex-col gap-1">
              {STAIRS.map((s, i) => (
                <div key={s.label} className="flex items-baseline gap-3" style={{ marginLeft: `${s.xPct}%` }}>
                  <span className="inline-flex items-center justify-center rounded-full border border-[var(--zy-border)]" style={{ background: "var(--zy-surface-2)", width: "1.4rem", height: "1.4rem" }}>
                    <span style={{ color: "var(--zy-accent)" }}><s.Icon className="w-3 h-3" /></span>
                  </span>
                  <span style={{ fontFamily: "var(--font-sora), sans-serif", fontWeight: 500, fontSize: "clamp(40px, 5vw, 72px)", color: "var(--zy-text)" }}>{s.label}</span>
                  <span className="hidden sm:inline-block text-sm pb-1" style={{ fontFamily: "var(--font-figtree), sans-serif", fontSize: "15px", color: "var(--zy-muted)" }}>{s.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      style={{ height: "450vh", background: "var(--zy-bg)", position: "relative" }}
      aria-label="What Zyrix does differently"
    >
      {/* Visually hidden full text for screen readers */}
      <span className="sr-only">
        What Zyrix does differently: {WORDS.map((w) => w.text).join(" ")}
      </span>

      {/* Sticky stage */}
      <motion.div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          display: "flex",
          alignItems: "center",
          y: exitY,
          opacity: exitOpacity,
        }}
      >
        <div className="w-full max-w-7xl mx-auto px-6 sm:px-10">
          {/* Label */}
          <p className="text-xs font-mono tracking-widest uppercase mb-8 sm:mb-10" style={{ color: "var(--zy-muted)" }}>
            WHAT ZYRIX DOES DIFFERENTLY
          </p>

          {/* Two-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-[42%_1fr] gap-10 lg:gap-16 items-start">

            {/* LEFT: animated paragraph */}
            <div>
              <p
                className="leading-relaxed"
                aria-hidden="true"
                style={{
                  fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                  fontSize: "clamp(16px, 1.5vw, 24px)",
                  fontWeight: 400,
                  maxWidth: "42ch",
                }}
              >
                {WORDS.map((w, i) => {
                  const phase1Words = PHASE1_END_IDX + 1; // words 0..31
                  const phase2Words = WORDS.length - phase1Words; // words 32..end

                  let startP: number;
                  let endP: number;

                  if (i <= PHASE1_END_IDX) {
                    // Phase 1: 0.00 → 0.60
                    const frac = i / (phase1Words - 1);
                    startP = frac * PHASE1_P_END;
                    endP = Math.min(startP + (PHASE1_P_END / phase1Words) * 1.5, PHASE1_P_END);
                  } else {
                    // Phase 2: 0.60 → 0.82
                    const frac = (i - phase1Words) / Math.max(phase2Words - 1, 1);
                    startP = PHASE2_P_START + frac * (PHASE2_P_END - PHASE2_P_START);
                    endP = Math.min(startP + (PHASE2_P_END - PHASE2_P_START) / phase2Words * 1.5, PHASE2_P_END);
                  }

                  return (
                    <WordSpan
                      key={i}
                      text={w.text}
                      isKeyword={w.keyword !== null}
                      startP={startP}
                      endP={endP}
                      smoothP={smoothP}
                    />
                  );
                })}
                {" "}
                <motion.span
                  aria-hidden="true"
                  style={{ opacity: barChartOpacity, display: "inline-flex", alignItems: "center", color: "var(--zy-data)" }}
                >
                  <BarChart3 className="inline w-6 h-6 ml-1 align-middle" />
                </motion.span>
              </p>
            </div>

            {/* RIGHT: staircase */}
            <div
              aria-hidden="true"
              style={{ display: "flex", flexDirection: "column", gap: "0.1em" }}
            >
              {STAIRS.map((s, i) => (
                <StairEntry
                  key={s.label}
                  label={s.label}
                  desc={s.desc}
                  Icon={s.Icon}
                  xPct={s.xPct}
                  threshold={KW_THRESHOLDS[i]}
                  smoothP={smoothP}
                  index={i}
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
