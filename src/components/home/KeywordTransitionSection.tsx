"use client";

/**
 * KeywordTransitionSection  (v3 — polish pass)
 * ─────────────────────────────────────────────
 * One 480 vh pinned-scroll sequence.
 * Four paragraph keywords physically travel to become the card titles.
 *
 * Timeline (p = scroll progress 0 → 1):
 *   0.00–0.40  paragraph words light up left-to-right
 *   0.40–0.50  hold (all lit)
 *   0.48–0.58  ALL non-keyword words fade out (wave: blur+y+opacity=0)
 *              label fades with them — stage clear before drop
 *   0.58–0.88  keywords drop, staggered:
 *              Watch 0.58–0.70, Story 0.63–0.75, Sandbox 0.68–0.80, 3D 0.73–0.88
 *              gravity easing vertical, ease-out horizontal, 4% bounce, motion blur
 *   0.82–0.95  cards form, headline drops in
 *   0.95–1.00  hold + parallax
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

/* ─────────────────────────── word data ─────────────────────────────────── */

interface WordDef {
  text: string;
  kw: number; // -1 = plain, 0-3 = keyword index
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

const TOTAL_WORDS = RAW_WORDS.length;
const PHASE1_P_END = 0.40;
const PLAIN_WORDS  = RAW_WORDS.filter((w) => w.kw < 0);
const TOTAL_PLAIN  = PLAIN_WORDS.length;

/* ─────────────────────────── keyword definitions ───────────────────────── */

const KEYWORDS = [
  {
    id: 0,
    label: "Watch",
    punct: ",",
    Icon: PlayCircle,
    cardDesc: "A narrated walkthrough of every concept.",
    tilt: -2,
    dropStart: 0.58,
    dropEnd:   0.70,
    cardStart: 0.82,
    cardEnd:   0.93,
    parallaxDir: -1 as const,
  },
  {
    id: 1,
    label: "Story",
    punct: "",
    Icon: BookOpen,
    cardDesc: "Learn through Asha's story.",
    tilt: 2.5,
    dropStart: 0.63,
    dropEnd:   0.75,
    cardStart: 0.84,
    cardEnd:   0.94,
    parallaxDir: 1 as const,
  },
  {
    id: 2,
    label: "Sandbox",
    punct: "",
    Icon: SquareTerminal,
    cardDesc: "Run real Python in your browser.",
    tilt: 1.5,
    dropStart: 0.68,
    dropEnd:   0.80,
    cardStart: 0.86,
    cardEnd:   0.95,
    parallaxDir: -1 as const,
  },
  {
    id: 3,
    label: "3D",
    punct: "",
    Icon: Box,
    cardDesc: "See the code run in 3D space.",
    tilt: -3,
    dropStart: 0.73,
    dropEnd:   0.88,
    cardStart: 0.88,
    cardEnd:   0.96,
    parallaxDir: 1 as const,
  },
] as const;

type KeywordDef = (typeof KEYWORDS)[number];

// Desktop card positions: left/right/top/bottom as % of stage
// Arranged: Watch top-left, Story top-right, Sandbox bottom-left, 3D bottom-right
// ~8% side margins, below the headline (~38% from top)
const CARD_POS = [
  { left: "8%",  top: "42%" },   // Watch top-left
  { right: "8%", top: "42%" },   // Story top-right
  { left: "8%",  top: "66%" },   // Sandbox bottom-left
  { right: "8%", top: "66%" },   // 3D bottom-right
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

/* ─────────────────────────── Contour SVG ───────────────────────────────── */

function ContourBg() {
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      className="zy-motion-drift pointer-events-none absolute inset-0 w-full h-full"
      style={{
        opacity: 0.07,
        animation: "zy-contour-drift 100s linear infinite",
      }}
    >
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse
          key={i}
          cx="200"
          cy="200"
          rx={50 + i * 14}
          ry={36 + i * 10}
          stroke={`rgba(162,139,255,${(0.2 + (i % 4) * 0.1).toFixed(2)})`}
          strokeWidth="1"
          fill="none"
          transform={`rotate(${(i * 17) % 360} 200 200)`}
        />
      ))}
    </svg>
  );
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
  // Use a constant delta so litStart < litEnd is strictly preserved even for the last word
  const P_DELTA  = 0.025;
  const litStart = (wordIdx / (TOTAL_WORDS - 1)) * (PHASE1_P_END - P_DELTA);
  const litEnd   = litStart + P_DELTA;
  const litOpacity = useTransform(smoothP, [litStart, litEnd], [0.15, 1]);

  // Fade-out wave: ALL plain words clear out before 0.58
  // Wave runs 0.48 → 0.58, left-to-right staggered
  const FADE_DELTA  = 0.02;
  const fadeStart   = 0.48 + (waveIdx / Math.max(TOTAL_PLAIN - 1, 1)) * (0.58 - 0.48 - FADE_DELTA);
  const fadeEnd     = fadeStart + FADE_DELTA;
  const fadeOpacity = useTransform(smoothP, [fadeStart, fadeEnd], [1, 0]);
  const fadeY       = useTransform(smoothP, [fadeStart, fadeEnd], [0, 8]);
  const fadeBlur    = useTransform(smoothP, [fadeStart, fadeEnd], [0, 4]);

  // Combined
  const opacity = useTransform(
    [litOpacity, fadeOpacity] as MotionValue<number>[],
    ([l, f]: number[]) => l * f
  );

  return (
    <motion.span
      className="inline-block mr-[0.3em]"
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
 * Invisible span that holds space in the paragraph for the travelling word.
 * Width is set to match pill + word at paragraph font size.
 */
const KeywordPlaceholder = React.forwardRef<
  HTMLSpanElement,
  { label: string; punct: string; Icon: React.ComponentType<{ className?: string }> }
>(function KeywordPlaceholder({ label, punct, Icon }, ref) {
  return (
    <span
      ref={ref}
      className="inline-flex items-center"
      style={{
        opacity: 0,
        fontFamily: "var(--font-sora), var(--font-display), sans-serif",
        fontWeight: 600,
        color: "transparent",
        userSelect: "none",
        marginRight: "0.3em",
        // Align sizing with the overlay word (pill + gap + text)
        gap: "0.3em",
        verticalAlign: "middle",
      }}
      aria-hidden="true"
    >
      {/* Invisible pill placeholder */}
      <span style={{ display: "inline-flex", width: "1.1rem", height: "1.1rem", flexShrink: 0 }}>
        <Icon className="w-2.5 h-2.5" />
      </span>
      {label}{punct}
    </span>
  );
});

/* ─────────────────────────── MobileCard ───────────────────────────────── */

function MobileCard({ kw, smoothP }: { kw: KeywordDef; smoothP: MotionValue<number> }) {
  const scale   = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0.94, 1]);
  const opacity = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0, 1]);
  const descOp  = useTransform(smoothP, [kw.cardStart + 0.04, kw.cardEnd], [0, 1]);

  return (
    <motion.div style={{ scale, opacity }}>
      <div
        className="rounded-2xl border p-4"
        style={{
          borderColor: "rgba(162,139,255,0.4)",
          background: "rgba(22,18,34,0.94)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
        }}
      >
        <div
          className="w-10 h-10 rounded-xl border flex items-center justify-center mb-3"
          style={{ background: "rgba(124,92,255,0.15)", borderColor: "rgba(162,139,255,0.3)" }}
        >
          <span style={{ color: "var(--zy-accent)" }}><kw.Icon className="w-5 h-5" /></span>
        </div>
        <p className="text-xl font-semibold mb-1" style={{ fontFamily: "var(--font-sora), sans-serif", color: "var(--zy-text)" }}>
          {kw.label}
        </p>
        <motion.p className="text-sm" style={{ color: "var(--zy-muted)", opacity: descOp }}>
          {kw.cardDesc}
        </motion.p>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────── DesktopCard ──────────────────────────────── */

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
    [0.92, 1.0],
    kw.parallaxDir === -1 ? [-28, 28] : [28, -28]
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
        style={{
          width: "280px",
          minHeight: "170px",
          borderRadius: "20px",
          border: "1px solid rgba(162,139,255,0.4)",
          padding: "24px",
          background: "rgba(22,18,34,0.94)",
          boxShadow: "0 12px 48px rgba(0,0,0,0.6), inset 0 0 32px rgba(162,139,255,0.06), 0 0 0 1px rgba(162,139,255,0.1)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        {/* Icon tile 40px */}
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "12px",
            border: "1px solid rgba(162,139,255,0.3)",
            background: "rgba(124,92,255,0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "14px",
          }}
        >
          <span style={{ color: "var(--zy-accent)" }}><kw.Icon className="w-5 h-5" /></span>
        </div>

        {/* Title slot — invisible; overlay word sits here */}
        <div
          ref={titleSlotRef}
          style={{
            fontFamily: "var(--font-sora), var(--font-display), sans-serif",
            fontWeight: 600,
            fontSize: "28px",
            lineHeight: 1.1,
            color: "transparent",
            userSelect: "none",
            marginBottom: "8px",
            // height matches overlay at 28px
            minHeight: "32px",
          }}
          aria-hidden="true"
        >
          {kw.label}
        </div>

        {/* Descriptor 15px */}
        <motion.p
          style={{
            color: "var(--zy-muted)",
            fontSize: "15px",
            lineHeight: 1.5,
            opacity: descOp,
          }}
        >
          {kw.cardDesc}
        </motion.p>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────── TravelWord ────────────────────────────────── */

/**
 * The keyword word that travels from paragraph spot to card title spot.
 * Uses gravity easing for vertical and ease-out for horizontal.
 * All hooks called unconditionally.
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
  // Overlay renders at card-title size (28px); paragraph font is ~32px (desktop)
  // so scale down at start to match paragraph visual size
  const CARD_SIZE  = 28; // px — card title font-size
  const PARA_SIZE  = 32; // px — paragraph font-size on desktop (clamp result ≈ 32)
  const startScale = PARA_SIZE / CARD_SIZE; // ≈ 1.14

  // Light-up phase matches paragraph word
  const P_DELTA  = 0.025;
  const wordIdx  = RAW_WORDS.findIndex((w) => w.kw === kw.id);
  const litStart = (wordIdx / (TOTAL_WORDS - 1)) * (PHASE1_P_END - P_DELTA);
  const litEnd   = litStart + P_DELTA;
  const litOpacity = useTransform(smoothP, [litStart, litEnd], [0.15, 1]);

  // Keep opacity=1 from lit through drop; fade-out of plain words doesn't apply
  // Pill rotation on lit
  const pillRotate = useTransform(smoothP, [litStart, litEnd], [-12, 0]);

  const { dropStart, dropEnd } = kw;

  // Bounce: overshoot ~4% at landing, then settle
  // t goes 0→1 over dropStart→dropEnd
  const mid   = dropStart + (dropEnd - dropStart) * 0.78;
  const after = Math.min(dropEnd + 0.03, 1.0);
  const tDrop = useTransform(
    smoothP,
    [dropStart, mid, dropEnd, after],
    [0, 0.82, 1.04, 1.0],
    { clamp: true }
  );

  const dx = endRect ? endRect.left - (startRect?.left ?? 0) : 0;
  const dy = endRect ? endRect.top  - (startRect?.top  ?? 0) : 0;

  // Vertical: gravity easing (ease-in, so fast at end) — approximate by using
  // a quadratic: tVertical = t^2  (tDrop is already a proxy)
  // For the motion-blur we drive blur off |velocity|: peak at mid drop.
  const travelX = useTransform(tDrop, (t: number) => dx * Math.min(t, 1));
  // Gravity easing for Y: square the t for acceleration
  const travelY = useTransform(tDrop, (t: number) => dy * Math.pow(Math.min(t, 1), 1.6));
  const travelScale = useTransform(tDrop, (t: number) => startScale + (1 - startScale) * Math.min(t, 1));

  // Motion blur: peaks at ~0.5 through drop range
  const blurAmount = useTransform(
    smoothP,
    [dropStart, dropStart + (dropEnd - dropStart) * 0.5, dropEnd],
    [0, 2, 0]
  );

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
        filter: useTransform(blurAmount, (v: number) => v > 0.1 ? `blur(${v}px)` : "none"),
      }}
    >
      {/* Pill */}
      <motion.span
        className="inline-flex items-center justify-center rounded-full border border-[var(--zy-border)] flex-shrink-0"
        style={{
          background: "var(--zy-surface-2)",
          boxShadow: "inset 0 0 8px rgba(162,139,255,0.2)",
          width: "1.1rem",
          height: "1.1rem",
          rotate: pillRotate,
        }}
      >
        <span style={{ color: "var(--zy-accent)" }}>
          <kw.Icon className="w-2.5 h-2.5" />
        </span>
      </motion.span>

      {/* Text at card-title size */}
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
  const placeholderRefs = useRef<(HTMLSpanElement | null)[]>([null, null, null, null]);
  const titleSlotRefs   = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);

  const [startRects, setStartRects] = useState<(Rect | null)[]>([null, null, null, null]);
  const [endRects,   setEndRects]   = useState<(Rect | null)[]>([null, null, null, null]);

  const measure = useCallback(() => {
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

  const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect;

  // eslint-disable-next-line react-hooks/refs
  useIsomorphicLayoutEffect(() => {
    measure();
    document.fonts.ready.then(measure);

    const stage = stageRef.current;
    const ro = new ResizeObserver(measure);
    if (stage) ro.observe(stage);

    const mo = new MutationObserver(measure);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });

    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);

  /* ── global animated values — before any conditional return ── */
  const labelOpacity    = useTransform(smoothP, [0.0, 0.08, 0.48, 0.56], [0, 1, 1, 0]);
  const headlineY       = useTransform(smoothP, [0.82, 0.93], [-80, 0]);
  const headlineOpacity = useTransform(smoothP, [0.82, 0.91], [0, 1]);
  const headlineBlur    = useTransform(smoothP, [0.82, 0.93], [6, 0]);
  const headlineFilter  = useTransform(headlineBlur, (v: number) => `blur(${v}px)`);
  const barOpacity      = useTransform(smoothP, [0.37, 0.41], [0, 1]);

  /* ── reduced-motion fallback ── */
  if (reduced) {
    return (
      <section
        style={{ background: "var(--zy-bg)" }}
        aria-label="What Zyrix does differently and Learn every concept visually"
      >
        <div className="max-w-5xl mx-auto px-6 py-24">
          <p className="text-xs font-mono tracking-widest uppercase mb-8" style={{ color: "var(--zy-muted)" }}>
            WHAT ZYRIX DOES DIFFERENTLY
          </p>
          <p className="leading-relaxed mb-16" style={{ fontFamily: "var(--font-sora), sans-serif", fontSize: "clamp(22px, 2.2vw, 32px)", color: "var(--zy-text)", lineHeight: 1.45 }}>
            {RAW_WORDS.map((w, i) => (
              <span key={i} className="inline-block mr-[0.3em]" style={{ color: w.kw >= 0 ? "var(--zy-accent)" : "var(--zy-text)", fontWeight: w.kw >= 0 ? 600 : 400 }}>
                {w.text}{w.kw >= 0 ? KEYWORDS[w.kw].punct : ""}
              </span>
            ))}{" "}
            <span style={{ color: "var(--zy-data)", display: "inline-flex", alignItems: "center" }}>
              <BarChart3 className="inline w-5 h-5 ml-1" />
            </span>
          </p>
          <h2 className="text-4xl sm:text-5xl font-semibold text-center mb-12" style={{ fontFamily: "var(--font-sora), sans-serif", color: "var(--zy-text)" }}>
            Learn every concept{" "}
            <span style={{ fontFamily: "var(--font-instrument-serif), serif", fontStyle: "italic", color: "var(--zy-muted)", paddingRight: "0.12em" }}>visually</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {KEYWORDS.map((kw) => (
              <div key={kw.id} className="rounded-2xl border p-5" style={{ background: "rgba(22,18,34,0.94)", borderColor: "rgba(162,139,255,0.4)" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: "rgba(124,92,255,0.15)", border: "1px solid rgba(162,139,255,0.3)" }}>
                  <span style={{ color: "var(--zy-accent)" }}><kw.Icon className="w-5 h-5" /></span>
                </div>
                <p className="text-xl font-semibold mb-1" style={{ fontFamily: "var(--font-sora), sans-serif", color: "var(--zy-text)" }}>{kw.label}</p>
                <p className="text-sm" style={{ color: "var(--zy-muted)" }}>{kw.cardDesc}</p>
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
      style={{ height: "480vh", background: "var(--zy-bg)", position: "relative" }}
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
          // Contour art sits in the background of the whole stage
          isolation: "isolate",
        }}
      >
        {/* Background contour art */}
        <ContourBg />

        {/* ── LAYER 1: Paragraph ────────────────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 10,
            // Add top padding so label is below the floating navbar (≈ 72px)
            paddingTop: "72px",
          }}
        >
          <div className="w-full max-w-5xl mx-auto px-6 sm:px-10">
            {/* Label */}
            <motion.p
              className="text-xs font-mono tracking-widest uppercase mb-8"
              style={{ color: "var(--zy-muted)", opacity: labelOpacity, textAlign: "left" }}
              aria-hidden="true"
            >
              WHAT ZYRIX DOES DIFFERENTLY
            </motion.p>

            {/* Paragraph — big, centered column, left-aligned text */}
            <p
              aria-hidden="true"
              style={{
                fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                fontSize: "clamp(22px, 2.2vw, 32px)",
                fontWeight: 400,
                lineHeight: 1.45,
                color: "var(--zy-text)",
                textAlign: "left",
              }}
            >
              {RAW_WORDS.map((w, i) => {
                if (w.kw >= 0) {
                  const kw = KEYWORDS[w.kw];
                  return (
                    <KeywordPlaceholder
                      key={i}
                      ref={(el) => { placeholderRefs.current[w.kw] = el; }}
                      label={kw.label}
                      punct={kw.punct}
                      Icon={kw.Icon}
                    />
                  );
                }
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
                style={{ opacity: barOpacity, display: "inline-flex", alignItems: "center", color: "var(--zy-data)", verticalAlign: "middle" }}
              >
                <BarChart3 className="inline w-5 h-5 ml-1" />
              </motion.span>
            </p>
          </div>
        </div>

        {/* ── LAYER 2: Cards composition ───────────────────────────────── */}
        <div style={{ position: "absolute", inset: 0, zIndex: 15, pointerEvents: "none" }}>
          {/* Headline — centered at ~38% height, below navbar */}
          <motion.div
            className="absolute left-1/2 z-20"
            aria-hidden="true"
            style={{
              top: "38%",
              translateX: "-50%",
              translateY: "-50%",
              y: headlineY,
              opacity: headlineOpacity,
              filter: headlineFilter,
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            <h2
              style={{
                fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                fontWeight: 700,
                fontSize: "clamp(36px, 5vw, 64px)",
                color: "var(--zy-text)",
                lineHeight: 1.1,
              }}
            >
              Learn every concept{" "}
              <span
                style={{
                  fontFamily: "var(--font-instrument-serif), var(--font-serif), serif",
                  fontStyle: "italic",
                  color: "var(--zy-muted)",
                  paddingRight: "0.14em",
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
              style={CARD_POS[i] as React.CSSProperties}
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
            className="md:hidden absolute left-0 right-0 px-4"
            style={{ top: "40%" }}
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
