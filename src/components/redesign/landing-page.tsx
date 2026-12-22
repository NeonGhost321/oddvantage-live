/**
 * LandingPage — MotionSites-inspired landing.
 * Calm dark near-black stage, single accent (#8b5cf6), tokenized type/space/radius/motion.
 * Follows design-ui principles: no emoji, no loud gradients, concentric radii, shadcn-style primitives.
 */

import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

export function LandingPage() {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 300);
    return () => clearTimeout(t);
  }, []);

  const navLinks = [
    { label: "Templates", href: "/" },
    { label: "Landing Pages", href: "/" },
    { label: "Dashboards", href: "/" },
    { label: "Backgrounds", href: "/" },
  ];

  return (
    <div className="redesign-landing min-h-screen w-full bg-[var(--ms-color-bg)] text-[var(--ms-color-fg)] font-sans antialiased overflow-x-hidden">
      {/* Fixed nav */}
      <nav
        className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4"
        style={{
          backdropFilter: "blur(12px)",
          backgroundColor: "color-mix(in oklab, var(--ms-color-bg) 60%, transparent)",
          borderBottom: `1px solid var(--ms-color-border)`,
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-[var(--ms-radius-md)] border border-[var(--ms-color-border)] flex items-center justify-center"
            style={{ backgroundColor: "var(--ms-color-bg-elevated)" }}
          >
            <span className="text-[10px] font-medium text-[var(--ms-color-fg-muted)]">M</span>
          </div>
          <span className="text-lg font-medium tracking-[-0.02em] text-[var(--ms-color-fg)]">MotionSites</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-xs font-medium tracking-[-0.01em]">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className="text-[var(--ms-color-fg-muted)] hover:text-[var(--ms-color-fg)] transition-colors duration-150"
              onClick={(e) => e.preventDefault()}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button className="h-9 px-3.5 rounded-[var(--ms-radius-lg)] border border-[var(--ms-color-border)] bg-transparent text-[var(--ms-color-fg-muted)] text-xs font-medium hover:bg-[var(--ms-color-bg-elevated)] transition-colors duration-150">
            Log in
          </button>
          <button className="h-9 px-4 rounded-[var(--ms-radius-lg)] bg-[var(--ms-color-accent)] text-[var(--ms-color-accent-fg)] text-xs font-medium hover:opacity-90 transition-opacity duration-150">
            Get started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 md:pt-48 md:pb-32 md:px-12">
        <div className="max-w-[720px] mx-auto text-center">
          <span
            className="inline-block mb-6 px-3 py-1.5 rounded-full border border-[var(--ms-color-border)]/50 bg-[var(--ms-color-bg-elevated)] text-[var(--ms-color-fg-muted)] text-[var(--ms-text-xs)] font-medium tracking-[-0.01em] uppercase"
            style={{ letterSpacing: "-0.01em" }}
          >
            Redesigned landing
          </span>
          <h1
            className="text-[clamp(2.5rem,5vw,4rem)] font-medium tracking-[-0.03em] leading-[1.1] text-[var(--ms-color-fg)] mb-6"
            style={{
              opacity: revealed ? 1 : 0,
              transform: revealed ? "translateY(0)" : "translateY(12px)",
              transition: "all 500ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            Award-level websites, built to scroll.
          </h1>
          <p
            className="text-[clamp(1rem,2vw,1.25rem)] leading-[1.6] text-[var(--ms-color-fg-muted)] mb-10 max-w-[48ch] mx-auto"
            style={{
              opacity: revealed ? 1 : 0,
              transform: revealed ? "translateY(0)" : "translateY(12px)",
              transition: "all 500ms cubic-bezier(0.22, 1, 0.36, 1) 100ms",
              transitionDelay: "100ms",
            }}
          >
            Calm dark surfaces, deliberate typography, and restrained motion — tokenized from the ground up.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button className="flex-1 h-11 px-6 rounded-[var(--ms-radius-lg)] bg-[var(--ms-color-accent)] text-[var(--ms-color-accent-fg)] text-sm font-medium tracking-[-0.01em] hover:opacity-90 transition-opacity duration-150">
              Explore templates
            </button>
            <button className="flex-1 h-11 px-6 rounded-[var(--ms-radius-lg)] border border-[var(--ms-color-border)] bg-transparent text-[var(--ms-color-fg)] text-sm font-medium tracking-[-0.01em] hover:bg-[var(--ms-color-bg-elevated)] transition-colors duration-150">
              View documentation
            </button>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="py-24 px-6 md:py-32 md:px-12 border-y border-[var(--ms-color-border)]/30">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Smooth scroll stories",
                desc: "Film-scrubbed canvases synced to scroll position, with tokenized reveal beats.",
              },
              {
                title: "Concentric design system",
                desc: "Radii nest optically (outer = inner + padding), spacing on a 4/8-based scale.",
              },
              {
                title: "Dark-first color",
                desc: "Near-black stages with quiet gray steps and a single restrained accent.",
              },
            ].map((feature, i) => (
              <div
                key={feature.title}
                className="group p-6 rounded-[var(--ms-radius-lg)] border border-[var(--ms-color-border)]/40 bg-[var(--ms-color-bg-elevated)] hover:border-[var(--ms-color-border)]/60 transition-colors duration-200"
                style={{
                  opacity: revealed ? 1 : 0,
                  transform: revealed ? "translateY(0)" : "translateY(16px)",
                  transition: "all 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                  transitionDelay: `${i * 80}ms`,
                }}
              >
                <h3 className="text-lg font-medium tracking-[-0.02em] text-[var(--ms-color-fg)] mb-2">{feature.title}</h3>
                <p className="text-sm leading-[1.6] text-[var(--ms-color-fg-muted)]">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="py-24 px-6 md:py-32 md:px-12">
        <div className="max-w-[720px] mx-auto text-center">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-medium tracking-[-0.02em] text-[var(--ms-color-fg)] mb-4">
            Ready to redesign?
          </h2>
          <p className="text-[var(--ms-color-fg-muted)] text-sm mb-8 max-w-[40ch] mx-auto">
            The MotionSites redesign is live at <code className="text-[var(--ms-color-accent)]">/redesign</code>.
          </p>
          <button className="h-11 px-8 rounded-[var(--ms-radius-lg)] border border-[var(--ms-color-accent)] bg-transparent text-[var(--ms-color-accent)] text-sm font-medium tracking-[-0.01em] hover:bg-[var(--ms-color-accent)]/10 transition-colors duration-150">
            See the full design system
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-6 md:py-24 md:px-12 border-t border-[var(--ms-color-border)]/30">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="text-[var(--ms-color-fg-subtle)] text-xs tracking-[-0.01em]">
            MotionSites redesign • extracted from motionsites.ai/preview/smoothie-bowls
          </span>
          <div className="flex items-center gap-6 text-xs text-[var(--ms-color-fg-subtle)]">
            <span className="hidden sm:inline">Design tokens</span>
            <span className="hidden sm:inline">Component specs</span>
            <span className="hidden sm:inline">Accessibility AA</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
