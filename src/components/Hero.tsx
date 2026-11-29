"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Sparkles,
  ShieldCheck,
  Zap,
  Activity,
  MousePointerClick,
  SquareTerminal,
  Play,
  RotateCcw,
  ChevronRight,
} from "lucide-react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/* ─── Types ─────────────────────────────────────────────────────────── */

type Step = 0 | 1 | 2 | 3;

/* ─── Wordmark letters ───────────────────────────────────────────────── */

const WORDMARK_LETTERS = ["Z", "E", "R", "O", "YAWN"] as const;

function WordmarkChar({
  char,
  delay,
  reducedMotion,
}: {
  char: string;
  delay: number;
  reducedMotion: boolean;
}) {
  return (
    <span
      className="inline-block overflow-hidden"
      style={{ lineHeight: "0.88" }}
    >
      <motion.span
        className="inline-block"
        initial={reducedMotion ? false : { y: "105%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{
          duration: 0.65,
          delay: reducedMotion ? 0 : delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {char}
      </motion.span>
    </span>
  );
}

/* ─── Code window ────────────────────────────────────────────────────── */

const CODE_LINES = [
  { num: 1, code: "score = 90" },
  { num: 2, code: "score += 5" },
  { num: 3, code: "print(score)" },
];

function CodeWindow({
  step,
  onStep,
  onReplay,
}: {
  step: Step;
  onStep: () => void;
  onReplay: () => void;
}) {
  return (
    <div
      className="rounded-xl overflow-hidden shadow-2xl border border-white/10 w-full"
      style={{
        background: "#0D0A18",
        fontFamily: "var(--font-mono), ui-monospace, monospace",
      }}
    >
      {/* Title bar */}
      <div className="flex items-center gap-1.5 px-3 py-2.5 border-b border-white/8">
        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
        <span className="ml-2 text-[11px] text-white/40 tracking-wide">
          runner.py
        </span>
      </div>

      {/* Lines */}
      <div className="px-4 py-3 space-y-1.5 min-h-[96px]">
        {CODE_LINES.map((line, i) => {
          const lineStep = (i + 1) as Step;
          const isActive = step === lineStep;
          const isDone = step > lineStep;
          return (
            <div
              key={line.num}
              className="flex items-center gap-3 text-sm leading-6 rounded-md px-2 transition-all duration-300"
              style={{
                background: isActive ? "rgba(124,92,255,0.18)" : "transparent",
                borderLeft: isActive
                  ? "2px solid #7C5CFF"
                  : "2px solid transparent",
              }}
            >
              <span className="text-white/25 w-4 text-right select-none text-xs">
                {line.num}
              </span>
              <span
                className="flex-1"
                style={{
                  color: isDone
                    ? "#3FE0BE"
                    : isActive
                    ? "#F1EEFA"
                    : "rgba(241,238,250,0.55)",
                }}
              >
                {line.code}
              </span>
              {isDone && (
                <span className="text-[#3FE0BE] text-xs font-mono">✓</span>
              )}
            </div>
          );
        })}

        {/* Output line */}
        <AnimatePresence>
          {step >= 3 && (
            <motion.div
              className="flex items-center gap-3 text-sm leading-6 px-2"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <span className="text-white/25 w-4 text-right select-none text-xs" />
              <span className="text-[#3FE0BE] font-mono">→ 95</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 px-4 pb-3">
        {step < 3 ? (
          <button
            id="hero-step-btn"
            onClick={onStep}
            className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer"
            style={{
              background: "rgba(124,92,255,0.2)",
              color: "#A28BFF",
              border: "1px solid rgba(124,92,255,0.3)",
            }}
          >
            <Play className="w-3 h-3" />
            Step
          </button>
        ) : (
          <button
            onClick={onReplay}
            className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer"
            style={{
              background: "rgba(63,224,190,0.12)",
              color: "#3FE0BE",
              border: "1px solid rgba(63,224,190,0.25)",
            }}
          >
            <RotateCcw className="w-3 h-3" />
            Replay
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Meaning window ─────────────────────────────────────────────────── */

const MEANING_ROWS = [
  { icon: Sparkles, label: "Zero-Yawn", desc: "Lessons you never zone out of." },
  { icon: Activity, label: "Real-time", desc: "Change a value, see it update." },
  { icon: MousePointerClick, label: "Interactive", desc: "Step, pause, rewind." },
  { icon: SquareTerminal, label: "eXecution", desc: "Real Python, running in your browser." },
] as const;

function MeaningWindow({ highlighted }: { highlighted: number }) {
  return (
    <div
      className="rounded-xl overflow-hidden shadow-2xl border w-full"
      style={{
        background: "var(--zy-surface)",
        borderColor: "var(--zy-border)",
      }}
    >
      {/* Title bar */}
      <div
        className="flex items-center gap-2 px-3.5 py-2.5 border-b"
        style={{ borderColor: "var(--zy-border)" }}
      >
        <Sparkles
          className="w-3.5 h-3.5"
          style={{ color: "var(--zy-data)" }}
        />
        <span
          className="text-[11px] font-mono"
          style={{ color: "var(--zy-muted)" }}
        >
          what-is-zero-yawn.md
        </span>
      </div>

      {/* Heading */}
      <div className="px-4 pt-3 pb-2">
        <p
          className="text-xs font-semibold leading-snug"
          style={{ color: "var(--zy-text)" }}
        >
          <span style={{ color: "var(--zy-accent)" }}>Z</span>ero-
          <span style={{ color: "var(--zy-accent)" }}>Y</span>awn{" "}
          <span style={{ color: "var(--zy-muted)", fontWeight: 400 }}>
            Real-time
          </span>{" "}
          <span style={{ color: "var(--zy-muted)", fontWeight: 400 }}>
            Interactive
          </span>{" "}
          e<span style={{ color: "var(--zy-accent)" }}>X</span>ecution
        </p>
      </div>

      {/* Rows */}
      <div className="px-3 pb-3 space-y-1">
        {MEANING_ROWS.map((row, i) => {
          const Icon = row.icon;
          const isHl = highlighted === i;
          return (
            <div
              key={row.label}
              className="flex items-start gap-2.5 px-2 py-1.5 rounded-lg transition-all duration-300"
              style={{
                background: isHl
                  ? "var(--zy-active-subtle)"
                  : "transparent",
              }}
            >
              <Icon
                className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 transition-colors duration-300"
                style={{ color: isHl ? "var(--zy-accent)" : "var(--zy-muted)" }}
              />
              <div>
                <span
                  className="text-xs font-semibold transition-colors duration-300"
                  style={{ color: isHl ? "var(--zy-accent)" : "var(--zy-text)" }}
                >
                  {row.label}
                </span>
                <span
                  className="text-xs ml-1.5 transition-colors duration-300"
                  style={{ color: "var(--zy-muted)" }}
                >
                  {row.desc}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Visual card ────────────────────────────────────────────────────── */

function VisualCard({ step, isDragging }: { step: Step; isDragging: boolean }) {
  const value = step >= 3 ? 95 : 90;
  const bars = [3, 5, 4, 7, 6, step >= 3 ? 10 : 8];

  return (
    <div
      className="rounded-xl overflow-hidden shadow-2xl border w-full transition-transform duration-200"
      style={{
        background: "var(--zy-surface-2)",
        borderColor: "var(--zy-border)",
        transform: isDragging ? "translate(16px, -4px)" : "none",
      }}
    >
      {/* Title */}
      <div
        className="flex items-center gap-2 px-3.5 py-2.5 border-b"
        style={{ borderColor: "var(--zy-border)" }}
      >
        <span
          className="text-[11px] font-mono"
          style={{ color: "var(--zy-muted)" }}
        >
          memory-model.viz
        </span>
      </div>

      <div className="px-4 pt-3 pb-4 space-y-3">
        {/* Isometric box */}
        <div className="flex items-center gap-3">
          <svg
            width="52"
            height="40"
            viewBox="0 0 52 40"
            fill="none"
            aria-hidden="true"
          >
            {/* Top face */}
            <path
              d="M26 2 L50 14 L26 26 L2 14 Z"
              fill="rgba(124,92,255,0.25)"
              stroke="rgba(162,139,255,0.5)"
              strokeWidth="1"
            />
            {/* Left face */}
            <path
              d="M2 14 L26 26 L26 38 L2 26 Z"
              fill="rgba(124,92,255,0.15)"
              stroke="rgba(162,139,255,0.3)"
              strokeWidth="1"
            />
            {/* Right face */}
            <path
              d="M50 14 L26 26 L26 38 L50 26 Z"
              fill="rgba(124,92,255,0.2)"
              stroke="rgba(162,139,255,0.4)"
              strokeWidth="1"
            />
            {/* Label on top */}
            <text
              x="26"
              y="16"
              textAnchor="middle"
              fill="rgba(162,139,255,0.9)"
              fontSize="8"
              fontFamily="monospace"
              fontWeight="600"
            >
              score
            </text>
          </svg>

          <div>
            <div
              className="text-2xl font-bold font-mono transition-all duration-500"
              style={{ color: step >= 3 ? "#3FE0BE" : "var(--zy-text)" }}
            >
              {value}
            </div>
            <div className="text-[10px]" style={{ color: "var(--zy-muted)" }}>
              int
            </div>
          </div>
        </div>

        {/* Sparkline */}
        <div>
          <div
            className="text-[9px] font-mono mb-1.5"
            style={{ color: "var(--zy-muted)" }}
          >
            VALUE HISTORY
          </div>
          <div className="flex items-end gap-1 h-8">
            {bars.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm transition-all duration-500"
                style={{
                  height: `${(h / 10) * 100}%`,
                  background:
                    i === bars.length - 1 && step >= 3
                      ? "#3FE0BE"
                      : "rgba(124,92,255,0.35)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Asha cursor pill */}
        <div className="flex justify-end">
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono"
            style={{
              background: "rgba(124,92,255,0.18)",
              color: "var(--zy-accent)",
              border: "1px solid rgba(162,139,255,0.25)",
            }}
          >
            <MousePointerClick className="w-2.5 h-2.5" />
            Asha
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Scripted cursor ────────────────────────────────────────────────── */

function ScriptedCursor({
  x,
  y,
  visible,
  reducedMotion,
}: {
  x: number;
  y: number;
  visible: boolean;
  reducedMotion: boolean;
}) {
  if (reducedMotion || !visible) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute z-50 flex items-end gap-1"
      animate={{ x, y, opacity: visible ? 1 : 0 }}
      transition={{ type: "spring", stiffness: 60, damping: 18 }}
      style={{ top: 0, left: 0 }}
    >
      {/* Triangle cursor */}
      <svg
        width="16"
        height="20"
        viewBox="0 0 16 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2 2 L2 16 L6.5 11.5 L10 18 L12 17 L8.5 10.5 L14 10.5 Z"
          fill="#7C5CFF"
          stroke="#A28BFF"
          strokeWidth="1"
        />
      </svg>
      {/* Label */}
      <div
        className="mb-0.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold"
        style={{
          background: "#7C5CFF",
          color: "#F1EEFA",
        }}
      >
        Asha
      </div>
    </motion.div>
  );
}

/* ─── Main Hero ──────────────────────────────────────────────────────── */

export function Hero() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Step state for the code window
  const [step, setStep] = useState<Step>(0);
  const [highlighted, setHighlighted] = useState<number>(-1);
  const [isDragging, setIsDragging] = useState(false);

  // Cursor state
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [cursorVisible, setCursorVisible] = useState(false);
  const userInteracted = useRef(false);
  const interactTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const windowsY = useTransform(scrollYProgress, [0, 1], [0, 30]);

  // Step handlers
  const handleStep = useCallback(() => {
    setStep((s) => (s < 3 ? ((s + 1) as Step) : s));
  }, []);
  const handleReplay = useCallback(() => setStep(0), []);

  // Scripted cursor loop (desktop, fine pointer, not reduced motion)
  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window === "undefined") return;
    // Only run on desktop fine pointer
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const SEC = 1000;

    const runLoop = () => {
      if (userInteracted.current) return;

      const timeline: Array<{ delay: number; fn: () => void }> = [
        // Appear near code window
        { delay: 0, fn: () => { setCursorVisible(true); setCursorPos({ x: 90, y: 300 }); } },
        // Move to Step button
        { delay: 600, fn: () => setCursorPos({ x: 112, y: 390 }) },
        // Click step
        { delay: 1200, fn: () => { setStep((s) => (s < 3 ? ((s + 1) as Step) : 0)); } },
        // Move to visual card
        { delay: 1700, fn: () => setCursorPos({ x: 480, y: 310 }) },
        // Drag card
        { delay: 2300, fn: () => setIsDragging(true) },
        // Release
        { delay: 3000, fn: () => setIsDragging(false) },
        // Move to meaning window row 0
        { delay: 3600, fn: () => { setCursorPos({ x: 290, y: 220 }); setHighlighted(0); } },
        { delay: 4600, fn: () => setHighlighted(1) },
        { delay: 5600, fn: () => setHighlighted(2) },
        { delay: 6600, fn: () => setHighlighted(3) },
        { delay: 7600, fn: () => { setHighlighted(-1); setCursorVisible(false); } },
        // Restart after pause
        { delay: 9600, fn: () => runLoop() },
      ];

      const timers = timeline.map(({ delay, fn }) => setTimeout(fn, delay));
      loopTimer.current = timers[timers.length - 1];
    };

    // Start after initial load animation
    const startTimer = setTimeout(() => runLoop(), 1500);

    const onInteract = () => {
      userInteracted.current = true;
      setCursorVisible(false);
      if (interactTimer.current) clearTimeout(interactTimer.current);
      interactTimer.current = setTimeout(() => {
        userInteracted.current = false;
        runLoop();
      }, 4000);
    };

    window.addEventListener("mousemove", onInteract, { passive: true });
    window.addEventListener("click", onInteract, { passive: true });

    return () => {
      clearTimeout(startTimer);
      window.removeEventListener("mousemove", onInteract);
      window.removeEventListener("click", onInteract);
    };
  }, [reducedMotion]);

  // Announce step changes to screen readers
  const stepAnnouncements = ["", "score is set to 90.", "score increases by 5.", "print outputs 95."];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{
        minHeight: "calc(100svh - var(--navbar-height, 64px))",
        background: "var(--zy-bg)",
      }}
    >
      {/* SR live region */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {step > 0 ? stepAnnouncements[step] : ""}
      </div>

      {/* Background: faint grid + violet radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(124,92,255,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,92,255,0.06) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 10%, rgba(124,92,255,0.18) 0%, transparent 70%)",
        }}
      />

      {/* ── Top text block ── */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 sm:px-6 pt-16 sm:pt-20 lg:pt-24 max-w-4xl mx-auto">
        {/* Eyebrow pill */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: reducedMotion ? 0 : 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-medium mb-6"
          style={{
            background: "var(--zy-surface)",
            border: "1px solid var(--zy-border)",
            color: "var(--zy-text)",
          }}
        >
          <Sparkles
            className="w-3.5 h-3.5"
            style={{ color: "var(--zy-data)" }}
          />
          A New Medium for Learning Technology
        </motion.div>

        {/* H1 */}
        <h1
          className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.08] text-balance mb-5"
          style={{
            fontFamily: "var(--font-display), var(--font-bricolage), sans-serif",
            color: "var(--zy-text)",
          }}
        >
          <motion.span
            className="block"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: reducedMotion ? 0 : 0.7 }}
          >
            Understand Technology.
          </motion.span>
          <motion.span
            className="block"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: reducedMotion ? 0 : 0.85 }}
            style={{ color: "var(--zy-accent)" }}
          >
            Don&apos;t Just Memorize It.
          </motion.span>
        </h1>

        {/* Description */}
        <motion.p
          className="text-lg sm:text-xl leading-relaxed text-balance max-w-2xl mb-7"
          style={{ color: "var(--zy-muted)" }}
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: reducedMotion ? 0 : 1.0 }}
        >
          From your first line of Python to building intelligent machine learning
          systems, discover technology through interactive experiences, visual
          explanations, and real-world projects.
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="flex flex-wrap items-center justify-center gap-3.5 mb-6"
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: reducedMotion ? 0 : 1.1 }}
        >
          <Link
            href="/learn/module-1/episode-1"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-base font-semibold transition-all duration-200 active:scale-[0.98]"
            style={{
              background: "var(--zy-accent-fill)",
              color: "#FFFFFF",
              boxShadow: "0 2px 20px rgba(124,92,255,0.35)",
            }}
          >
            Start Learning
            <ArrowRight className="w-4 h-4 ml-0.5" />
          </Link>
          <Link
            href="/how-we-teach"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-base font-medium transition-all duration-200 active:scale-[0.98]"
            style={{
              background: "var(--zy-surface)",
              color: "var(--zy-text)",
              border: "1px solid var(--zy-border)",
            }}
          >
            <Compass
              className="w-4 h-4"
              style={{ color: "var(--zy-data)" }}
            />
            Explore Our Approach
          </Link>
        </motion.div>

        {/* Chips */}
        <motion.div
          className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-mono"
          style={{ color: "var(--zy-muted)" }}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: reducedMotion ? 0 : 1.2 }}
        >
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" style={{ color: "var(--zy-accent)" }} />
            100% In-Browser Execution
          </div>
          <span
            className="hidden sm:inline"
            style={{ color: "var(--zy-border)" }}
          >
            •
          </span>
          <div className="flex items-center gap-1.5">
            <Sparkles
              className="w-3.5 h-3.5"
              style={{ color: "var(--zy-data)" }}
            />
            Interactive Memory Models
          </div>
          <span
            className="hidden sm:inline"
            style={{ color: "var(--zy-border)" }}
          >
            •
          </span>
          <div className="flex items-center gap-1.5">
            <ShieldCheck
              className="w-3.5 h-3.5"
              style={{ color: "var(--zy-accent)" }}
            />
            Zero Setup Required
          </div>
        </motion.div>
      </div>

      {/* ── ZERO-YAWN Wordmark (behind windows) ── */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 flex justify-center select-none"
        style={{
          top: "clamp(80px, 14vh, 160px)",
          y: wordmarkY,
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 70%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, black 0%, black 70%, transparent 100%)",
          zIndex: 1,
        }}
      >
        {/* Desktop: single row */}
        <div
          className="hidden md:flex items-baseline gap-0 font-bold tracking-tight"
          style={{
            fontFamily: "var(--font-display), var(--font-bricolage), sans-serif",
            fontSize: "clamp(80px, 18vw, 340px)",
            lineHeight: "0.88",
            color: "rgba(162,139,255,0.07)",
            letterSpacing: "-0.04em",
          }}
        >
          {"ZERO".split("").map((ch, i) => (
            <WordmarkChar
              key={`z${i}`}
              char={ch}
              delay={i * 0.05}
              reducedMotion={reducedMotion}
            />
          ))}
          {/* Mint bar replacing hyphen */}
          <motion.span
            className="inline-block mx-[0.06em] rounded-sm self-center"
            style={{
              width: "0.08em",
              height: "0.6em",
              background: "rgba(63,224,190,0.18)",
              flexShrink: 0,
            }}
            initial={reducedMotion ? false : { scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{
              duration: 0.4,
              delay: reducedMotion ? 0 : 0.25,
              ease: "easeOut",
            }}
          />
          {"YAWN".split("").map((ch, i) => (
            <WordmarkChar
              key={`y${i}`}
              char={ch}
              delay={0.2 + i * 0.05}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>

        {/* Mobile: stacked */}
        <div
          className="flex md:hidden flex-col items-center font-bold"
          style={{
            fontFamily: "var(--font-display), var(--font-bricolage), sans-serif",
            fontSize: "32vw",
            lineHeight: "0.88",
            color: "rgba(162,139,255,0.07)",
            letterSpacing: "-0.04em",
          }}
        >
          <div>ZERO</div>
          <div>YAWN</div>
        </div>
      </motion.div>

      {/* ── Three floating windows ── */}
      <motion.div
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 mt-16 sm:mt-20 pb-20"
        style={{ y: windowsY }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          {/* Code window */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: reducedMotion ? 0 : 1.3 }}
            style={{
              transform: "rotate(-1.5deg)",
              transformOrigin: "top center",
            }}
          >
            <CodeWindow step={step} onStep={handleStep} onReplay={handleReplay} />
          </motion.div>

          {/* Meaning window */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: reducedMotion ? 0 : 1.45 }}
            style={{
              transform: "rotate(1deg)",
              transformOrigin: "top center",
            }}
          >
            <MeaningWindow highlighted={highlighted} />
          </motion.div>

          {/* Visual card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: reducedMotion ? 0 : 1.6 }}
            className="hidden md:block"
            style={{
              transform: "rotate(-0.8deg)",
              transformOrigin: "top center",
            }}
          >
            <VisualCard step={step} isDragging={isDragging} />
          </motion.div>
        </div>

        {/* Keyboard hint */}
        <motion.p
          className="text-center mt-6 text-xs font-mono"
          style={{ color: "var(--zy-muted)" }}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: reducedMotion ? 0 : 1.9 }}
        >
          <ChevronRight className="w-3 h-3 inline mr-1" />
          Click <strong style={{ color: "var(--zy-accent)" }}>Step</strong> to
          walk through the code line by line
        </motion.p>
      </motion.div>

      {/* Scripted Asha cursor */}
      <ScriptedCursor
        x={cursorPos.x}
        y={cursorPos.y}
        visible={cursorVisible}
        reducedMotion={reducedMotion}
      />
    </section>
  );
}
