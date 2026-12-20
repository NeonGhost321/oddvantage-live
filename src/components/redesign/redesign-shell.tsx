/**
 * RedesignShell — orchestrates the splash → load → landing sequence.
 *
 * MotionSites-inspired redesign built from extracted design tokens (DESIGN.md).
 * Separate route at /redesign for independent inspection before any merge.
 */

import { useEffect, useState, useCallback } from "react";
import { SplashScreen } from "./splash-screen";
import { LoadScreen } from "./load-screen";
import { LandingPage } from "./landing-page";

type Stage = "splash" | "load" | "landing";

export function RedesignShell() {
  const [splashDone, setSplashDone] = useState(false);
  const [loadDone, setLoadDone] = useState(false);

  useEffect(() => {
    // Splash → Load transition
    const splashTimer = setTimeout(() => setSplashDone(true), 1200);

    // Load → Landing transition (after splash finishes)
    const loadTimer = setTimeout(() => {
      if (splashDone) setLoadDone(true);
    }, 2600);

    return () => {
      clearTimeout(splashTimer);
      clearTimeout(loadTimer);
    };
  }, [splashDone]);

  const currentStage = useCallback((): Stage => {
    if (!splashDone) return "splash";
    if (!loadDone) return "load";
    return "landing";
  }, [splashDone, loadDone]);

  return (
    <div className="redesign-root min-h-screen w-full overflow-hidden bg-[var(--ms-color-bg)] text-[var(--ms-color-fg)]">
      {currentStage() === "splash" && <SplashScreen onComplete={() => setSplashDone(true)} />}
      {currentStage() === "load" && <LoadScreen onComplete={() => setLoadDone(true)} />}
      {currentStage() === "landing" && <LandingPage />}
    </div>
  );
}
