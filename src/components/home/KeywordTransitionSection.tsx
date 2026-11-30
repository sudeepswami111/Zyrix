"use client";

/**
 * KeywordTransitionSection (v5 — Sequential spotlight drops & clean exit)
 * ────────────────────────────────────────────────────────────────────────
 * One 480vh pinned-scroll sequence with clean entry, sequential drops,
 * spotlight dimming for waiting keywords, and simultaneous exit.
 *
 * Timeline (p = scroll progress 0 → 1):
 *   0.00–0.04  Clean entry: paragraph, label, and keywords fade in from opacity 0
 *   0.00–0.34  Paragraph words light up left-to-right
 *   0.34–0.40  Hold (all words fully lit)
 *   0.40–0.48  ALL non-keyword content (words, label, BarChart3 pill) fades out completely
 *   0.48–0.52  Four keywords lift 8px, scale * 1.08, brighten in accent color
 *   0.52–0.84  Sequential drops (NO overlaps):
 *              - Watch:   0.52 to 0.60
 *              - Story:   0.60 to 0.68
 *              - Sandbox: 0.68 to 0.76
 *              - 3D:      0.76 to 0.84
 *              Spotlight: waiting keywords dim to 30% opacity + 1px blur;
 *              falling keyword is 100% bright with highest z-index;
 *              landed keywords stay 100% locked in card title slots.
 *              Trajectory: rises 20px in first 15% of window, aligns with card column
 *              by 55% with ease-out, drops straight down with gravity ease-in, 4% bounce.
 *   0.80–0.88  Headline drops into top region (-80px to 0, blur 6px to 0)
 *   0.88–0.94  Hold finished composition (4 cards + headline)
 *   0.94–0.99  Simultaneous fade and lift-out: all content (words, cards, headline)
 *              lifts -40px and fades to opacity 0, reaching visibility: hidden before 0.99
 *   0.99–1.00  Stage is completely empty
 */

import React, {
  useRef,
  useState,
  useCallback,
  useEffect,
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
const PHASE1_P_END = 0.34;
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
    waveY: 0,
    dropStart: 0.52,
    dropEnd:   0.60,
    cardStart: 0.58,
    cardEnd:   0.63,
  },
  {
    id: 1,
    label: "Story",
    punct: "",
    Icon: BookOpen,
    cardDesc: "Learn through Asha's story.",
    tilt: 2,
    waveY: 20,
    dropStart: 0.60,
    dropEnd:   0.68,
    cardStart: 0.66,
    cardEnd:   0.71,
  },
  {
    id: 2,
    label: "Sandbox",
    punct: "",
    Icon: SquareTerminal,
    cardDesc: "Run real Python in your browser.",
    tilt: -2,
    waveY: 0,
    dropStart: 0.68,
    dropEnd:   0.76,
    cardStart: 0.74,
    cardEnd:   0.79,
  },
  {
    id: 3,
    label: "3D",
    punct: "",
    Icon: Box,
    cardDesc: "See the code run in 3D space.",
    tilt: 2,
    waveY: 20,
    dropStart: 0.76,
    dropEnd:   0.84,
    cardStart: 0.82,
    cardEnd:   0.87,
  },
] as const;

type KeywordDef = (typeof KEYWORDS)[number];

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
        opacity: 0.06,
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
  // Light-up 0.00 → 0.34
  const P_DELTA  = 0.015;
  const litStart = (wordIdx / (TOTAL_WORDS - 1)) * (PHASE1_P_END - P_DELTA);
  const litEnd   = litStart + P_DELTA;
  const litOpacity = useTransform(smoothP, [litStart, litEnd], [0.15, 1]);

  // Fade-out wave 0.40 → 0.48: ALL plain words fade out completely before 0.48
  const FADE_DELTA  = 0.015;
  const fadeStart   = 0.40 + (waveIdx / Math.max(TOTAL_PLAIN - 1, 1)) * (0.48 - 0.40 - FADE_DELTA);
  const fadeEnd     = fadeStart + FADE_DELTA;
  const fadeOpacity = useTransform(smoothP, [fadeStart, fadeEnd], [1, 0]);
  const fadeY       = useTransform(smoothP, [fadeStart, fadeEnd], [0, 8]);
  const fadeBlur    = useTransform(smoothP, [fadeStart, fadeEnd], [0, 4]);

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
        gap: "0.3em",
        verticalAlign: "middle",
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      <span style={{ display: "inline-flex", width: "1.1rem", height: "1.1rem", flexShrink: 0 }}>
        <Icon className="w-2.5 h-2.5" />
      </span>
      {label}{punct}
    </span>
  );
});

