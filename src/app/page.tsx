import React from "react";
import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { KeywordTransitionSection } from "@/components/home/KeywordTransitionSection";
import { ZeroYawnStrip } from "@/components/home/ZeroYawnStrip";
import { StickyPanels } from "@/components/home/StickyPanels";
import { GiantWordmarkSection } from "@/components/home/GiantWordmarkSection";
import { FinalCTAPanel } from "@/components/home/FinalCTAPanel";
import { PreFooterWordmark } from "@/components/home/PreFooterWordmark";
import { HashRedirect } from "@/components/HashRedirect";
import { IntroOverlay } from "@/components/home/IntroOverlay";

export const metadata: Metadata = {
  title: "Zyrix — Understand Technology. Don't Just Memorize It.",
  description:
    "An editorial interactive technology learning platform. From your first line of Python to building intelligent machine learning systems through visual memory models, simulations, and real-world projects.",
};

export default function Home() {
  return (
    <>
      <HashRedirect />
      <IntroOverlay />
      <Hero />
      <KeywordTransitionSection />
      <ZeroYawnStrip />
      <StickyPanels />
      <GiantWordmarkSection />
      <FinalCTAPanel />
      <PreFooterWordmark />
    </>
  );
}
