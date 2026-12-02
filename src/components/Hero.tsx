"use client";

import React, { useRef, useState, useCallback } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Compass, Sparkles, ShieldCheck, Zap } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";
import { HeroHeadline } from "@/components/hero/HeroHeadline";
import { HeroRegressionPlayground } from "@/components/hero/HeroRegressionPlayground";

const EYEBROW_PARTS = [
  { prefix: "", highlight: "Z", suffix: "ERO·" },
  { prefix: "", highlight: "Y", suffix: "AWN · " },
  { prefix: "", highlight: "R", suffix: "EAL-TIME · " },
  { prefix: "", highlight: "I", suffix: "NTERACTIVE · " },
  { prefix: "E", highlight: "X", suffix: "ECUTION" },
] as const;

/* ── Contour SVG (background art) ─────────────────────────────────── */
function ContourSVG({ className }: { className?: string }) {
  const ellipses = Array.from({ length: 18 }, (_, i) => ({
    rx: 40 + i * 10,
    ry: 28 + i * 7,
    rot: (i * 11) % 360,
    op: 0.18 + (i % 5) * 0.075,
  }));
  return (
    <svg
      viewBox="0 0 300 300"
      fill="none"
      className={`zy-motion-drift ${className ?? ""}`}
      aria-hidden="true"
      style={{ animation: "zy-contour-drift 80s linear infinite" }}
    >
      {ellipses.map((e, i) => (
        <ellipse
          key={i}
          cx="150"
          cy="150"
          rx={e.rx}
          ry={e.ry}
          stroke={`rgba(162,139,255,${e.op.toFixed(2)})`}
          strokeWidth="1"
          fill="none"
          transform={`rotate(${e.rot} 150 150)`}
        />
      ))}
    </svg>
  );
}

/* ── Magnetic button wrapper ───────────────────────────────────────── */
function MagneticLink({
  href,
  className,
  children,
  reducedMotion,
  style,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
  reducedMotion: boolean;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [xy, setXY] = React.useState({ x: 0, y: 0 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    setXY({ x: dx * 0.15, y: dy * 0.15 });
  };
  const onLeave = () => setXY({ x: 0, y: 0 });

  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className="inline-block">
      <motion.div animate={{ x: xy.x, y: xy.y }} transition={{ type: "spring", stiffness: 200, damping: 20 }}>
        <Link href={href} className={className} style={style}>
          {children}
        </Link>
      </motion.div>
    </div>
  );
}

/* ── Main Hero ─────────────────────────────────────────────────────── */
export function Hero() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const [introCompleted, setIntroCompleted] = useState(false);

  const handleIntroComplete = useCallback(() => {
    setIntroCompleted(true);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{ minHeight: "100svh", background: "var(--zy-bg)" }}
    >
      {/* Contour art corners — stays behind the card */}
      <ContourSVG className="pointer-events-none absolute -top-10 -right-10 w-72 h-72 opacity-70 z-0" />
      <ContourSVG className="pointer-events-none absolute -bottom-10 -left-10 w-72 h-72 opacity-50 scale-x-[-1] z-0" />

      {/* Grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(162,139,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(162,139,255,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full h-[480px] z-0"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(124,92,255,0.18) 0%, transparent 70%)",
        }}
      />

      {/* Content wrapper with two-column responsive layout */}
      <motion.div
        style={reducedMotion ? {} : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 w-full"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
            {/* Left Column: Text Block (~58% width on desktop) */}
            <div className="flex flex-col items-center md:items-start text-center md:text-left lg:col-span-7">
              {/* Eyebrow chip */}
              <motion.div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--zy-border)] text-xs font-mono tracking-widest uppercase mb-4 sm:mb-5"
                style={{ background: "var(--zy-surface-2)", color: "var(--zy-muted)" }}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
              >
                <Sparkles className="w-3 h-3" style={{ color: "var(--zy-data)" }} />
                <span>
                  {EYEBROW_PARTS.map((part, i) => (
                    <React.Fragment key={i}>
                      {part.prefix}
                      <span
                        className="font-bold"
                        style={{
                          color: "var(--zy-accent)",
                          textShadow: "0 0 10px rgba(162,139,255,0.45)",
                        }}
                      >
                        {part.highlight}
                      </span>
                      {part.suffix}
                    </React.Fragment>
                  ))}
                </span>
              </motion.div>

              {/* Stepped headline with Asha Cursor Load Intro */}
              <HeroHeadline
                reducedMotion={reducedMotion}
                onIntroComplete={handleIntroComplete}
              />

              {/* Description */}
              <motion.p
                className="mt-4 sm:mt-5 text-base sm:text-lg leading-relaxed text-center md:text-left"
                style={{
                  color: "var(--zy-muted)",
                  maxWidth: "56ch",
                  fontFamily: "var(--font-figtree), var(--font-sans), sans-serif",
                }}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.55 }}
              >
                From your first line of Python to building intelligent machine learning
                systems, discover technology through interactive experiences, visual
                explanations, and real-world projects.
              </motion.p>

              {/* CTAs */}
              <motion.div
                className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3 sm:gap-4"
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.65 }}
              >
                <MagneticLink
                  href="/learn/module-1/episode-1"
                  reducedMotion={reducedMotion}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-base font-semibold text-white transition-all duration-150 active:scale-[0.98]"
                  style={{
                    background: "var(--zy-accent-fill)",
                    boxShadow: "0 2px 20px rgba(124,92,255,0.35)",
                  }}
                >
                  Start Learning <ArrowRight className="w-4 h-4" />
                </MagneticLink>
                <Link
                  href="/how-we-teach"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-base font-medium border border-[var(--zy-border)] transition-all duration-150 hover:bg-[var(--zy-surface-2)] active:scale-[0.98]"
                  style={{ color: "var(--zy-text)" }}
                >
                  <Compass className="w-4 h-4" style={{ color: "var(--zy-data)" }} />
                  Explore Our Approach
                </Link>
              </motion.div>

              {/* Trust chips */}
              <motion.div
                className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center md:justify-start gap-4 sm:gap-6 text-xs font-mono"
                style={{ color: "var(--zy-muted)" }}
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.75 }}
              >
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" style={{ color: "var(--zy-accent)" }} />
                  100% In-Browser Execution
                </span>
                <span className="hidden sm:inline" style={{ color: "var(--zy-border)" }}>•</span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--zy-data)" }} />
                  Interactive Memory Models
                </span>
                <span className="hidden sm:inline" style={{ color: "var(--zy-border)" }}>•</span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" style={{ color: "var(--zy-accent)" }} />
                  Zero Setup Required
                </span>
              </motion.div>
            </div>

            {/* Right Column: Live Regression Playground Card (~42-45% width, at least 420px, vertically centered) */}
            <div className="w-full lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[500px] lg:min-w-[420px]">
                <HeroRegressionPlayground onIntroCompleteTrigger={introCompleted} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Scroll hint */}
      <div
        className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 z-10"
        aria-hidden="true"
      >
        <span
          className="text-[10px] font-mono tracking-widest uppercase"
          style={{ color: "var(--zy-muted)" }}
        >
          scroll
        </span>
        <motion.div
          className="w-px h-6 rounded-full"
          style={{ background: "var(--zy-border)" }}
          animate={reducedMotion ? {} : { y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </section>
  );
}
