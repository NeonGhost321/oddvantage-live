/**
 * SplashScreen — MotionSites-inspired splash.
 * Dark near-black stage with animated mark reveal and soft progress pulse.
 * Uses tokenized colors, radius, and motion from DESIGN.md.
 */

import { useEffect, useRef, useState } from "react";

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    startRef.current = Date.now();
    const raf = () => {
      const elapsed = Date.now() - startRef.current;
      if (elapsed >= 1200 && !revealed) {
        setRevealed(true);
        onComplete();
      } else {
        rafRef.current = requestAnimationFrame(raf);
      }
    };
    rafRef.current = requestAnimationFrame(raf);
    return () => cancelAnimationFrame(rafRef.current);
  }, [revealed, onComplete]);

  const progress = Math.min(Math.max((Date.now() - startRef.current) / 1200, 0), 1);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--ms-color-bg)]"
      style={{ transition: "opacity 400ms cubic-bezier(0.22, 1, 0.36, 1)", opacity: revealed ? 0 : 1 }}
    >
      {/* Mark: concentric circles, single accent */}
      <div className="relative w-24 h-24 mb-8 opacity-90">
        <div
          className="absolute inset-0 rounded-full border-2 border-[var(--ms-color-border-strong)] animate-pulse"
          style={{ animationDuration: "2000ms", animationIterationCount: "infinite" }}
        />
        <div
          className="absolute inset-1 rounded-full border border-[var(--ms-color-accent)]/60"
          style={{
            transition: "stroke-dashoffset 1200ms cubic-bezier(0.22, 1, 0.36, 1)",
            strokeDashoffset: `${120 * (1 - progress)}`,
          }}
        />
        <div className="absolute inset-[35%] rounded-full bg-[var(--ms-color-bg)]" />
        <div
          className="absolute inset-[40%] rounded-full border-0 bg-[var(--ms-color-accent)] scale-50"
          style={{
            transition: "transform 1200ms cubic-bezier(0.22, 1, 0.36, 1)",
            transform: `scale(${0.5 + 0.5 * progress})`,
          }}
        />
      </div>

      {/* Wordmark */}
      <h1
        className="font-sans text-4xl font-medium tracking-[-0.03em] text-[var(--ms-color-fg)]"
        style={{
          letterSpacing: "-0.03em",
          opacity: revealed ? 0 : 1,
          transition: "opacity 300ms ease-out",
        }}
      >
        MOTIONSITES
      </h1>

      {/* Subtitle */}
      <p
        className="mt-3 font-sans text-sm tracking-[-0.02em] text-[var(--ms-color-fg-muted)]"
        style={{
          opacity: revealed ? 0 : 1,
          transition: "opacity 300ms ease-out 100ms",
        }}
      >
        Redesigned landing • smooth scroll story
      </p>
    </div>
  );
}
