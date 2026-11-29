"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { ZyrixLogo } from "@/components/ZyrixLogo";

interface NavbarProps {
  theme?: "dark" | "light";
  onToggleTheme?: () => void;
}

const NAV_LINKS = [
  { label: "How We Teach", href: "/how-we-teach" },
  { label: "Curriculum", href: "/curriculum" },
  { label: "Showcase", href: "/showcase" },
  { label: "Pricing", href: "/pricing" },
];

export function Navbar({ theme = "light", onToggleTheme }: NavbarProps = {}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? y / max : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileOpen) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <>
      {/* Floating pill */}
      <motion.header
        role="banner"
        className="fixed top-4 left-1/2 z-50 -translate-x-1/2"
        style={{
          width: "fit-content",
          maxWidth: "calc(100vw - 2rem)",
        }}
        animate={{ scale: scrolled ? 0.96 : 1 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <div
          className="relative flex items-center gap-2 md:gap-6 px-3 md:px-4 py-2 rounded-full border border-[var(--zy-border)] transition-all duration-300"
          style={{
            background: scrolled ? "var(--zy-navbar-bg)" : "transparent",
            backdropFilter: scrolled ? "blur(12px)" : "none",
            WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
            boxShadow: scrolled
              ? "0 4px 24px rgba(0,0,0,0.3), 0 0 0 1px rgba(162,139,255,0.08)"
              : "0 0 0 1px rgba(162,139,255,0.06)",
          }}
        >
          {/* Logo */}
          <Link href="/" aria-label="Zyrix Home" className="flex-shrink-0">
            <ZyrixLogo size="sm" showWordmark={false} />
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main Navigation">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zy-accent)] ${isActive
                    ? "bg-[var(--zy-active-subtle)] text-[var(--zy-accent)] font-semibold"
                    : "text-[var(--zy-muted)] hover:text-[var(--zy-text)]"
                    }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop right */}
          <div className="hidden md:flex items-center gap-2">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                className="p-2 rounded-full text-[var(--zy-muted)] hover:text-[var(--zy-text)] hover:bg-[var(--zy-surface-2)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zy-accent)] cursor-pointer"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            )}
            <Link
              href="/learn/module-1/episode-1"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-semibold text-white transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zy-accent)]"
              style={{ background: "var(--zy-accent-fill)" }}
            >
              Start learning
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile: CTA + hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/learn/module-1/episode-1"
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-semibold text-white"
              style={{ background: "var(--zy-accent-fill)" }}
            >
              Start
              <ArrowRight className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="p-2 rounded-full text-[var(--zy-text)] hover:bg-[var(--zy-surface-2)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zy-accent)] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

          {/* Scroll progress line */}
          <div
            className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full overflow-hidden pointer-events-none"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${scrollPct * 100}%`,
                background: "var(--zy-accent-fill)",
              }}
            />
          </div>
        </div>

        {/* Mobile menu sheet */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile-menu"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="mt-2 w-full rounded-2xl border border-[var(--zy-border)] p-4 backdrop-blur-md"
              style={{ background: "var(--zy-surface)" }}
            >
              <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                        ? "bg-[var(--zy-active-subtle)] text-[var(--zy-accent)] font-semibold"
                        : "text-[var(--zy-text)] hover:bg-[var(--zy-surface-2)]"
                        }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
              {onToggleTheme && (
                <div className="mt-3 pt-3 border-t border-[var(--zy-border)] flex items-center justify-between">
                  <span className="text-xs font-mono text-[var(--zy-muted)]">Theme</span>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs text-[var(--zy-muted)] border border-[var(--zy-border)] hover:bg-[var(--zy-surface-2)] cursor-pointer"
                  >
                    {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    {theme === "dark" ? "Light" : "Dark"}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
