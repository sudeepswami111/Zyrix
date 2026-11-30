"use client";

import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

/* ── Types ─────────────────────────────────────────────────────────────── */

export interface DataPoint {
  id: number;
  x: number; // 0 to 10
  y: number; // 0 to 10
  createdAt: number;
}

export interface OLSFit {
  slope: number;
  intercept: number;
  r2: number;
  ssTot: number;
}

/* ── Deterministic pre-fitted points for reduced motion / static fallback ── */

const STATIC_POINTS: OLSFit & { points: { x: number; y: number }[] } = (() => {
  const pts = [
    { x: 1.1, y: 1.7 },
    { x: 1.5, y: 2.4 },
    { x: 2.0, y: 2.2 },
    { x: 2.4, y: 3.1 },
    { x: 2.9, y: 3.5 },
    { x: 3.3, y: 3.2 },
    { x: 3.8, y: 4.4 },
    { x: 4.2, y: 4.1 },
    { x: 4.7, y: 5.3 },
    { x: 5.1, y: 5.0 },
    { x: 5.6, y: 5.9 },
    { x: 6.0, y: 6.2 },
    { x: 6.5, y: 6.8 },
    { x: 7.0, y: 6.4 },
    { x: 7.4, y: 7.6 },
    { x: 7.9, y: 7.9 },
    { x: 8.3, y: 8.5 },
    { x: 8.8, y: 8.2 },
    { x: 9.2, y: 9.1 },
    { x: 9.6, y: 9.4 },
  ];
  const fit = computeOLS(pts)!;
  return { ...fit, points: pts };
})();

/* ── Ordinary Least Squares (OLS) Math ─────────────────────────────────── */

export function computeOLS(pts: { x: number; y: number }[]): OLSFit | null {
  const n = pts.length;
  if (n < 3) return null;

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;

  for (let i = 0; i < n; i++) {
    const p = pts[i];
    sumX += p.x;
    sumY += p.y;
    sumXY += p.x * p.y;
    sumX2 += p.x * p.x;
  }

  const denom = n * sumX2 - sumX * sumX;
  if (Math.abs(denom) < 1e-12) return null;

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const meanY = sumY / n;

  let ssTot = 0;
  let ssRes = 0;

  for (let i = 0; i < n; i++) {
    const p = pts[i];
    ssTot += (p.y - meanY) ** 2;
    const fitY = slope * p.x + intercept;
    ssRes += (p.y - fitY) ** 2;
  }

  const r2 = Math.abs(ssTot) < 1e-12 ? 1 : Math.max(0, Math.min(1, 1 - ssRes / ssTot));

  return { slope, intercept, r2, ssTot };
}

/* ── Props ─────────────────────────────────────────────────────────────── */

interface HeroRegressionPlaygroundProps {
  onIntroCompleteTrigger?: boolean;
}