/* ─────────────────────────── DesktopCard ──────────────────────────────── */

function DesktopCard({
  kw,
  smoothP,
  titleAnchorRef,
}: {
  kw: KeywordDef;
  smoothP: MotionValue<number>;
  titleAnchorRef: React.RefCallback<HTMLDivElement>;
}) {
  const scale    = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0.94, 1.0]);
  const opacity  = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0, 1.0]);
  const descOp   = useTransform(smoothP, [kw.cardStart + 0.02, kw.cardEnd], [0, 1.0]);

  return (
    <div
      className="relative flex-1 min-w-[240px] max-w-[260px] min-h-[170px]"
      style={{ marginTop: `${kw.waveY}px` }}
    >
      {/* Static anchor for measuring endRect — completely immune to card animation */}
      <div
        ref={titleAnchorRef}
        className="absolute left-6 top-[76px] h-8 w-44 pointer-events-none opacity-0"
        aria-hidden="true"
      />

      {/* Animated card surface */}
      <motion.div
        style={{
          scale,
          opacity,
          rotate: kw.tilt,
          transformOrigin: "center center",
          background: "rgba(22, 18, 34, 0.94)",
          borderColor: "rgba(162, 139, 255, 0.4)",
          boxShadow:
            "0 12px 40px rgba(0, 0, 0, 0.55), inset 0 0 24px rgba(162, 139, 255, 0.06), 0 0 0 1px rgba(162, 139, 255, 0.1)",
        }}
        className="rounded-2xl border p-6 backdrop-blur-xl"
      >
        {/* 40px icon tile */}
        <div
          className="w-10 h-10 rounded-xl mb-3 flex items-center justify-center border"
          style={{
            background: "rgba(124, 92, 255, 0.15)",
            borderColor: "rgba(162, 139, 255, 0.3)",
          }}
        >
          <span style={{ color: "var(--zy-accent)" }}>
            <kw.Icon className="w-5 h-5" />
          </span>
        </div>

        {/* Title slot: height 32px (invisible placeholder so real card layout reserves exact slot) */}
        <div
          className="h-8 mb-2 opacity-0 select-none pointer-events-none"
          style={{
            fontFamily: "var(--font-sora), var(--font-display), sans-serif",
            fontWeight: 600,
            fontSize: "28px",
            lineHeight: "32px",
          }}
          aria-hidden="true"
        >
          {kw.label}
        </div>

        {/* Descriptor: 15px in muted color, exactly 8px below title */}
        <motion.p
          style={{
            opacity: descOp,
            color: "var(--zy-muted)",
            fontSize: "15px",
            lineHeight: 1.45,
            fontFamily: "var(--font-figtree), var(--font-sans), sans-serif",
          }}
        >
          {kw.cardDesc}
        </motion.p>
      </motion.div>
    </div>
  );
}

/* ─────────────────────────── MobileCard ───────────────────────────────── */

