"use client";

/**
 * KeywordTransitionSection
 * ────────────────────────
 * Replaces StatementSection + FourWaysSection with one continuous
 * pinned-scroll sequence where the four paragraph keywords physically
 * travel to become the card titles.
 *
 * Timeline (p = scroll progress 0 → 1):
 *   0.00–0.40  paragraph words light up left-to-right
 *   0.40–0.48  all words fully lit, hold
 *   0.48–0.60  non-keyword words fade out (wave), label fades
 *   0.52–0.84  keywords travel to card title spots, staggered
 *   0.78–0.92  card surfaces fade+scale in, headline drops in
 *   0.92–1.00  gentle parallax hold
 */

import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  useLayoutEffect,
} from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  MotionValue,
} from "framer-motion";
import {
  PlayCircle,
  BookOpen,
  SquareTerminal,
  Box,
  BarChart3,
} from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

/* ─────────────────────────── types ─────────────────────────────────────── */

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/* ─────────────────────────── constants ──────────────────────────────────── */

const KEYWORDS = [
  {
    id: 0,
    label: "Watch",
    punct: ",",
    Icon: PlayCircle,
    cardDesc: "A narrated walkthrough of every concept.",
    tilt: -2,
    dropStart: 0.52,
    dropEnd: 0.66,
    cardStart: 0.78,
    cardEnd: 0.90,
    parallaxDir: -1 as const,
  },
  {
    id: 1,
    label: "Story",
    punct: "",
    Icon: BookOpen,
    cardDesc: "Learn through Asha's story.",
    tilt: 2.5,
    dropStart: 0.58,
    dropEnd: 0.72,
    cardStart: 0.82,
    cardEnd: 0.92,
    parallaxDir: 1 as const,
  },
  {
    id: 2,
    label: "Sandbox",
    punct: "",
    Icon: SquareTerminal,
    cardDesc: "Run real Python in your browser.",
    tilt: 1.5,
    dropStart: 0.64,
    dropEnd: 0.78,
    cardStart: 0.84,
    cardEnd: 0.94,
    parallaxDir: -1 as const,
  },
  {
    id: 3,
    label: "3D",
    punct: "",
    Icon: Box,
    cardDesc: "See the code run in 3D space.",
    tilt: -3,
    dropStart: 0.70,
    dropEnd: 0.84,
    cardStart: 0.86,
    cardEnd: 0.96,
    parallaxDir: 1 as const,
  },
] as const;

type KeywordDef = (typeof KEYWORDS)[number];

interface WordDef {
  text: string;
  kw: number; // -1 = plain word, 0-3 = keyword index
}

const RAW_WORDS: WordDef[] = [
  { text: "Most",            kw: -1 },
  { text: "courses",         kw: -1 },
  { text: "ask",             kw: -1 },
  { text: "you",             kw: -1 },
  { text: "to",              kw: -1 },
  { text: "memorize.",       kw: -1 },
  { text: "Zyrix",           kw: -1 },
  { text: "lets",            kw: -1 },
  { text: "you",             kw: -1 },
  { text: "Watch",           kw:  0 },
  { text: "Story",           kw:  1 },
  { text: "(learn",          kw: -1 },
  { text: "through",         kw: -1 },
  { text: "stories),",       kw: -1 },
  { text: "Sandbox",         kw:  2 },
  { text: "(perform",        kw: -1 },
  { text: "real",            kw: -1 },
  { text: "code",            kw: -1 },
  { text: "in",              kw: -1 },
  { text: "your",            kw: -1 },
  { text: "browser),",       kw: -1 },
  { text: "and",             kw: -1 },
  { text: "3D",              kw:  3 },
  { text: "(and",            kw: -1 },
  { text: "also",            kw: -1 },
  { text: "see",             kw: -1 },
  { text: "the",             kw: -1 },
  { text: "code",            kw: -1 },
  { text: "run",             kw: -1 },
  { text: "in",              kw: -1 },
  { text: "a",               kw: -1 },
  { text: "visualization).", kw: -1 },
  { text: "Every",           kw: -1 },
  { text: "line",            kw: -1 },
  { text: "of",              kw: -1 },
  { text: "Python,",         kw: -1 },
  { text: "every",           kw: -1 },
  { text: "table",           kw: -1 },
  { text: "and",             kw: -1 },
  { text: "every",           kw: -1 },
  { text: "model",           kw: -1 },
  { text: "runs",            kw: -1 },
  { text: "in",              kw: -1 },
  { text: "front",           kw: -1 },
  { text: "of",              kw: -1 },
  { text: "you",             kw: -1 },
  { text: "step",            kw: -1 },
  { text: "by",              kw: -1 },
  { text: "step,",           kw: -1 },
  { text: "so",              kw: -1 },
  { text: "the",             kw: -1 },
  { text: "idea",            kw: -1 },
  { text: "makes",           kw: -1 },
  { text: "sense",           kw: -1 },
  { text: "the",             kw: -1 },
  { text: "first",           kw: -1 },
  { text: "time.",           kw: -1 },
];

