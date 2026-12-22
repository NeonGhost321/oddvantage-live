import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { BrandLockup } from "@/components/logo";
import { isAppMode } from "@/lib/app-mode";
import { markSplashShown } from "@/lib/splash-gate";

export const Route = createFileRoute("/")({
  component: Splash,
});

function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const next = isAppMode() ? "/home" : "/landing";
    const seen = sessionStorage.getItem("odd-splash");
    const delay = seen ? 500 : 3400;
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
      <svg className="cine-pitch" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="12" y="12" width="376" height="236" rx="2" />
          <path d="M200 12v236" />
          <circle cx="200" cy="130" r="46" />
          <circle cx="200" cy="130" r="2.5" fill="currentColor" stroke="none" />
          <rect x="12" y="70" width="44" height="120" />
          <rect x="344" y="70" width="44" height="120" />
          <path d="M56 98a58 58 0 0 1 0 64M344 98a58 58 0 0 0 0 64" />
        </g>
      </svg>
      <span className="cine-glow" aria-hidden />
      <span className="cine-line" aria-hidden />
      <span className="cine-streak s1" aria-hidden />
      <span className="cine-streak s2" aria-hidden />
      <span className="cine-streak s3" aria-hidden />
      <span className="cine-ring" aria-hidden />
      <span className="cine-mark">
        <BrandLockup className="w-[clamp(6.5rem,34vw,9.9rem)]" />
      </span>
      <span className="cine-kicker">Sports intelligence</span>
      <span className="cine-sub">Model · Market · Match</span>
      <span className="cine-track" aria-hidden>
        <span className="cine-fill" />
      </span>
    </button>
  );
}