function MobileCard({
  kw,
  smoothP,
  titleAnchorRef,
}: {
  kw: KeywordDef;
  smoothP: MotionValue<number>;
  titleAnchorRef: React.RefCallback<HTMLDivElement>;
}) {
  const scale   = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0.94, 1.0]);
  const opacity = useTransform(smoothP, [kw.cardStart, kw.cardEnd], [0, 1.0]);
  const descOp  = useTransform(smoothP, [kw.cardStart + 0.02, kw.cardEnd], [0, 1.0]);

  return (
    <div className="relative w-full">
      <div
        ref={titleAnchorRef}
        className="absolute left-4 top-[64px] h-7 w-36 pointer-events-none opacity-0"
        aria-hidden="true"
      />
      <motion.div
        style={{
          scale,
          opacity,
          background: "rgba(22, 18, 34, 0.94)",
          borderColor: "rgba(162, 139, 255, 0.4)",
          boxShadow: "0 6px 24px rgba(0, 0, 0, 0.5)",
        }}
        className="rounded-2xl border p-4"
      >
        <div
          className="w-9 h-9 rounded-xl border flex items-center justify-center mb-2.5"
          style={{
            background: "rgba(124, 92, 255, 0.15)",
            borderColor: "rgba(162, 139, 255, 0.3)",
          }}
        >
          <span style={{ color: "var(--zy-accent)" }}>
            <kw.Icon className="w-4 h-4" />
          </span>
        </div>
        <div className="h-7 mb-1 opacity-0 select-none pointer-events-none text-xl font-semibold" aria-hidden="true">
          {kw.label}
        </div>
        <motion.p
          style={{ opacity: descOp, color: "var(--zy-muted)" }}
          className="text-xs leading-snug"
        >
          {kw.cardDesc}
        </motion.p>
      </motion.div>
    </div>
  );
}

