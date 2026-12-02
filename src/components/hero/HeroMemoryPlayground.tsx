"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, StepForward, Sparkles, Terminal } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

type ExampleId = "score" | "bag";

interface HeroMemoryPlaygroundProps {
  onIntroCompleteTrigger?: boolean;
}

const XP_OPTIONS = [20, 40, 70] as const;

export function HeroMemoryPlayground({
  onIntroCompleteTrigger = false,
}: HeroMemoryPlaygroundProps) {
  const reducedMotion = usePrefersReducedMotion();

  const cardRef = useRef<HTMLDivElement>(null);
  const [example, setExample] = useState<ExampleId>("score");
  const [startXp, setStartXp] = useState<number>(40);
  // step 0..3 correspond to Python lines 1..4
  const [step, setStep] = useState<number>(() => (reducedMotion ? 3 : 0));
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !reducedMotion);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [isTabVisible, setIsTabVisible] = useState<boolean>(true);

  const hasStartedRef = useRef(false);

  // Track visibility so background intervals pause offscreen
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Start stepping once the hero intro completes (if playing)
  useEffect(() => {
    if (onIntroCompleteTrigger && !hasStartedRef.current && !reducedMotion) {
      hasStartedRef.current = true;
    }
  }, [onIntroCompleteTrigger, reducedMotion]);

  // Auto-advance steps cleanly
  useEffect(() => {
    if (reducedMotion || !isPlaying || !isVisible || !isTabVisible) return;
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % 4);
    }, 2200);
    return () => clearInterval(interval);
  }, [reducedMotion, isPlaying, isVisible, isTabVisible]);

  // Derived runtime state for "Score & Level" example
  const xpAfterAdd = startXp + 25;
  const currentXp = step === 0 ? startXp : xpAfterAdd;
  const passedPro = xpAfterAdd >= 60;
  const levelVal = passedPro ? '"Pro"' : '"Starter"';
  const showXpBox = step >= 0;
  const showLevelBox = step >= 2;
  const showScoreOutput = step >= 3;

  // Derived runtime state for "Shopping Bag" example
  const showBagBox = step >= 0;
  const bagItems = step === 0 ? ['"book"'] : ['"book"', '"pen"'];
  const showCountBox = step >= 2;
  const showBagOutput = step >= 3;

  const scoreLines = [
    {
      num: 1,
      text: `xp = ${startXp}`,
      caption: `Creates a box named xp in memory and puts ${startXp} inside it.`,
    },
    {
      num: 2,
      text: "xp += 25",
      caption: `Adds 25 to the value inside xp — updating the box to ${xpAfterAdd}.`,
    },
    {
      num: 3,
      text: 'level = "Pro" if xp >= 60 else "Starter"',
      caption: `${xpAfterAdd} >= 60 is ${passedPro ? "True" : "False"}, so level gets ${levelVal}.`,
    },
    {
      num: 4,
      text: "print(xp, level)",
      caption: `Reads both boxes from memory and prints ${xpAfterAdd} ${passedPro ? "Pro" : "Starter"}.`,
    },
  ] as const;

  const bagLines = [
    {
      num: 1,
      text: 'bag = ["book"]',
      caption: 'Creates a list box named bag with 1 item: "book".',
    },
    {
      num: 2,
      text: 'bag.append("pen")',
      caption: 'Adds "pen" directly into the same bag box without making a copy.',
    },
    {
      num: 3,
      text: "count = len(bag)",
      caption: "Counts the 2 items inside bag and stores 2 in a new box: count.",
    },
    {
      num: 4,
      text: "print(count, bag)",
      caption: "Reads both memory boxes and prints 2 ['book', 'pen'].",
    },
  ] as const;

  const activeLines = example === "score" ? scoreLines : bagLines;
  const activeCaption = activeLines[step].caption;

  const handleSelectExample = useCallback((next: ExampleId) => {
    setExample(next);
    setStep(0);
    setIsPlaying(true);
  }, []);

  const handleSelectLine = useCallback((idx: number) => {
    setIsPlaying(false);
    setStep(idx);
  }, []);

  const handleStep = useCallback(() => {
    setIsPlaying(false);
    setStep((prev) => (prev + 1) % 4);
  }, []);

  const handleReset = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleCycleXp = useCallback((val: number) => {
    setStartXp(val);
    setStep(2); // jump straight to seeing the updated calculation & branch
    setIsPlaying(false);
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative w-full rounded-[20px] border border-[var(--zy-border)] flex flex-col overflow-hidden backdrop-blur-xl"
      style={{
        background: "var(--zy-surface)",
        backgroundColor: "color-mix(in srgb, var(--zy-surface) 78%, transparent)",
        boxShadow:
          "0 20px 48px -10px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(162, 139, 255, 0.08)",
        zIndex: 20,
      }}
    >
      {/* ── Title Bar ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--zy-border)] select-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400/50 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/50 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-400/50 inline-block" />
          </div>
          <span
            className="text-xs font-mono tracking-wider ml-1"
            style={{ color: "var(--zy-muted)" }}
          >
            zyrix · live memory
          </span>
        </div>

        {/* Example Switcher */}
        <div
          className="inline-flex items-center rounded-full p-0.5 border border-[var(--zy-border)]"
          style={{ background: "var(--zy-surface-2)" }}
          role="tablist"
          aria-label="Choose interactive code example"
        >
          <button
            type="button"
            role="tab"
            aria-selected={example === "score"}
            onClick={() => handleSelectExample("score")}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono transition-colors ${
              example === "score"
                ? "text-white font-semibold"
                : "text-[var(--zy-muted)] hover:text-[var(--zy-text)]"
            }`}
            style={
              example === "score"
                ? { background: "var(--zy-accent-fill)" }
                : undefined
            }
          >
            Score
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={example === "bag"}
            onClick={() => handleSelectExample("bag")}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono transition-colors ${
              example === "bag"
                ? "text-white font-semibold"
                : "text-[var(--zy-muted)] hover:text-[var(--zy-text)]"
            }`}
            style={
              example === "bag"
                ? { background: "var(--zy-accent-fill)" }
                : undefined
            }
          >
            List
          </button>
        </div>
      </div>

      {/* ── Code Editor Area ──────────────────────────────────────────── */}
      <div className="px-4 pt-3.5 pb-3 border-b border-[var(--zy-border)]">
        <div className="flex items-center justify-between mb-2">
          <span
            className="text-[10px] font-mono uppercase tracking-widest"
            style={{ color: "var(--zy-muted)" }}
          >
            1. Python Code (click any line)
          </span>
          {example === "score" && (
            <div className="flex items-center gap-1">
              <span
                className="text-[10px] font-mono mr-1"
                style={{ color: "var(--zy-muted)" }}
              >
                try xp =
              </span>
              {XP_OPTIONS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleCycleXp(val)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono border transition-colors ${
                    startXp === val
                      ? "border-[var(--zy-accent)] text-[var(--zy-accent)] bg-[var(--zy-active-subtle)] font-semibold"
                      : "border-[var(--zy-border)] text-[var(--zy-muted)] hover:text-[var(--zy-text)]"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1 font-mono text-xs sm:text-[13px]">
          {activeLines.map((line, idx) => {
            const isActive = step === idx;
            return (
              <button
                key={line.num}
                type="button"
                onClick={() => handleSelectLine(idx)}
                className="relative w-full text-left flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zy-accent)]"
                style={{
                  color: isActive ? "var(--zy-text)" : "var(--zy-muted)",
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="hero-memory-active-line"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 360, damping: 30 }
                    }
                    className="absolute inset-0 rounded-lg border-l-2 border-[var(--zy-accent-fill)]"
                    style={{ background: "var(--zy-active-subtle)" }}
                  />
                )}
                <span className="relative z-10 w-3 text-[11px] opacity-50 select-none">
                  {line.num}
                </span>
                <span className="relative z-10 truncate font-medium">
                  {line.text}
                </span>
                {isActive && (
                  <span
                    className="relative z-10 ml-auto text-[10px] px-1.5 py-0.5 rounded font-semibold shrink-0"
                    style={{
                      background: "var(--zy-run-subtle)",
                      color: "var(--zy-run-text)",
                    }}
                  >
                    running
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Live Memory Boxes Visualization ───────────────────────────── */}
      <div className="px-4 py-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span
            className="text-[10px] font-mono uppercase tracking-widest flex items-center gap-1.5"
            style={{ color: "var(--zy-muted)" }}
          >
            <Sparkles className="w-3 h-3" style={{ color: "var(--zy-accent)" }} />
            2. Live Memory Boxes
          </span>
          <span className="text-[10px] font-mono" style={{ color: "var(--zy-muted)" }}>
            step {step + 1} / 4
          </span>
        </div>

        {/* Memory Slots Grid */}
        {example === "score" ? (
          <div className="grid grid-cols-2 gap-3 min-h-[96px]">
            {/* Box 1: xp */}
            <AnimatePresence mode="popLayout">
              {showXpBox && (
                <motion.div
                  key="box-xp"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.92, y: 8 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    borderColor:
                      step === 0 || step === 1
                        ? "var(--zy-accent)"
                        : "var(--zy-border)",
                  }}
                  transition={{ duration: 0.28 }}
                  className="rounded-xl border p-3 flex flex-col justify-between relative overflow-hidden"
                  style={{ background: "var(--zy-surface-2)" }}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="font-semibold" style={{ color: "var(--zy-text)" }}>
                      xp
                    </span>
                    <span
                      className="px-1.5 py-0.5 rounded text-[10px]"
                      style={{
                        background: "var(--zy-surface)",
                        color: "var(--zy-muted)",
                      }}
                    >
                      int
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline gap-2">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={currentXp}
                        initial={reducedMotion ? false : { opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, y: 8 }}
                        transition={{ duration: 0.22 }}
                        className="text-2xl font-mono font-bold tabular-nums"
                        style={{ color: "var(--zy-text)" }}
                      >
                        {currentXp}
                      </motion.span>
                    </AnimatePresence>

                    {step === 1 && (
                      <motion.span
                        initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-xs font-mono font-semibold px-1.5 py-0.5 rounded-full"
                        style={{
                          background: "var(--zy-run-subtle)",
                          color: "var(--zy-run-text)",
                        }}
                      >
                        +25
                      </motion.span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Box 2: level */}
            {showLevelBox ? (
              <motion.div
                key={`box-level-${levelVal}`}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.92, y: 8 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  borderColor: step === 2 ? "var(--zy-data)" : "var(--zy-border)",
                }}
                transition={{ duration: 0.3 }}
                className="rounded-xl border p-3 flex flex-col justify-between"
                style={{ background: "var(--zy-surface-2)" }}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="font-semibold" style={{ color: "var(--zy-text)" }}>
                    level
                  </span>
                  <span
                    className="px-1.5 py-0.2 rounded text-[10px]"
                    style={{
                      background: "var(--zy-surface)",
                      color: "var(--zy-muted)",
                    }}
                  >
                    str
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-1">
                  <span
                    className="text-lg sm:text-xl font-mono font-bold truncate"
                    style={{
                      color: passedPro ? "var(--zy-run-text)" : "var(--zy-accent)",
                    }}
                  >
                    {levelVal}
                  </span>
                  <span
                    className="text-[10px] font-mono shrink-0"
                    style={{ color: "var(--zy-muted)" }}
                  >
                    {passedPro ? "≥ 60 ✓" : "< 60"}
                  </span>
                </div>
              </motion.div>
            ) : (
              <div
                className="rounded-xl border border-dashed p-3 flex items-center justify-center text-[11px] font-mono"
                style={{
                  borderColor: "var(--zy-border)",
                  color: "var(--zy-muted)",
                }}
              >
                waiting for line 3…
              </div>
            )}
          </div>
        ) : (
          /* List Example Memory Slots */
          <div className="grid grid-cols-3 gap-2.5 min-h-[96px]">
            {/* Box 1: bag (2 cols) */}
            {showBagBox && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  borderColor:
                    step === 0 || step === 1 ? "var(--zy-accent)" : "var(--zy-border)",
                }}
                className="col-span-2 rounded-xl border p-3 flex flex-col justify-between"
                style={{ background: "var(--zy-surface-2)" }}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="font-semibold" style={{ color: "var(--zy-text)" }}>
                    bag
                  </span>
                  <span
                    className="px-1.5 rounded text-[10px]"
                    style={{ background: "var(--zy-surface)", color: "var(--zy-muted)" }}
                  >
                    list
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <AnimatePresence>
                    {bagItems.map((item, idx) => (
                      <motion.span
                        key={item}
                        initial={reducedMotion ? false : { opacity: 0, scale: 0.75, x: -6 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, scale: 0.75 }}
                        transition={{ duration: 0.25 }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-mono font-medium"
                        style={{
                          background: "var(--zy-surface)",
                          borderColor:
                            idx === 1 && step === 1
                              ? "var(--zy-data)"
                              : "var(--zy-border)",
                          color:
                            idx === 1 && step === 1
                              ? "var(--zy-run-text)"
                              : "var(--zy-text)",
                        }}
                      >
                        <span className="text-[10px] opacity-50">[{idx}]</span>
                        {item}
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* Box 2: count (1 col) */}
            {showCountBox ? (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  borderColor: step === 2 ? "var(--zy-data)" : "var(--zy-border)",
                }}
                className="col-span-1 rounded-xl border p-3 flex flex-col justify-between"
                style={{ background: "var(--zy-surface-2)" }}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="font-semibold" style={{ color: "var(--zy-text)" }}>
                    count
                  </span>
                </div>
                <span
                  className="mt-2 text-2xl font-mono font-bold tabular-nums"
                  style={{ color: "var(--zy-run-text)" }}
                >
                  2
                </span>
              </motion.div>
            ) : (
              <div
                className="col-span-1 rounded-xl border border-dashed p-2 flex items-center justify-center text-center text-[10px] font-mono"
                style={{ borderColor: "var(--zy-border)", color: "var(--zy-muted)" }}
              >
                line 3…
              </div>
            )}
          </div>
        )}

        {/* Output Row */}
        <div
          className="rounded-lg border px-3 py-2 flex items-center justify-between font-mono text-xs"
          style={{
            background: "var(--zy-surface-2)",
            borderColor:
              step === 3 ? "var(--zy-data)" : "var(--zy-border)",
          }}
        >
          <span className="flex items-center gap-1.5" style={{ color: "var(--zy-muted)" }}>
            <Terminal className="w-3.5 h-3.5" style={{ color: "var(--zy-run-text)" }} />
            output:
          </span>
          <span
            className="font-semibold tabular-nums"
            style={{
              color:
                (example === "score" ? showScoreOutput : showBagOutput)
                  ? "var(--zy-run-text)"
                  : "var(--zy-muted)",
            }}
          >
            {example === "score"
              ? showScoreOutput
                ? `${xpAfterAdd} ${passedPro ? "Pro" : "Starter"}`
                : "waiting for print()…"
              : showBagOutput
              ? "2 ['book', 'pen']"
              : "waiting for print()…"}
          </span>
        </div>
      </div>

      {/* ── Plain-English Explanation & Controls ──────────────────────── */}
      <div className="px-4 py-3 border-t border-[var(--zy-border)] bg-[var(--zy-surface-2)]/45 flex flex-col gap-2.5">
        <p
          className="text-xs leading-relaxed min-h-[34px]"
          style={{
            color: "var(--zy-text)",
            fontFamily: "var(--font-figtree), var(--font-sans), sans-serif",
          }}
          aria-live="polite"
        >
          {activeCaption}
        </p>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleStep}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono rounded-lg border border-[var(--zy-border)] bg-[var(--zy-surface)] text-[var(--zy-text)] hover:border-[var(--zy-accent)] transition-colors active:scale-95"
            >
              <StepForward className="w-3 h-3" />
              Step
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-pressed={isPlaying}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono rounded-lg border transition-colors active:scale-95 ${
                isPlaying
                  ? "border-[var(--zy-accent)] text-[var(--zy-accent)] bg-[var(--zy-active-subtle)]"
                  : "border-[var(--zy-border)] bg-[var(--zy-surface)] text-[var(--zy-muted)] hover:text-[var(--zy-text)]"
              }`}
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {isPlaying ? "Pause" : "Auto"}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-mono rounded-lg border border-[var(--zy-border)] bg-[var(--zy-surface)] text-[var(--zy-muted)] hover:text-[var(--zy-text)] transition-colors active:scale-95"
              aria-label="Reset steps"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          <span className="text-[10px] font-mono hidden sm:inline" style={{ color: "var(--zy-muted)" }}>
            See inside every line
          </span>
        </div>
      </div>
    </div>
  );
}
