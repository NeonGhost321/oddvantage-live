import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { isAppMode } from "@/lib/app-mode";
import { markSplashShown } from "@/lib/splash-gate";
import { SplashScreen, SPLASH_DURATION_MS, SPLASH_REDUCED_MS } from "@/components/splash-screen";

export const Route = createFileRoute("/")({
  component: Splash,
});

function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const next = isAppMode() ? "/home" : "/landing";
    const seen = sessionStorage.getItem("odd-splash");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delay = seen
      ? 500
      : reduced
        ? SPLASH_REDUCED_MS
        : SPLASH_DURATION_MS;
    const id = window.setTimeout(() => {
      sessionStorage.setItem("odd-splash", "1");
      markSplashShown();
      void navigate({ to: next });
    }, delay);
    return () => window.clearTimeout(id);
  }, [navigate]);

  return (
    <button
      type="button"
      className="splash-cine fixed inset-0 z-[90] flex min-h-screen w-full items-center justify-center overflow-hidden"
      aria-label="ODD Vantage is opening. Skip"
      onClick={() => {
        sessionStorage.setItem("odd-splash", "1");
        markSplashShown();
        void navigate({ to: isAppMode() ? "/home" : "/landing" });
      }}
    >
      <SplashScreen />
    </button>
  );
}
