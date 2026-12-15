import { asset } from "@/lib/asset";

/**
 * Cinematic splash, two acts:
 *  1. ApolloT3ch.inc — soft fade-in (1.5s), then fades out to black (0.5s).
 *  2. ODDVantage (from 2s) — the logo (35% smaller than the previous
 *     full-bleed poster) slowly fades in while the pitch lines, corner
 *     brackets and edge runners assemble/run around the screen, followed
 *     by the original cine flow (glow, horizon line, streaks, ring,
 *     kicker, progress fill).
 *
 * Purely presentational: the Apollo act is a full-bleed black layer whose
 * own keyframes fade its mark in/out, so by 2s the screen is black and the
 * ODDVantage act fades up from that black. Parents own the timers/skip.
 */
export const SPLASH_DURATION_MS = 5600;
export const SPLASH_REDUCED_MS = 800;

const PITCH_PATHS = [
  "M12 12h376v236H12z",
  "M200 12v236",
  "M56 98a58 58 0 0 1 0 64",
  "M344 98a58 58 0 0 0 0 64",
  "M12 70h44v120H12z",
  "M344 70h44v120h-44z",
  "M12,12 L24,12 L12,24 Z",
  "M388,12 L376,12 L388,24 Z",
  "M12,248 L24,248 L12,236 Z",
  "M388,248 L376,248 L388,236 Z",
];

export function SplashScreen() {
  return (
    <>
      {/* ---- Act 2: ODDVantage ---- */}
      <span className="splash-odd-act" aria-hidden="true">
        <img
          src={asset("odd-logo.jpg")}
          alt=""
          className="splash-poster splash-poster--reduced"
        />
        <svg
          className="cine-pitch"
          viewBox="0 0 400 260"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1">
            {PITCH_PATHS.map((d) => (
              <path key={d} d={d} />
            ))}
            <circle cx="200" cy="130" r="46" />
            <circle cx="200" cy="130" r="2.5" fill="currentColor" stroke="none" />
          </g>
        </svg>
        <span className="cine-corner tl" />
        <span className="cine-corner tr" />
        <span className="cine-corner bl" />
        <span className="cine-corner br" />
        <span className="cine-runner run-top" />
        <span className="cine-runner run-right" />
        <span className="cine-runner run-bottom" />
        <span className="cine-runner run-left" />
        <span className="cine-glow" />
        <span className="cine-line" />
        <span className="cine-streak s1" />
        <span className="cine-streak s2" />
        <span className="cine-streak s3" />
        <span className="cine-ring" />
        <span className="cine-kicker">Sports intelligence</span>
        <span className="cine-sub">Model · Market · Match</span>
        <span className="cine-track">
          <span className="cine-fill" />
        </span>
      </span>

      {/* ---- Act 1: ApolloT3ch.inc intro (fades to black by 2s) ---- */}
      <span className="apollo-intro" aria-hidden="true">
        <span className="apollo-mark">
          <svg viewBox="0 0 64 64" className="apollo-orbit" aria-hidden="true">
            <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.45" />
            <ellipse cx="32" cy="32" rx="29" ry="11" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" transform="rotate(-24 32 32)" />
            <path d="M32 16 L44 46 M32 16 L20 46 M25.5 37h13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="apollo-word">
            ApolloT3ch<span className="apollo-inc">.inc</span>
          </span>
          <span className="apollo-sub">presents</span>
        </span>
      </span>
    </>
  );
}
