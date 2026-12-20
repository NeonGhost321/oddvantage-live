/**
 * LoadScreen — MotionSites-inspired load state.
 * Skeleton cards with subtle shimmer, centered over dark stage.
 * Tokenized colors, radius, motion.
 */

import { useEffect, useRef, useState } from "react";

export function LoadScreen({ onComplete }: { onComplete: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    startRef.current = Date.now();
    const raf = () => {
      const elapsed = Date.now() - startRef.current;
      if (elapsed >= 1400 && !revealed) {
        setRevealed(true);
        onComplete();
      } else {
        rafRef.current = requestAnimationFrame(raf);
      }
    };
    rafRef.current = requestAnimationFrame(raf);
    return () => cancelAnimationFrame(rafRef.current);
  }, [revealed, onComplete]);

  const shimmerPos = Math.min(Math.max((Date.now() - startRef.current) / 1400 * 2 - 1, -1), 2);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--ms-color-bg)]"
      style={{ transition: "opacity 400ms cubic-bezier(0.22, 1, 0.36, 1)", opacity: revealed ? 0 : 1 }}
    >
      <div className="w-full max-w-[460px] px-6 space-y-6">
        {/* Header skeleton row */}
        <div className="flex items-center justify-between gap-4">
          <div className="h-8 w-3/4 animate-pulse rounded-[var(--ms-radius-sm)] bg-[var(--ms-color-bg-elevated)]" />
          <div className="h-8 w-12 animate-pulse rounded-[var(--ms-radius-md)] bg-[var(--ms-color-bg-elevated)]" />
        </div>

        <div className="mt-16 space-y-8">
          {/* Hero skeleton */}
          <div className="space-y-4">
            <div className="h-12 w-1/3 animate-pulse rounded-[var(--ms-radius-md)] bg-[var(--ms-color-bg-elevated)]" />
            <div className="h-4 w-full animate-pulse rounded-[var(--ms-radius-xs)] bg-[var(--ms-color-bg-elevated)]" />
            <div className="h-4 w-3/4 animate-pulse rounded-[var(--ms-radius-xs)] bg-[var(--ms-color-bg-elevated)]" />
          </div>

          {/* Feature grid skeletons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-4">
                <div className="h-24 w-full animate-pulse rounded-[var(--ms-radius-lg)] bg-[var(--ms-color-bg-elevated)]" />
                <div className="h-10 w-3/4 animate-pulse rounded-[var(--ms-radius-md)] bg-[var(--ms-color-bg-elevated)]" />
                <div className="h-4 w-1/2 animate-pulse rounded-[var(--ms-radius-xs)] bg-[var(--ms-color-bg-elevated)]" />
              </div>
            ))}
          </div>

          {/* CTA skeleton */}
          <div className="h-12 w-1/3 animate-pulse rounded-[var(--ms-radius-xl)] bg-[var(--ms-color-bg-elevated)]" />
        </div>
      </div>

      {/* Bottom progress indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-48 h-1.5 rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--ms-color-accent)]/30 rounded-full"
          style={{
            transform: `translateX(${shimmerPos * -100}%)`,
            transition: "transform 1400ms linear",
          }}
        />
      </div>
    </div>
  );
}