const TOTAL_WORDS  = RAW_WORDS.length; // 57
const PHASE1_P_END = 0.40;
const PLAIN_WORDS  = RAW_WORDS.filter((w) => w.kw < 0);
const TOTAL_PLAIN  = PLAIN_WORDS.length;

// Desktop card absolute positions (% of stage)
const CARD_POS = [
  { left: "4%",  top: "28%" }, // Watch
  { left: "52%", top: "18%" }, // Story
  { left: "6%",  top: "57%" }, // Sandbox
  { left: "55%", top: "55%" }, // 3D
] as const;

/* ─────────────────────────── helpers ────────────────────────────────────── */

function relRect(el: HTMLElement, container: HTMLElement): Rect {
  const er = el.getBoundingClientRect();
  const cr = container.getBoundingClientRect();
  return {
    left:   er.left   - cr.left,
    top:    er.top    - cr.top,
    width:  er.width,
    height: er.height,
  };
}

/* ─────────────────────────── PlainWord ─────────────────────────────────── */

function PlainWord({
  text,
  wordIdx,
  waveIdx,
  smoothP,
}: {
  text: string;
  wordIdx: number;
  waveIdx: number;
  smoothP: MotionValue<number>;
}) {
  // Light-up 0.00 → 0.40
  const litStart   = (wordIdx / (TOTAL_WORDS - 1)) * PHASE1_P_END;
  const litEnd     = Math.min(litStart + 0.04, PHASE1_P_END);
  const litOpacity = useTransform(smoothP, [litStart, litEnd], [0.15, 1]);

  // Fade-out wave 0.48 → 0.62 left-to-right
  const fadeStart   = 0.48 + (waveIdx / Math.max(TOTAL_PLAIN - 1, 1)) * (0.62 - 0.48);
  const fadeEnd     = Math.min(fadeStart + 0.03, 0.64);
  const fadeOpacity = useTransform(smoothP, [fadeStart, fadeEnd], [1, 0]);
  const fadeY       = useTransform(smoothP, [fadeStart, fadeEnd], [0, 8]);
  const fadeBlur    = useTransform(smoothP, [fadeStart, fadeEnd], [0, 4]);

  // Combined opacity: lit * fade
  const opacity = useTransform(
    [litOpacity, fadeOpacity] as MotionValue<number>[],
    ([l, f]: number[]) => l * f
  );

  return (
    <motion.span
      className="inline-block mr-[0.28em]"
      aria-hidden="true"
      style={{
        opacity,
        y: fadeY,
        filter: useTransform(fadeBlur, (v: number) => `blur(${v}px)`),
        color: "var(--zy-text)",
      }}
    >
      {text}
    </motion.span>
  );
}

/* ─────────────────────────── KeywordPlaceholder ────────────────────────── */

/**
 * Invisible span that holds the keyword's space in the paragraph layout.
 * The real visual comes from the TravelWord overlay.
 */
const KeywordPlaceholder = React.forwardRef<
  HTMLSpanElement,
  { label: string; punct: string }
>(function KeywordPlaceholder({ label, punct }, ref) {
  return (
    <span
      ref={ref}
      style={{
        display: "inline-block",
        opacity: 0,
        fontFamily: "var(--font-sora), var(--font-display), sans-serif",
        fontWeight: 600,
        fontSize: "inherit",
        color: "transparent",
        userSelect: "none",
        marginRight: "0.28em",
        // Reserve space identical to the overlay word
        lineHeight: "inherit",
      }}
      aria-hidden="true"
    >
      {label}{punct}
    </span>
  );
});

