"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Cpu, BrainCircuit } from "lucide-react";

/* ── Inline icon pill with optional execution glow ───────────────────────── */
export function IconPill({
  icon: Icon,
  delay,
  reducedMotion,
  isExecuting = false,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  delay: number;
  reducedMotion: boolean;
  isExecuting?: boolean;
}) {
  return (
    <motion.span
      className="inline-flex items-center justify-center rounded-full border align-middle mx-2 transition-all duration-300"
      style={{
        background: isExecuting ? "rgba(124,92,255,0.25)" : "var(--zy-surface-2)",
        borderColor: isExecuting ? "var(--zy-accent)" : "var(--zy-border)",
        boxShadow: isExecuting
          ? "0 0 18px var(--zy-accent), inset 0 0 10px var(--zy-accent), 0 0 0 1px var(--zy-accent)"
          : "inset 0 0 8px rgba(162,139,255,0.2), 0 0 0 1px rgba(162,139,255,0.1)",
        height: "0.75em",
        minWidth: "1.4em",
        padding: "0 0.3em",
        verticalAlign: "middle",
      }}
      initial={reducedMotion ? false : { scale: 0.5, rotate: -6, opacity: 0 }}
      animate={{
        scale: isExecuting ? 1.08 : 1,
        rotate: 0,
        opacity: 1,
      }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <span
        style={{
          color: isExecuting ? "#FFFFFF" : "var(--zy-accent)",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Icon className="w-4 h-4" strokeWidth={1.75} />
      </span>
    </motion.span>
  );
}

/* ── Stepped Headline Line ───────────────────────────────────────────────── */
function HeadlineLine({
  children,
  delay,
  indent,
  reducedMotion,
}: {
  children: React.ReactNode;
  delay: number;
  indent: string;
  reducedMotion: boolean;
}) {
  return (
    <div className={`[overflow:clip] pb-2 -mb-2 ${indent}`}>
      <motion.div
        initial={reducedMotion ? false : { y: "105%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
        className="pb-1"
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ── HeroHeadline with Asha Cursor Intro ─────────────────────────────────── */
interface HeroHeadlineProps {
  onIntroComplete?: () => void;
  reducedMotion: boolean;
}

export function HeroHeadline({ onIntroComplete, reducedMotion }: HeroHeadlineProps) {
  // Phase of intro animation:
  // "done" (final state: "Run"), "init" ("Memorize" visible), "cursor_glide", "selecting", "collapsing", "typing"
  const [phase, setPhase] = useState<
    "done" | "init" | "cursor_glide" | "selecting" | "collapsing" | "typing"
  >(() => {
    if (typeof window === "undefined") return "done";
    if (reducedMotion) return "done";
    try {
      const search = new URLSearchParams(window.location.search);
      if (search.get("intro") === "1") return "init";
      if (sessionStorage.getItem("zyrix-hero-intro-seen")) return "done";
    } catch {
      return "done";
    }
    return "init";
  });

  const [typedLetters, setTypedLetters] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [showCursor, setShowCursor] = useState(false);
  const [cursorFade, setCursorFade] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 140, y: 70 });
  const [selectionActive, setSelectionActive] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const headlineStyle: React.CSSProperties = {
    fontFamily: "var(--font-sora), var(--font-display), sans-serif",
    fontWeight: 600,
    letterSpacing: "-0.03em",
    color: "var(--zy-text)",
  };

  const onIntroCompleteRef = useRef(onIntroComplete);
  useEffect(() => {
    onIntroCompleteRef.current = onIntroComplete;
  }, [onIntroComplete]);

  useEffect(() => {
    if (phase === "done") {
      onIntroCompleteRef.current?.();
      return;
    }

    // Sequence timeline:
    // t = 1.0s: Asha cursor appears and glides to "Memorize" over 0.7s
    const tGlide = setTimeout(() => {
      setPhase("cursor_glide");
      setShowCursor(true);
      setCursorPos({ x: 0, y: 0 });
    }, 1000);

    // t = 1.7s: selection highlight sweeps across "Memorize" over 0.25s
    const tSelect = setTimeout(() => {
      setPhase("selecting");
      setSelectionActive(true);
    }, 1700);

    // t = 2.0s: selected word collapses to 0 width over 0.25s while caret blinks
    const tCollapse = setTimeout(() => {
      setPhase("collapsing");
      setCollapsed(true);
      setSelectionActive(false);
    }, 2000);

    // t = 2.3s: word "Run" is typed in italic serif, in accent violet, every 90ms.
    // Both inline pills glow for 600ms as if executing.
    const tTypeStart = setTimeout(() => {
      setPhase("typing");
      setIsExecuting(true);
      setTypedLetters("R");
    }, 2300);

    const tTypeU = setTimeout(() => {
      setTypedLetters("Ru");
    }, 2390);

    const tTypeN = setTimeout(() => {
      setTypedLetters("Run");
    }, 2480);

    // t = 2.8s: cursor tag fades out, caret disappears, Part A autoplay starts
    const tFinish = setTimeout(() => {
      setCursorFade(true);
      setPhase("done");
      try {
        sessionStorage.setItem("zyrix-hero-intro-seen", "1");
      } catch {
        // Safe fallback
      }
      onIntroCompleteRef.current?.();
    }, 2800);

    // t = 2.9s: execution glow turns off
    const tGlowOff = setTimeout(() => {
      setIsExecuting(false);
      setShowCursor(false);
    }, 2900);

    return () => {
      clearTimeout(tGlide);
      clearTimeout(tSelect);
      clearTimeout(tCollapse);
      clearTimeout(tTypeStart);
      clearTimeout(tTypeU);
      clearTimeout(tTypeN);
      clearTimeout(tFinish);
      clearTimeout(tGlowOff);
    };
  }, [phase]);

  return (
    <h1
      className="text-4xl sm:text-5xl lg:text-6xl text-center md:text-left leading-[1.08] sm:leading-[1.1]"
      style={headlineStyle}
    >
      {/* Accessible text is ALWAYS the final string */}
      <span className="sr-only">
        Understand Technology. Don&apos;t Just Run It.
      </span>

      {/* Visual stepped headline */}
      <span aria-hidden="true" className="contents">
        <HeadlineLine delay={0.1} indent="md:ml-0" reducedMotion={reducedMotion}>
          Understand
          <IconPill
            icon={Cpu}
            delay={0.22}
            reducedMotion={reducedMotion}
            isExecuting={isExecuting}
          />
        </HeadlineLine>

        <HeadlineLine
          delay={0.22}
          indent="md:ml-10 lg:ml-16"
          reducedMotion={reducedMotion}
        >
          Technology. Don&apos;t Just
        </HeadlineLine>

        <HeadlineLine
          delay={0.34}
          indent="md:ml-20 lg:ml-32"
          reducedMotion={reducedMotion}
        >
          <IconPill
            icon={BrainCircuit}
            delay={0.46}
            reducedMotion={reducedMotion}
            isExecuting={isExecuting}
          />

          {/* Changing Word Container: animates strictly inside its own line without vertical shift */}
          <span className="relative inline-flex items-baseline align-baseline whitespace-nowrap">
            {phase === "done" ? (
              /* Final state */
              <span
                style={{
                  fontFamily:
                    "var(--font-instrument-serif), var(--font-serif), serif",
                  fontStyle: "italic",
                  color: "var(--zy-accent)",
                  paddingRight: "0.14em",
                  paddingLeft: "0.02em",
                }}
              >
                Run
              </span>
            ) : phase === "typing" ? (
              /* Typing "Run" state */
              <span className="inline-flex items-baseline">
                <span
                  style={{
                    fontFamily:
                      "var(--font-instrument-serif), var(--font-serif), serif",
                    fontStyle: "italic",
                    color: "var(--zy-accent)",
                    paddingRight: "0.06em",
                    paddingLeft: "0.02em",
                  }}
                >
                  {typedLetters}
                </span>
                {/* Blinking Caret */}
                <span
                  className="inline-block w-[2px] h-[0.8em] bg-[var(--zy-accent)] ml-0.5 align-middle animate-pulse"
                  aria-hidden="true"
                />
              </span>
            ) : (
              /* "Memorize" initial / selecting / collapsing state */
              <span className="relative inline-flex items-baseline">
                <span
                  className="relative inline-block overflow-hidden transition-all duration-250 ease-out"
                  style={{
                    maxWidth: collapsed ? "0px" : "5.5em",
                    opacity: collapsed ? 0 : 1,
                    fontFamily:
                      "var(--font-instrument-serif), var(--font-serif), serif",
                    fontStyle: "italic",
                    color: "var(--zy-muted)",
                    paddingRight: collapsed ? "0px" : "0.14em",
                    paddingLeft: "0.02em",
                  }}
                >
                  Memorize
                  {/* Selection highlight (accent at 30% opacity) */}
                  <span
                    className="absolute inset-0 pointer-events-none transition-all duration-250 ease-out rounded-sm"
                    style={{
                      background: "var(--zy-accent)",
                      opacity: selectionActive ? 0.35 : 0,
                      width: selectionActive ? "100%" : "0%",
                    }}
                  />
                </span>

                {/* Blinking Caret during collapse */}
                {collapsed && (
                  <span
                    className="inline-block w-[2px] h-[0.8em] bg-[var(--zy-accent)] ml-0.5 align-middle animate-pulse"
                    aria-hidden="true"
                  />
                )}
              </span>
            )}

            {/* Asha Cursor Tag */}
            {showCursor && (
              <span
                className="absolute z-30 pointer-events-none select-none transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  left: "100%",
                  top: "0.15em",
                  transform: `translate(${cursorPos.x}px, ${cursorPos.y}px)`,
                  opacity: cursorFade ? 0 : 1,
                }}
              >
                {/* Mouse cursor arrow */}
                <span className="absolute -left-2 -top-2 flex items-center">
                  <svg
                    className="w-3.5 h-3.5 fill-[var(--zy-accent-fill)] text-[var(--zy-accent-fill)] -rotate-45 drop-shadow"
                    viewBox="0 0 24 24"
                  >
                    <path d="M3 3l7 18 3-7 7-3L3 3z" />
                  </svg>
                </span>
                {/* Violet Pill labeled "Asha" */}
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium shadow-lg ml-1 whitespace-nowrap"
                  style={{
                    background: "var(--zy-accent-fill)",
                    color: "#FFFFFF",
                    boxShadow: "0 4px 14px rgba(124,92,255,0.45)",
                    border: "1px solid rgba(255,255,255,0.25)",
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  Asha
                </span>
              </span>
            )}
          </span>{" "}
          It.
        </HeadlineLine>
      </span>
    </h1>
  );
}