/* ─────────────────────────── TravelWord ────────────────────────────────── */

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
  const CARD_SIZE = 28;
  const PARA_SIZE = 32;
  const startScale = PARA_SIZE / CARD_SIZE; // ≈ 1.14

  // Light-up phase (0.00 to 0.34)
  const P_DELTA = 0.015;
  const wordIdx = RAW_WORDS.findIndex((w) => w.kw === kw.id);
  const litStart = (wordIdx / (TOTAL_WORDS - 1)) * (0.34 - P_DELTA);
  const litEnd = litStart + P_DELTA;

  const { dropStart, dropEnd } = kw;

  const transformValues = useTransform(smoothP, (p: number) => {
    // 0. Clean entry (0.00 to 0.04): start at opacity 0, fade in
    const entryFade = Math.max(0, Math.min(1, p / 0.04));

    // 1. Initial light-up
    let litOp = 0.15;
    let pillRot = -12;
    if (p >= litEnd) {
      litOp = 1;
      pillRot = 0;
    } else if (p > litStart) {
      const frac = (p - litStart) / (litEnd - litStart);
      litOp = 0.15 + 0.85 * frac;
      pillRot = -12 + 12 * frac;
    }

    if (!startRect || !endRect) {
      return {
        x: 0,
        y: 0,
        scale: startScale,
        blur: 0,
        opacity: litOp * entryFade,
        pillRot,
        pillOp: 1,
        accentOp: 1,
        textOp: 0,
        glow: 0,
        zIndex: 30,
      };
    }

    const dx = endRect.left - startRect.left;
    const dy = endRect.top  - startRect.top;

    // Phase: Before Drop (p < dropStart)
    if (p < dropStart) {
      let curY = 0;
      let curScale = startScale;
      let glow = 0;
      let op = litOp * entryFade;
      let blur = 0;

      // 0.48 to 0.52: Four keywords lift 8px, scale to 1.08, and glow in accent color
      if (p >= 0.48 && p < 0.52) {
        const frac = (p - 0.48) / (0.52 - 0.48);
        curY = -8 * frac;
        curScale = startScale * (1 + 0.08 * frac);
        glow = frac;
      } else if (p >= 0.52) {
        // Spotlight rule: this keyword has NOT dropped yet, but another keyword is dropping (p >= 0.52)!
        // Dim to 30% opacity with 1px blur!
        curY = -8;
        curScale = startScale * 1.08;
        op = 0.30;
        blur = 1.0;
        glow = 0;
      }

      return {
        x: 0,
        y: curY,
        scale: curScale,
        blur,
        opacity: op,
        pillRot,
        pillOp: 1,
        accentOp: 1,
        textOp: 0,
        glow,
        zIndex: 30,
      };
    }

    // Phase: In Drop Window (dropStart <= p <= dropEnd)
    if (p <= dropEnd) {
      const rawT = Math.max(0, Math.min(1, (p - dropStart) / (dropEnd - dropStart)));

      // Step A: First 15% (rawT: 0 to 0.15) — rises 20px out of paragraph line (from y=-8px to y=-28px)
      let curY = -8;
      let curX = 0;

      if (rawT <= 0.15) {
        const tRise = rawT / 0.15;
        curY = -8 - 20 * Math.sin(tRise * (Math.PI / 2)); // reaches -28px
        curX = 0; // rises straight up first!
      } else if (rawT <= 0.55) {
        // Step B: Between 15% and 55%, moves horizontally to align above its card column (ease-out)
        // Stays elevated at -28px so it never cuts diagonally across paragraph lines or other keywords!
        const tX = (rawT - 0.15) / (0.55 - 0.15);
        const easeOutX = 1 - Math.pow(1 - tX, 2.5);
        curX = dx * easeOutX;
        curY = -28;
      } else {
        // Step C: After reaching its column by 55%, drops straight down with gravity ease-in into title slot
        curX = dx;
        if (rawT < 0.90) {
          const tFall = (rawT - 0.55) / (0.90 - 0.55); // 0 to 1
          const tGrav = Math.pow(tFall, 2.2); // gravity acceleration
          curY = -28 + (dy * 1.04 - (-28)) * tGrav;
        } else {
          // 4% bounce settle between 0.90 and 1.00
          const tB = (rawT - 0.90) / 0.10; // 0 to 1
          curY = dy * (1.04 - 0.04 * (1 - Math.cos(tB * Math.PI)) / 2);
        }
      }

      // Scale down from startScale * 1.08 -> 1.0
      const curScale = (startScale * 1.08) + (1.00 - startScale * 1.08) * rawT;

      // Motion blur: peak at mid-drop (up to 2px, returning to 0 before landing)
      let blur = 0;
      if (rawT > 0.25 && rawT < 0.88) {
        blur = 2 * Math.sin(((rawT - 0.25) / (0.88 - 0.25)) * Math.PI);
      }

      // Color transition on landing (0.85 -> 1.0)
      const colorFrac = rawT < 0.85 ? 0 : (rawT - 0.85) / 0.15;
      const accentOp = 1 - colorFrac;
      const textOp = colorFrac;

      // Pill dissolves into card icon tile as word lands
      const pillOp = rawT < 0.85 ? 1 : Math.max(0, 1 - (rawT - 0.85) / 0.13);

      return {
        x: curX,
        y: curY,
        scale: curScale,
        blur,
        opacity: 1.0, // full brightness during its own drop!
        pillRot: 0,
        pillOp,
        accentOp,
        textOp,
        glow: Math.max(0, 1 - rawT * 1.5),
        zIndex: 50, // highest z-index while in flight so it always passes in front
      };
    }

    // Phase: Landed (p > dropEnd)
    // Word stays locked in card title slot at full opacity (100% bright, 0 blur)
    return {
      x: dx,
      y: dy,
      scale: 1.0,
      blur: 0,
      opacity: 1.0,
      pillRot: 0,
      pillOp: 0,
      accentOp: 0,
      textOp: 1,
      glow: 0,
      zIndex: 25,
    };
  });

  const x = useTransform(transformValues, (v) => v.x);
  const y = useTransform(transformValues, (v) => v.y);
  const scale = useTransform(transformValues, (v) => v.scale);
  const filter = useTransform(transformValues, (v) => {
    const parts: string[] = [];
    if (v.blur > 0.05) parts.push(`blur(${v.blur.toFixed(1)}px)`);
    if (v.glow > 0.05) parts.push(`drop-shadow(0 0 ${(v.glow * 10).toFixed(1)}px rgba(162,139,255,0.7))`);
    return parts.length > 0 ? parts.join(" ") : "none";
  });
  const opacity = useTransform(transformValues, (v) => (startRect && endRect ? v.opacity : 0));
  const zIndex = useTransform(transformValues, (v) => v.zIndex);
  const pillRot = useTransform(transformValues, (v) => v.pillRot);
  const pillOp = useTransform(transformValues, (v) => v.pillOp);
  const accentOp = useTransform(transformValues, (v) => v.accentOp);
  const textOp = useTransform(transformValues, (v) => v.textOp);

  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: startRect?.left ?? 0,
        top:  startRect?.top  ?? 0,
        x,
        y,
        scale,
        transformOrigin: "top left",
        display: "flex",
        alignItems: "center",
        gap: "0.3em",
        opacity,
        pointerEvents: "none",
        zIndex,
        filter,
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
          rotate: pillRot,
          opacity: pillOp,
        }}
      >
        <span style={{ color: "var(--zy-accent)" }}>
          <kw.Icon className="w-2.5 h-2.5" />
        </span>
      </motion.span>

      {/* Text at card-title size with smooth color transition on landing */}
      <span
        className="relative inline-block"
        style={{
          fontFamily: "var(--font-sora), var(--font-display), sans-serif",
          fontWeight: 600,
          fontSize: `${CARD_SIZE}px`,
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        <motion.span style={{ opacity: accentOp, color: "var(--zy-accent)" }}>
          {kw.label}
        </motion.span>
        <motion.span
          style={{ opacity: textOp, color: "var(--zy-text)" }}
          className="absolute inset-0"
        >
          {kw.label}
        </motion.span>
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
  const contentRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothP = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  /* ── measure refs ── */
  const placeholderRefs  = useRef<(HTMLSpanElement | null)[]>([null, null, null, null]);
  const desktopTitleRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const mobileTitleRefs  = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);

  const [startRects, setStartRects] = useState<(Rect | null)[]>([null, null, null, null]);
  const [endRects,   setEndRects]   = useState<(Rect | null)[]>([null, null, null, null]);

  const measure = useCallback(() => {
    // Measure relative to the content container so that coordinates remain perfectly aligned
    const stage = contentRef.current ?? stageRef.current;
    if (!stage) return;

    const newStart: (Rect | null)[] = [null, null, null, null];
    const newEnd:   (Rect | null)[] = [null, null, null, null];

    for (let i = 0; i < 4; i++) {
      const ph = placeholderRefs.current[i];
      const dAnchor = desktopTitleRefs.current[i];
      const mAnchor = mobileTitleRefs.current[i];
      const slot = (dAnchor && dAnchor.offsetParent !== null) ? dAnchor : (mAnchor ?? dAnchor);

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
  // 1. Clean entry (0.00 to 0.04): fade in from opacity 0 so no dim paragraph under leaving hero
  const stageEntryOpacity = useTransform(smoothP, [0.00, 0.04], [0, 1]);

  // 2. Label and BarChart3 pill fade out completely between 0.40 and 0.48
  const labelOpacity = useTransform(smoothP, [0.0, 0.04, 0.40, 0.47], [0, 1, 1, 0]);
  const barOpacity   = useTransform(smoothP, [0.32, 0.34, 0.40, 0.47], [0, 1, 1, 0]);

  // 3. Headline drops into the top region from above at 0.80 to 0.88
  const headlineY       = useTransform(smoothP, [0.80, 0.88], [-80, 0]);
  const headlineOpacity = useTransform(smoothP, [0.80, 0.87], [0, 1]);
  const headlineBlur    = useTransform(smoothP, [0.80, 0.88], [6, 0]);
  const headlineFilter  = useTransform(headlineBlur, (v: number) => `blur(${v}px)`);

  // 4. Simultaneous fade and lift-out (0.94 to 0.99): ALL content lifts -40px and fades to 0
  const stageExitY       = useTransform(smoothP, [0.94, 0.99], [0, -40]);
  const stageExitOpacity = useTransform(smoothP, [0.94, 0.99], [1, 0]);

  // Combined content opacity (entry * exit)
  const combinedContentOpacity = useTransform(
    [stageEntryOpacity, stageExitOpacity] as MotionValue<number>[],
    ([entry, exit]: number[]) => entry * exit
  );

  // Hidden at p >= 0.99 so nothing remains when next section enters
  const stageExitVisibility = useTransform(smoothP, (p: number) => (p >= 0.99 ? "hidden" : "visible"));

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
            <span style={{ fontFamily: "var(--font-instrument-serif), serif", fontStyle: "italic", color: "var(--zy-muted)", paddingRight: "0.14em" }}>visually</span>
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
      className="relative mt-[8vh]"
      style={{ height: "480vh", background: "var(--zy-bg)" }}
    >
      {/* Screen reader full text */}
      <span className="sr-only">
        What Zyrix does differently: {RAW_WORDS.map((w) => w.text).join(" ")}. Learn every concept visually. Watch: A narrated walkthrough. Story: Learn through Asha&apos;s story. Sandbox: Run real Python. 3D: See the code in 3D.
      </span>

      {/* Sticky stage (100vh) — own stacking context, overflow: clip */}
      <div
        ref={stageRef}
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "clip",
          isolation: "isolate",
          zIndex: 10,
        }}
      >
        {/* Background contour art */}
        <ContourBg />

        {/* Content wrapper with simultaneous exit lift & fade (includes words, cards, and headline) */}
        <motion.div
          ref={contentRef}
          style={{
            position: "absolute",
            inset: 0,
            y: stageExitY,
            opacity: combinedContentOpacity,
            visibility: stageExitVisibility,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            paddingTop: "96px", // navbar clearance (72px) + 24px
            paddingBottom: "36px",
          }}
        >
          {/* ── TOP REGION (14% to 46% of stage): Paragraph & Headline ── */}
          <div className="relative w-full max-w-5xl mx-auto px-6 sm:px-10 flex flex-col justify-center min-h-[220px]">
            {/* Label */}
            <motion.p
              className="text-xs font-mono tracking-widest uppercase mb-6"
              style={{ color: "var(--zy-muted)", opacity: labelOpacity, textAlign: "left" }}
              aria-hidden="true"
            >
              WHAT ZYRIX DOES DIFFERENTLY
            </motion.p>

            <div className="relative">
              {/* Centered column paragraph (max-width about 880px, left-aligned) */}
              <p
                aria-hidden="true"
                style={{
                  fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                  fontSize: "clamp(24px, 2.2vw, 32px)",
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

              {/* Headline drops into this same top region from above at 0.80 to 0.88 */}
              <motion.div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  y: headlineY,
                  opacity: headlineOpacity,
                  filter: headlineFilter,
                  pointerEvents: "none",
                }}
                aria-hidden="true"
              >
                <h2
                  className="text-center"
                  style={{
                    fontFamily: "var(--font-sora), var(--font-display), sans-serif",
                    fontWeight: 700,
                    fontSize: "clamp(36px, 4.5vw, 56px)",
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
            </div>
          </div>

          {/* ── MIDDLE OPEN CLEARANCE (~80-100px empty space for words to fall through) ── */}
          <div className="flex-1 min-h-[48px] pointer-events-none" />

          {/* ── BOTTOM REGION (54% to 92% of stage): 4 Cards ── */}
          <div className="w-full max-w-6xl mx-auto px-4 relative z-20">
            {/* Desktop: single row of 4 cards */}
            <div className="hidden lg:flex items-start justify-center gap-6">
              {KEYWORDS.map((kw, i) => (
                <DesktopCard
                  key={kw.id}
                  kw={kw}
                  smoothP={smoothP}
                  titleAnchorRef={(el) => { desktopTitleRefs.current[i] = el; }}
                />
              ))}
            </div>

            {/* Tablet / Mobile (< 1024px): 2x2 grid */}
            <div className="lg:hidden grid grid-cols-2 gap-3 max-w-md mx-auto">
              {KEYWORDS.map((kw, i) => (
                <MobileCard
                  key={kw.id}
                  kw={kw}
                  smoothP={smoothP}
                  titleAnchorRef={(el) => { mobileTitleRefs.current[i] = el; }}
                />
              ))}
            </div>
          </div>

          {/* ── TRAVELLING KEYWORDS OVERLAY (INSIDE content wrapper so they fade/lift together) ── */}
          {KEYWORDS.map((kw, i) => (
            <TravelWord
              key={kw.id}
              kw={kw}
              smoothP={smoothP}
              startRect={startRects[i]}
              endRect={endRects[i]}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
