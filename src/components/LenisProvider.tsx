"use client";

import React, { useEffect } from "react";
import { usePrefersReducedMotion } from "@/components/usePrefersReducedMotion";

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let lenis: { raf: (time: number) => void; destroy: () => void } | null = null;
    let rafId: number;

    import("lenis")
      .then((mod) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const Lenis = (mod as any).default ?? mod;
        lenis = new Lenis({ lerp: 0.08, duration: 1.2 });
        const raf = (time: number) => {
          lenis?.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);
      })
      .catch(() => {
        // Lenis failed to load — fall back to native scroll
      });

    return () => {
      cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, [reducedMotion]);

  return <>{children}</>;
}