export function HeroRegressionPlayground({
  onIntroCompleteTrigger = false,
}: HeroRegressionPlaygroundProps) {
  const reducedMotion = usePrefersReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [points, setPoints] = useState<DataPoint[]>(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return STATIC_POINTS.points.map((p, i) => ({
        ...p,
        id: i + 1,
        createdAt: 0,
      }));
    }
    return [];
  });

  const [isLive, setIsLive] = useState(false);
  const [autoplayActive, setAutoplayActive] = useState(false);
  const [canvasFailed, setCanvasFailed] = useState(false);

  // Accessible announcements throttled to at most once per second
  const [ariaReadout, setAriaReadout] = useState("Scatter plot empty. Move cursor over plot to add data.");

  // Target vs Displayed fit for smooth lerping
  const targetFitRef = useRef<OLSFit | null>(null);
  const displayedFitRef = useRef<{ slope: number; intercept: number } | null>(null);
  const pointsRef = useRef(points);

  // Autoplay recursion ref
  const startAutoplayRef = useRef<() => void>(() => {});

  // Autoplay and interaction state refs
  const nextPointIdRef = useRef(100);
  const lastAddPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastAddTimeRef = useRef<number>(0);
  const isInteractingRef = useRef<boolean>(false);
  const liveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Ghost dot position for autoplay
  const ghostDotRef = useRef<{ x: number; y: number; opacity: number } | null>(null);
  const autoplayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const autoplayTrendRef = useRef<number>(0); // 0 = rising, 1 = falling

  // Offscreen & tab visibility flags
  const isVisibleRef = useRef<boolean>(true);
  const isTabVisibleRef = useRef<boolean>(true);
  const needsRenderRef = useRef<boolean>(true);
  const animFrameIdRef = useRef<number | null>(null);

  // Cached theme colors
  const themeColorsRef = useRef({
    point: "#3FE0BE",
    glow: "rgba(63, 224, 190, 0.4)",
    line: "#A28BFF",
    grid: "rgba(45, 38, 69, 0.4)",
    text: "#A39DBB",
  });

  // Calculate target OLS fit whenever points change
  const currentFit = useMemo(() => computeOLS(points), [points]);

  useEffect(() => {
    pointsRef.current = points;
    targetFitRef.current = currentFit;
    needsRenderRef.current = true;
  }, [currentFit, points]);

  // Periodic aria-label update (throttled to at most once per second)
  useEffect(() => {
    const timer = setInterval(() => {
      const fit = targetFitRef.current;
      const count = pointsRef.current.length;
      if (fit) {
        setAriaReadout(
          `Scatter plot with ${count} points. Best-fit line slope ${fit.slope.toFixed(2)}, R squared ${fit.r2.toFixed(2)}.`
        );
      } else if (count > 0) {
        setAriaReadout(`Scatter plot with ${count} points.`);
      } else {
        setAriaReadout("Scatter plot empty. Move cursor over plot to add data.");
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Read theme colors from CSS variables
  const updateThemeColors = useCallback(() => {
    if (!containerRef.current) return;
    const style = getComputedStyle(containerRef.current);
    const dataColor = style.getPropertyValue("--zy-data").trim() || "#3FE0BE";
    const accentColor = style.getPropertyValue("--zy-accent").trim() || "#A28BFF";
    const borderColor = style.getPropertyValue("--zy-border").trim() || "#2D2645";
    const mutedColor = style.getPropertyValue("--zy-muted").trim() || "#A39DBB";

    themeColorsRef.current = {
      point: dataColor,
      glow: dataColor.startsWith("#") ? `${dataColor}66` : "rgba(63, 224, 190, 0.4)",
      line: accentColor,
      grid: borderColor.startsWith("#") ? `${borderColor}66` : "rgba(45, 38, 69, 0.4)",
      text: mutedColor,
    };
    needsRenderRef.current = true;
  }, []);

  // Listen to theme mutations on <html> or documentElement
  useEffect(() => {
    updateThemeColors();
    const mo = new MutationObserver(updateThemeColors);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => mo.disconnect();
  }, [updateThemeColors]);

  // Mark live state with debounced reset
  const triggerLive = useCallback(() => {
    setIsLive(true);
    if (liveTimeoutRef.current) clearTimeout(liveTimeoutRef.current);
    liveTimeoutRef.current = setTimeout(() => {
      setIsLive(false);
    }, 450);
  }, []);

  // Point addition with 60-point cap
  const addPoint = useCallback(
    (x: number, y: number) => {
      const clampedX = Math.max(0, Math.min(10, x));
      const clampedY = Math.max(0, Math.min(10, y));

      setPoints((prev) => {
        const next = [
          ...prev,
          {
            id: nextPointIdRef.current++,
            x: clampedX,
            y: clampedY,
            createdAt: performance.now(),
          },
        ];
        if (next.length > 60) next.shift(); // remove oldest first
        return next;
      });

      triggerLive();
      needsRenderRef.current = true;
    },
    [triggerLive]
  );

  // Clear all points
  const handleClear = useCallback(() => {
    setPoints([]);
    targetFitRef.current = null;
    displayedFitRef.current = null;
    ghostDotRef.current = null;
    needsRenderRef.current = true;
    setAriaReadout("Scatter plot cleared. 0 points.");
  }, []);

  // Keyboard accessibility: add random data point
  const handleAddRandomPoint = useCallback(() => {
    const rx = 1.0 + Math.random() * 8.0;
    const baseSlope = targetFitRef.current ? targetFitRef.current.slope : 0.8;
    const baseIntercept = targetFitRef.current ? targetFitRef.current.intercept : 1.5;
    const ry = Math.max(0.5, Math.min(9.5, baseSlope * rx + baseIntercept + (Math.random() - 0.5) * 2));
    addPoint(rx, ry);
  }, [addPoint]);

  // Autoplay step sequence
  const startAutoplayCycle = useCallback(() => {
    if (reducedMotion) return;
    setAutoplayActive(true);

    const trend = autoplayTrendRef.current;
    autoplayTrendRef.current = 1 - trend; // alternate next time

    let step = 0;
    const TOTAL_POINTS = 24;
    const INTERVAL = 208; // ~5 seconds total for 24 points

    const intervalId = setInterval(() => {
      if (!isTabVisibleRef.current || !isVisibleRef.current) return;

      const t = step / (TOTAL_POINTS - 1);
      const dataX = 1.0 + t * 8.0;
      let dataY = trend === 0
        ? 1.5 + t * 7.0 + (Math.random() - 0.5) * 1.5
        : 8.5 - t * 7.0 + (Math.random() - 0.5) * 1.5;
      dataY = Math.max(0.5, Math.min(9.5, dataY));

      ghostDotRef.current = { x: dataX, y: dataY, opacity: 1 };
      addPoint(dataX, dataY);

      step++;
      if (step >= TOTAL_POINTS) {
        clearInterval(intervalId);
        ghostDotRef.current = null;
        needsRenderRef.current = true;

        // Hold for 3 seconds, then clear and repeat
        autoplayTimerRef.current = setTimeout(() => {
          handleClear();
          autoplayTimerRef.current = setTimeout(() => {
            startAutoplayRef.current();
          }, 400);
        }, 3000);
      }
    }, INTERVAL);

    return () => clearInterval(intervalId);
  }, [addPoint, handleClear, reducedMotion]);

  useEffect(() => {
    startAutoplayRef.current = startAutoplayCycle;
  }, [startAutoplayCycle]);

  // Stop autoplay immediately on user interaction
  const stopAutoplay = useCallback(() => {
    setAutoplayActive(false);
    ghostDotRef.current = null;
    if (autoplayTimerRef.current) {
      clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
  }, []);

  // Idle timer: 6 seconds idle -> auto-trigger demo
  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (reducedMotion) return;

    idleTimerRef.current = setTimeout(() => {
      if (!isInteractingRef.current) {
        startAutoplayCycle();
      }
    }, 6000);
  }, [reducedMotion, startAutoplayCycle]);

  // Autoplay toggle button handler
  const handleToggleAutoplay = useCallback(() => {
    if (autoplayActive) {
      stopAutoplay();
    } else {
      handleClear();
      startAutoplayCycle();
    }
  }, [autoplayActive, handleClear, startAutoplayCycle, stopAutoplay]);

  // Trigger autoplay once headline intro finishes
  useEffect(() => {
    if (onIntroCompleteTrigger && !reducedMotion) {
      const timer = setTimeout(() => {
        startAutoplayCycle();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [onIntroCompleteTrigger, reducedMotion, startAutoplayCycle]);

  // Touch devices: initial demo after load
  useEffect(() => {
    if (typeof window !== "undefined" && "ontouchstart" in window && !reducedMotion) {
      const timer = setTimeout(() => {
        startAutoplayCycle();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [reducedMotion, startAutoplayCycle]);

  // Pointer event handlers on canvas
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      stopAutoplay();
      isInteractingRef.current = true;
      resetIdleTimer();

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      // Noise +/- 6px
      const noisePx = (Math.random() - 0.5) * 12;
      const noisePy = (Math.random() - 0.5) * 12;

      const padL = 44;
      const padR = 16;
      const padT = 20;
      const padB = 34;
      const plotW = rect.width - padL - padR;
      const plotH = rect.height - padT - padB;

      if (plotW <= 0 || plotH <= 0) return;

      const dx = ((px + noisePx - padL) / plotW) * 10;
      const dy = (1 - (py + noisePy - padT) / plotH) * 10;

      lastAddPosRef.current = { x: px, y: py };
      lastAddTimeRef.current = performance.now();
      addPoint(dx, dy);
    },
    [addPoint, resetIdleTimer, stopAutoplay]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      stopAutoplay();
      resetIdleTimer();

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      const now = performance.now();
      const lastPos = lastAddPosRef.current;
      const lastTime = lastAddTimeRef.current;

      const padL = 44;
      const padR = 16;
      const padT = 20;
      const padB = 34;
      const plotW = rect.width - padL - padR;
      const plotH = rect.height - padT - padB;

      if (plotW <= 0 || plotH <= 0) return;

      if (
        !lastPos ||
        (now - lastTime >= 70 && Math.hypot(px - lastPos.x, py - lastPos.y) >= 18)
      ) {
        const noisePx = (Math.random() - 0.5) * 12;
        const noisePy = (Math.random() - 0.5) * 12;

        const dx = ((px + noisePx - padL) / plotW) * 10;
        const dy = (1 - (py + noisePy - padT) / plotH) * 10;

        lastAddPosRef.current = { x: px, y: py };
        lastAddTimeRef.current = now;
        addPoint(dx, dy);
      }
    },
    [addPoint, resetIdleTimer, stopAutoplay]
  );

  const handlePointerLeave = useCallback(() => {
    isInteractingRef.current = false;
    lastAddPosRef.current = null;
    resetIdleTimer();
  }, [resetIdleTimer]);

  // Main Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context not supported");
    } catch {
      setCanvasFailed(true);
      return;
    }

    let isRunning = true;

    const render = () => {
      if (!isRunning) return;

      if (!isVisibleRef.current || !isTabVisibleRef.current) {
        animFrameIdRef.current = requestAnimationFrame(render);
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        needsRenderRef.current = true;
      }

      const padL = 44 * dpr;
      const padR = 16 * dpr;
      const padT = 20 * dpr;
      const padB = 34 * dpr;
      const plotW = canvas.width - padL - padR;
      const plotH = canvas.height - padT - padB;

      const toPxX = (x: number) => padL + (x / 10) * plotW;
      const toPxY = (y: number) => padT + (1 - y / 10) * plotH;

      const targetFit = targetFitRef.current;
      const targetSlope = targetFit ? targetFit.slope : 0;
      const targetIntercept = targetFit ? targetFit.intercept : 0;

      // Easing / lerp toward target
      let settling = false;
      if (reducedMotion) {
        displayedFitRef.current = targetFit
          ? { slope: targetSlope, intercept: targetIntercept }
          : null;
      } else {
        if (targetFit) {
          if (!displayedFitRef.current) {
            displayedFitRef.current = { slope: targetSlope, intercept: targetIntercept };
          } else {
            const cur = displayedFitRef.current;
            const diffS = targetSlope - cur.slope;
            const diffI = targetIntercept - cur.intercept;
            if (Math.abs(diffS) > 0.001 || Math.abs(diffI) > 0.001) {
              cur.slope += diffS * 0.15;
              cur.intercept += diffI * 0.15;
              settling = true;
            } else {
              cur.slope = targetSlope;
              cur.intercept = targetIntercept;
            }
          }
        } else {
          displayedFitRef.current = null;
        }
      }

      // Check for pop-in scaling of points
      const now = performance.now();
      let hasPoppingPoints = false;
      for (const p of points) {
        if (now - p.createdAt < 200) {
          hasPoppingPoints = true;
          break;
        }
      }

      if (needsRenderRef.current || settling || hasPoppingPoints || ghostDotRef.current) {
        needsRenderRef.current = false;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const colors = themeColorsRef.current;

        // 1. Grid lines (faint 40% border)
        ctx.strokeStyle = colors.grid;
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();

        // X grid lines & ticks
        for (let gx = 0; gx <= 10; gx += 2) {
          const gxPx = toPxX(gx);
          ctx.moveTo(gxPx, padT);
          ctx.lineTo(gxPx, padT + plotH);
        }

        // Y grid lines & ticks
        for (let gy = 0; gy <= 10; gy += 2) {
          const gyPx = toPxY(gy);
          ctx.moveTo(padL, gyPx);
          ctx.lineTo(padL + plotW, gyPx);
        }
        ctx.stroke();

        // 2. Axes & Tick Labels
        ctx.fillStyle = colors.text;
        ctx.font = `${Math.round(10 * dpr)}px var(--font-mono), monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        for (let gx = 0; gx <= 10; gx += 2) {
          ctx.fillText(String(gx), toPxX(gx), padT + plotH + 4 * dpr);
        }

        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (let gy = 0; gy <= 10; gy += 2) {
          ctx.fillText(String(gy), padL - 6 * dpr, toPxY(gy));
        }

        // 3. Axis Titles
        // X axis: "hours practiced"
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText("hours practiced", padL + plotW / 2, canvas.height - 2 * dpr);

        // Y axis: "understanding"
        ctx.save();
        ctx.translate(12 * dpr, padT + plotH / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText("understanding", 0, 0);
        ctx.restore();

        const displayed = displayedFitRef.current;

        // 4. Residual vertical dashed lines (25% opacity)
        if (displayed && points.length >= 3) {
          ctx.save();
          ctx.strokeStyle = colors.line;
          ctx.globalAlpha = 0.25;
          ctx.lineWidth = 1 * dpr;
          ctx.setLineDash([3 * dpr, 3 * dpr]);
          ctx.beginPath();

          for (const p of points) {
            const fitY = displayed.slope * p.x + displayed.intercept;
            const px = toPxX(p.x);
            const pyPoint = toPxY(p.y);
            const pyFit = toPxY(fitY);

            ctx.moveTo(px, pyPoint);
            ctx.lineTo(px, pyFit);
          }
          ctx.stroke();
          ctx.restore();
        }

        // 5. Best-Fit Line (accent violet, 2.5px)
        if (displayed && points.length >= 3) {
          const x0 = 0;
          const y0 = displayed.intercept;
          const x1 = 10;
          const y1 = displayed.slope * 10 + displayed.intercept;

          ctx.save();
          // Clip to plot rect
          ctx.beginPath();
          ctx.rect(padL, padT, plotW, plotH);
          ctx.clip();

          ctx.strokeStyle = colors.line;
          ctx.lineWidth = 2.5 * dpr;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(toPxX(x0), toPxY(y0));
          ctx.lineTo(toPxX(x1), toPxY(y1));
          ctx.stroke();
          ctx.restore();
        }

        // 6. Data Points (radius 5 with soft glow)
        for (const p of points) {
          const px = toPxX(p.x);
          const py = toPxY(p.y);

          const age = now - p.createdAt;
          const scale = reducedMotion ? 1 : Math.min(1, Math.max(0, age / 200));
          const r = 5 * dpr * scale;

          ctx.save();
          if (!reducedMotion) {
            ctx.shadowColor = colors.glow;
            ctx.shadowBlur = 8 * dpr * scale;
          }
          ctx.fillStyle = colors.point;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 7. Ghost Dot (Autoplay demo indicator)
        if (ghostDotRef.current && !reducedMotion) {
          const g = ghostDotRef.current;
          const gx = toPxX(g.x);
          const gy = toPxY(g.y);

          ctx.save();
          ctx.shadowColor = colors.glow;
          ctx.shadowBlur = 12 * dpr;
          ctx.fillStyle = colors.point;
          ctx.beginPath();
          ctx.arc(gx, gy, 7 * dpr, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = colors.line;
          ctx.lineWidth = 1.5 * dpr;
          ctx.beginPath();
          ctx.arc(gx, gy, 11 * dpr, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [points, reducedMotion]);

  // ResizeObserver for canvas sizing
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => {
      needsRenderRef.current = true;
    });
    ro.observe(container);

    return () => ro.disconnect();
  }, []);

  // IntersectionObserver to pause rendering when offscreen
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const io = new IntersectionObserver(([entry]) => {
      isVisibleRef.current = entry.isIntersecting;
      if (entry.isIntersecting) {
        needsRenderRef.current = true;
      }
    });
    io.observe(container);

    return () => io.disconnect();
  }, []);

  // Tab visibility changes to pause rendering
  useEffect(() => {
    const handleVisChange = () => {
      isTabVisibleRef.current = !document.hidden;
      if (!document.hidden) {
        needsRenderRef.current = true;
      }
    };
    document.addEventListener("visibilitychange", handleVisChange);
    return () => document.removeEventListener("visibilitychange", handleVisChange);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full rounded-[20px] border border-[var(--zy-border)] flex flex-col overflow-hidden backdrop-blur-xl"
      style={{
        background: "var(--zy-surface)",
        backgroundColor: "color-mix(in srgb, var(--zy-surface) 72%, transparent)",
        boxShadow:
          "0 20px 48px -10px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(162, 139, 255, 0.08)",
        aspectRatio: "4 / 3",
        minWidth: "320px",
        touchAction: "pan-y",
        zIndex: 20,
      }}
    >
      {/* ── Title Bar ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--zy-border)] select-none">
        {/* Three dots */}
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400/40 inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/40 inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-400/40 inline-block" />
        </div>

        {/* Center title */}
        <span
          className="text-xs font-mono tracking-wider"
          style={{ color: "var(--zy-muted)" }}
        >
          zyrix · live fit
        </span>

        {/* Right status dot */}
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full inline-block transition-colors duration-200"
            style={{
              background: isLive ? "var(--zy-data)" : "var(--zy-border)",
              boxShadow: isLive ? "0 0 8px var(--zy-data)" : "none",
            }}
            aria-hidden="true"
          />
          <span
            className="text-[11px] font-mono"
            style={{
              // Never use mint as small text on light theme
              color: isLive ? "var(--zy-text)" : "var(--zy-muted)",
              fontWeight: isLive ? 600 : 400,
            }}
          >
            {isLive ? "live" : "idle"}
          </span>
        </div>
      </div>

      {/* ── Interactive Canvas / SVG Fallback ─────────────────────────── */}
      <div className="relative flex-1 w-full min-h-[220px]">
        {canvasFailed ? (
          /* SVG Fallback */
          <svg
            viewBox="0 0 400 300"
            className="w-full h-full p-4"
            role="img"
            aria-label="Static scatter plot with best-fit line"
          >
            {/* Grid */}
            <line x1="44" y1="20" x2="44" y2="266" stroke="var(--zy-border)" strokeWidth="1" strokeOpacity="0.4" />
            <line x1="44" y1="266" x2="384" y2="266" stroke="var(--zy-border)" strokeWidth="1" strokeOpacity="0.4" />
            {/* Fitted line */}
            <line
              x1="44"
              y1={266 - (STATIC_POINTS.intercept / 10) * 246}
              x2="384"
              y2={266 - ((STATIC_POINTS.slope * 10 + STATIC_POINTS.intercept) / 10) * 246}
              stroke="var(--zy-accent)"
              strokeWidth="2.5"
            />
            {/* Static points */}
            {STATIC_POINTS.points.map((p, i) => (
              <circle
                key={i}
                cx={44 + (p.x / 10) * 340}
                cy={20 + (1 - p.y / 10) * 246}
                r="5"
                fill="var(--zy-data)"
              />
            ))}
          </svg>
        ) : (
          <canvas
            ref={canvasRef}
            className="w-full h-full cursor-crosshair block"
            style={{ touchAction: "pan-y" }}
            role="img"
            aria-label={ariaReadout}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          />
        )}
      </div>

      {/* ── Readout Row & Controls ────────────────────────────────────── */}
      <div className="p-3 sm:px-4 border-t border-[var(--zy-border)] flex flex-col gap-2 bg-[var(--zy-surface-2)]/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Readout Chips */}
          <div
            className="flex items-center gap-2 text-xs font-mono tabular-nums"
            style={{ color: "var(--zy-text)" }}
          >
            <span className="px-2 py-0.5 rounded border border-[var(--zy-border)] bg-[var(--zy-surface)]">
              <span style={{ color: "var(--zy-muted)" }}>slope: </span>
              {currentFit ? currentFit.slope.toFixed(2) : "–"}
            </span>

            <span className="px-2 py-0.5 rounded border border-[var(--zy-border)] bg-[var(--zy-surface)]">
              <span style={{ color: "var(--zy-muted)" }}>R²: </span>
              {currentFit && currentFit.ssTot > 1e-12
                ? currentFit.r2.toFixed(2)
                : currentFit
                ? "1.00"
                : "–"}
            </span>

            <span className="px-2 py-0.5 rounded border border-[var(--zy-border)] bg-[var(--zy-surface)]">
              <span style={{ color: "var(--zy-muted)" }}>pts: </span>
              {points.length}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddRandomPoint}
              className="sr-only focus:not-sr-only focus:relative px-2 py-1 text-xs font-mono rounded border border-[var(--zy-border)] bg-[var(--zy-surface)] text-[var(--zy-text)]"
            >
              Add random point
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="px-2.5 py-1 text-xs font-mono rounded border border-[var(--zy-border)] bg-[var(--zy-surface)] text-[var(--zy-muted)] hover:text-[var(--zy-text)] transition-colors active:scale-95"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={handleToggleAutoplay}
              aria-pressed={autoplayActive}
              className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors active:scale-95 ${
                autoplayActive
                  ? "border-[var(--zy-accent)] text-[var(--zy-accent)] bg-[var(--zy-active-subtle)]"
                  : "border-[var(--zy-border)] bg-[var(--zy-surface)] text-[var(--zy-muted)] hover:text-[var(--zy-text)]"
              }`}
            >
              Autoplay
            </button>
          </div>
        </div>

        {/* User Hint Line */}
        <p className="text-[11px] font-mono text-center sm:text-left" style={{ color: "var(--zy-muted)" }}>
          Move your cursor over the plot to add data.
        </p>
      </div>

      {/* Screen Reader Live Region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {ariaReadout}
      </div>
    </div>
  );
}
