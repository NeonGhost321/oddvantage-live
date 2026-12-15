import { useEffect, useRef, useState } from "react";
import { BrandLockup } from "@/components/logo";
import { markSplashShown, splashRecentlyShown } from "@/lib/splash-gate";

/** Full splash replayed on cold load / refresh / revisit of Landing and Home. */
export function SplashGate() {
  const [shouldShow] = useState(() => !splashRecentlyShown());
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!shouldShow) return;
    markSplashShown();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? 800 : 3000;
    timers.current.push(window.setTimeout(() => setLeaving(true), total - 450));
    timers.current.push(window.setTimeout(() => setGone(true), total));
    const stash = timers.current;
    return () => stash.forEach((id) => window.clearTimeout(id));
  }, [shouldShow]);

  if (!shouldShow || gone) return null;

  const skip = () => {
    if (leaving) return;
    setLeaving(true);
    timers.current.push(window.setTimeout(() => setGone(true), 450));
  };

  return (
    <button
      type="button"
      className={`splash-cine splash-gate fixed inset-0 z-[90] flex min-h-screen w-full items-center justify-center overflow-hidden ${leaving ? "is-leaving" : ""}`}
      aria-label="ODD Vantage is opening. Skip"
      onClick={skip}
    >
      <svg className="cine-pitch" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="12" y="12" width="376" height="236" rx="2" />
          <path d="M200 12v236" />
          <circle cx="200" cy="130" r="46" />
          <circle cx="200" cy="130" r="2.5" fill="currentColor" stroke="none" />
          <rect x="12" y="70" width="44" height="120" />
          <rect x="344" y="70" width="44" height="120" />
          <path d="M56 98a58 58 0 0 1 0 64M344 98a58 58 0 0 0 0 64" />
          {/* Corner pitch markers matching the uploaded logo outlines */}
          <path d="M12,12 L24,12 L12,24 Z" />
          <path d="M388,12 L376,12 L388,24 Z" />
          <path d="M12,248 L24,248 L12,236 Z" />
          <path d="M388,248 L376,248 L388,236 Z" />
        </g>
      </svg>
      <span className="cine-glow" aria-hidden />
      <span className="cine-line" aria-hidden />
      <span className="cine-streak s1" aria-hidden />
      <span className="cine-streak s2" aria-hidden />
      <span className="cine-streak s3" aria-hidden />
      <span className="cine-ring" aria-hidden />
      <span className="cine-mark">
        <BrandLockup className="w-[7.7rem] sm:w-[9.9rem]" />
      </span>
      <span className="cine-kicker">Sports intelligence</span>
      <span className="cine-sub">Model · Market · Match</span>
      <span className="cine-track" aria-hidden>
        <span className="cine-fill" />
      </span>
    </button>
  );
}
