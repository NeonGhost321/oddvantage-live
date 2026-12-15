import { useEffect, useRef, useState } from "react";
import { markSplashShown, splashRecentlyShown } from "@/lib/splash-gate";
import { SplashScreen, SPLASH_DURATION_MS, SPLASH_REDUCED_MS } from "@/components/splash-screen";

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
    const total = reduced ? SPLASH_REDUCED_MS : SPLASH_DURATION_MS;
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
      <SplashScreen />
    </button>
  );
}