/* ─────────────────────────── MobileCard ───────────────────────────────── */

/** Mobile version of a single card — hooks at component top-level. */
function MobileCard({
  kw,
  smoothP,
}: {
  kw: KeywordDef;
  smoothP: MotionValue<number>;
}) {
  const scale   = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0.94, 1]);
  const opacity = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0, 1]);
  const descOp  = useTransform(smoothP, [kw.cardStart + 0.04, kw.cardEnd], [0, 1]);

  return (
    <motion.div style={{ scale, opacity }}>
      <div
        className="rounded-2xl border border-[var(--zy-border)] p-4"
        style={{
          background: "rgba(22,18,34,0.92)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
        }}
      >
        <div
          className="w-8 h-8 rounded-xl border border-[var(--zy-border)] flex items-center justify-center mb-2"
          style={{ background: "rgba(124,92,255,0.15)" }}
        >
          <span style={{ color: "var(--zy-accent)" }}>
            <kw.Icon className="w-4 h-4" />
          </span>
        </div>
        <p
          className="text-base font-semibold mb-1"
          style={{ fontFamily: "var(--font-sora), sans-serif", color: "var(--zy-accent)" }}
        >
          {kw.label}
        </p>
        <motion.p className="text-xs" style={{ color: "var(--zy-muted)", opacity: descOp }}>
          {kw.cardDesc}
        </motion.p>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────── DesktopCard ──────────────────────────────── */

/** Desktop card surface. Title is an invisible slot measured for end-rect. */
function DesktopCard({
  kw,
  smoothP,
  titleSlotRef,
}: {
  kw: KeywordDef;
  smoothP: MotionValue<number>;
  titleSlotRef: React.RefCallback<HTMLDivElement>;
}) {
  const scale    = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0.94, 1]);
  const opacity  = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0, 1]);
  const descOp   = useTransform(smoothP, [kw.cardStart + 0.04, kw.cardEnd], [0, 1]);
  const parallaxY = useTransform(
    smoothP,
    [0.90, 1.0],
    kw.parallaxDir === -1 ? [-30, 30] : [30, -30]
  );

  return (
    <motion.div
      style={{
        scale,
        opacity,
        rotate: kw.tilt,
        y: parallaxY,
        transformOrigin: "center center",
      }}
    >
      <div
        className="rounded-2xl border border-[var(--zy-border)] p-5 w-52 sm:w-60"
        style={{
          background: "rgba(22,18,34,0.92)",
          boxShadow:
            "0 8px 40px rgba(0,0,0,0.55), inset 0 0 24px rgba(162,139,255,0.08), 0 0 0 1px rgba(162,139,255,0.12)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        {/* Icon tile */}
        <div
          className="w-9 h-9 rounded-xl border border-[var(--zy-border)] flex items-center justify-center mb-3"
          style={{ background: "rgba(124,92,255,0.15)" }}
        >
          <span style={{ color: "var(--zy-accent)" }}>
            <kw.Icon className="w-5 h-5" />
          </span>
        </div>

        {/* Title slot — invisible; overlay word sits here */}
        <div
          ref={titleSlotRef}
          style={{
            fontFamily: "var(--font-sora), var(--font-display), sans-serif",
            fontWeight: 600,
            fontSize: "18px",
            color: "transparent",
            userSelect: "none",
            marginBottom: "4px",
          }}
          aria-hidden="true"
        >
          {kw.label}
        </div>

        {/* Descriptor */}
        <motion.p className="text-sm" style={{ color: "var(--zy-muted)", opacity: descOp }}>
          {kw.cardDesc}
        </motion.p>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────── TravelWord ────────────────────────────────── */

/**
 * The keyword word that travels from paragraph spot to card title spot.
 * All hooks are called unconditionally; we hide via opacity when not measured.
 */
function TravelWord({
  kw,
  smoothP,
  startRect,
  endRect,
}: {
  kw: KeywordDef;
  smoothP: MotionValue<number>;
  startRect: Rect | null;
  endRect: Rect | null;
}) {
  // Para font size that matches the paragraph (matches clamp result approx)
  const PARA_SIZE = 22; // px — matches the paragraph's computed size approx
  const CARD_SIZE = 18; // px — card title size
  const startScale = PARA_SIZE / CARD_SIZE; // ≈ 1.22

  // Light-up — same phase as the word in the paragraph
  const wordIdx  = RAW_WORDS.findIndex((w) => w.kw === kw.id);
  const litStart = (wordIdx / (TOTAL_WORDS - 1)) * PHASE1_P_END;
  const litEnd   = Math.min(litStart + 0.04, PHASE1_P_END);
  const litOpacity = useTransform(smoothP, [litStart, litEnd], [0.15, 1]);

  // Pill rotation on light-up
  const pillRotate = useTransform(smoothP, [litStart, litEnd], [-12, 0]);

  // Travel: multi-keyframe for bounce feel (slight overshoot at 75%, settle)
  const { dropStart, dropEnd } = kw;
  const mid = dropStart + (dropEnd - dropStart) * 0.75;
  const after = Math.min(dropEnd + 0.025, 1);
  const tBounce = useTransform(
    smoothP,
    [dropStart, mid, dropEnd, after],
    [0, 0.85, 1.04, 1.0],
    { clamp: true }
  );

  const dx = endRect ? endRect.left - (startRect?.left ?? 0) : 0;
  const dy = endRect ? endRect.top  - (startRect?.top  ?? 0) : 0;

  const travelX = useTransform(tBounce, (t: number) => dx * t);
  const travelY = useTransform(tBounce, (t: number) => dy * t);
  const travelScale = useTransform(tBounce, (t: number) => startScale + (1 - startScale) * t);

  const measured = startRect !== null && endRect !== null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: startRect?.left ?? 0,
        top:  startRect?.top  ?? 0,
        x: travelX,
        y: travelY,
        scale: travelScale,
        transformOrigin: "top left",
        display: "flex",
        alignItems: "center",
        gap: "0.3em",
        opacity: measured ? litOpacity : 0,
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      {/* Pill */}
      <motion.span
        className="inline-flex items-center justify-center rounded-full border border-[var(--zy-border)] flex-shrink-0"
        style={{
          background: "var(--zy-surface-2)",
          boxShadow: "inset 0 0 8px rgba(162,139,255,0.15)",
          width: "1.1rem",
          height: "1.1rem",
          rotate: pillRotate,
        }}
      >
        <span style={{ color: "var(--zy-accent)" }}>
          <kw.Icon className="w-2.5 h-2.5" />
        </span>
      </motion.span>

      {/* Text */}
      <span
        style={{
          fontFamily: "var(--font-sora), var(--font-display), sans-serif",
          fontWeight: 600,
          fontSize: `${CARD_SIZE}px`,
          color: "var(--zy-accent)",
          whiteSpace: "nowrap",
        }}
      >
        {kw.label}
      </span>
    </motion.div>
  );
}

/* ─────────────────────────── main component ─────────────────────────────── */

export function KeywordTransitionSection() {
  const reduced = usePrefersReducedMotion();

  /* ── scroll setup ── */
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef   = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothP = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  /* ── measure refs ── */
  // placeholderRefs[i]: invisible span in the paragraph at keyword i's slot
  const placeholderRefs = useRef<(HTMLSpanElement | null)[]>([null, null, null, null]);
  // titleSlotRefs[i]: invisible div inside the card at keyword i's title position
  const titleSlotRefs   = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);

  const [startRects, setStartRects] = useState<(Rect | null)[]>([null, null, null, null]);
  const [endRects,   setEndRects]   = useState<(Rect | null)[]>([null, null, null, null]);

  const measure = useCallback(() => {
    // Reading ref.current in a callback called from effects — intentional.
    const stage = stageRef.current;
    if (!stage) return;

    const newStart: (Rect | null)[] = [null, null, null, null];
    const newEnd:   (Rect | null)[] = [null, null, null, null];

    for (let i = 0; i < 4; i++) {
      const ph   = placeholderRefs.current[i];
      const slot = titleSlotRefs.current[i];
      if (ph)   newStart[i] = relRect(ph,   stage);
      if (slot) newEnd[i]   = relRect(slot, stage);
    }
    setStartRects(newStart);
    setEndRects(newEnd);
  }, []);

  // isomorphic layout effect
  const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect;

  // Refs are read inside the effect callback, not during render. Safe.
  // eslint-disable-next-line react-hooks/refs
  useIsomorphicLayoutEffect(() => {
    measure();
    document.fonts.ready.then(measure);

    const stage = stageRef.current;
    const ro = new ResizeObserver(measure);
    if (stage) ro.observe(stage);

    const mo = new MutationObserver(measure);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);

  /* ── global animated values (before any conditional return) ── */
  const labelOpacity    = useTransform(smoothP, [0.0, 0.08, 0.48, 0.56], [0, 1, 1, 0]);
  const headlineY       = useTransform(smoothP, [0.78, 0.90], [-80, 0]);
  const headlineOpacity = useTransform(smoothP, [0.78, 0.88], [0, 1]);
  const headlineBlur    = useTransform(smoothP, [0.78, 0.90], [6, 0]);
  // Hoist the filter transform so it is never called after a conditional return
  const headlineFilter  = useTransform(headlineBlur, (v: number) => `blur(${v}px)`);
  const barOpacity      = useTransform(smoothP, [0.37, 0.41], [0, 1]);

  /* ── reduced-motion fallback ── */
  if (reduced) {
    return (
      <section
        style={{ background: "var(--zy-bg)" }}
        aria-label="What Zyrix does differently and Learn every concept visually"
      >
        <div className="max-w-7xl mx-auto px-6 py-24">
          <p
            className="text-xs font-mono tracking-widest uppercase mb-8"
            style={{ color: "var(--zy-muted)" }}
          >
            WHAT ZYRIX DOES DIFFERENTLY
          </p>
          <p
            className="leading-relaxed mb-16"
            style={{
              fontFamily: "var(--font-sora), sans-serif",
              fontSize: "clamp(18px, 1.6vw, 24px)",
              color: "var(--zy-text)",
              maxWidth: "42ch",
            }}
          >
            {RAW_WORDS.map((w, i) => (
              <span
                key={i}
                className="inline-block mr-[0.28em]"
                style={{
                  color: w.kw >= 0 ? "var(--zy-accent)" : "var(--zy-text)",
                  fontWeight: w.kw >= 0 ? 600 : 400,
                }}
              >
                {w.text}
                {w.kw >= 0 ? KEYWORDS[w.kw].punct : ""}
              </span>
            ))}{" "}
            <span style={{ color: "var(--zy-data)", display: "inline-flex", alignItems: "center" }}>
              <BarChart3 className="inline w-5 h-5 ml-1" />
            </span>
          </p>

          <h2
            className="text-4xl sm:text-5xl font-semibold text-center mb-12"
            style={{ fontFamily: "var(--font-sora), sans-serif", color: "var(--zy-text)" }}
          >
            Learn every concept{" "}
            <span
              style={{
                fontFamily: "var(--font-instrument-serif), serif",
                fontStyle: "italic",
                color: "var(--zy-muted)",
                paddingRight: "0.12em",
              }}
            >
              visually
            </span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {KEYWORDS.map((kw) => (
              <div
                key={kw.id}
                className="rounded-2xl border border-[var(--zy-border)] p-5"
                style={{ background: "rgba(22,18,34,0.92)" }}
              >
                <div
                  className="w-9 h-9 rounded-xl border border-[var(--zy-border)] flex items-center justify-center mb-3"
                  style={{ background: "rgba(124,92,255,0.15)" }}
                >
                  <span style={{ color: "var(--zy-accent)" }}>
                    <kw.Icon className="w-5 h-5" />
                  </span>
                </div>
                <p
                  className="text-lg font-semibold mb-1"
                  style={{ fontFamily: "var(--font-sora), sans-serif", color: "var(--zy-text)" }}
                >
                  {kw.label}
                </p>
                <p className="text-sm" style={{ color: "var(--zy-muted)" }}>
                  {kw.cardDesc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  /* ── full animated path ── */
  return (
    <section
      ref={sectionRef}
      aria-label="What Zyrix does differently and Learn every concept visually"
      style={{ height: "600vh", background: "var(--zy-bg)", position: "relative" }}
    >
      {/* Screen reader text */}
      <span className="sr-only">
        What Zyrix does differently: {RAW_WORDS.map((w) => w.text).join(" ")}. Learn every concept visually. Watch: A narrated walkthrough. Story: Learn through Asha&apos;s story. Sandbox: Run real Python. 3D: See the code in 3D.
      </span>

      {/* Sticky stage */}
      <div
        ref={stageRef}
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
        }}
      >
        {/* ── LAYER 1: Paragraph ────────────────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          <div className="w-full max-w-7xl mx-auto px-6 sm:px-10">
            {/* Label */}
            <motion.p
              className="text-xs font-mono tracking-widest uppercase mb-8"
              style={{ color: "var(--zy-muted)", opacity: labelOpacity }}
              aria-hidden="true"
            >
              WHAT ZYRIX DOES DIFFERENTLY
            </motion.p>

            {/* Paragraph — left column, max 42ch */}
            <p
              aria-hidden="true"
              style={{
                fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                fontSize: "clamp(18px, 1.6vw, 24px)",
                fontWeight: 400,
                lineHeight: 1.65,
                maxWidth: "42ch",
                color: "var(--zy-text)",
              }}
            >
              {RAW_WORDS.map((w, i) => {
                if (w.kw >= 0) {
                  // Keyword slot: invisible placeholder
                  const kw = KEYWORDS[w.kw];
                  return (
                    <KeywordPlaceholder
                      key={i}
                      ref={(el) => { placeholderRefs.current[w.kw] = el; }}
                      label={kw.label}
                      punct={kw.punct}
                    />
                  );
                }
                // Plain word
                const waveIdx = RAW_WORDS.slice(0, i).filter((x) => x.kw < 0).length;
                return (
                  <PlainWord
                    key={i}
                    text={w.text}
                    wordIdx={i}
                    waveIdx={waveIdx}
                    smoothP={smoothP}
                  />
                );
              })}
              {" "}
              <motion.span
                aria-hidden="true"
                style={{
                  opacity: barOpacity,
                  display: "inline-flex",
                  alignItems: "center",
                  color: "var(--zy-data)",
                  verticalAlign: "middle",
                }}
              >
                <BarChart3 className="inline w-5 h-5 ml-1" />
              </motion.span>
            </p>
          </div>
        </div>

        {/* ── LAYER 2: Cards composition ───────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 15,
            pointerEvents: "none",
          }}
        >
          {/* Headline */}
          <motion.div
            className="absolute left-1/2 z-20"
            aria-hidden="true"
            style={{
              top: "8%",
              translateX: "-50%",
              y: headlineY,
              opacity: headlineOpacity,
              filter: headlineFilter,
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            <h2
              className="text-4xl sm:text-5xl font-semibold"
              style={{
                fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                color: "var(--zy-text)",
              }}
            >
              Learn every concept{" "}
              <span
                style={{
                  fontFamily: "var(--font-instrument-serif), var(--font-serif), serif",
                  fontStyle: "italic",
                  color: "var(--zy-muted)",
                  paddingRight: "0.12em",
                  paddingLeft: "0.02em",
                }}
              >
                visually
              </span>
            </h2>
          </motion.div>

          {/* Desktop cards */}
          {KEYWORDS.map((kw, i) => (
            <div
              key={kw.id}
              className="hidden md:block absolute"
              style={CARD_POS[i]}
            >
              <DesktopCard
                kw={kw}
                smoothP={smoothP}
                titleSlotRef={(el) => { titleSlotRefs.current[i] = el; }}
              />
            </div>
          ))}

          {/* Mobile 2×2 grid */}
          <div
            className="md:hidden absolute bottom-[6%] left-0 right-0 px-4"
            aria-hidden="true"
          >
            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
              {KEYWORDS.map((kw) => (
                <MobileCard key={kw.id} kw={kw} smoothP={smoothP} />
              ))}
            </div>
          </div>
        </div>

        {/* ── LAYER 3: Travelling keyword overlays ─────────────────────── */}
        {KEYWORDS.map((kw, i) => (
          <TravelWord
            key={kw.id}
            kw={kw}
            smoothP={smoothP}
            startRect={startRects[i]}
            endRect={endRects[i]}
          />
        ))}
      </div>
    </section>
  );
}
