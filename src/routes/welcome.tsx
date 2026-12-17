import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SplashScreen, SPLASH_DURATION_MS, SPLASH_REDUCED_MS } from "@/components/splash-screen";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/welcome")({
  component: Welcome,
});

/**
 * Separate cinematic landing, remodelled from the greymac.com reference
 * (deep-blue aurora, quiet notch nav, hairline name/role, small print):
 *   Scene 1 — ApolloT3ch.inc fades in, holds, fades to complete black
 *   Scene 2 — ODDVantage splash assembles from black
 *   Scene 3 — splash reverses out to black
 *   Scene 4 — the minimal landing: aurora breathes in, the notch nav
 *             drops, the hairline draws, then the quiet credentials.
 * The existing /landing is untouched; this lives at /welcome.
 */
function Welcome() {
  const [phase, setPhase] = useState<"splash" | "reversing" | "landing">("splash");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? SPLASH_REDUCED_MS : SPLASH_DURATION_MS;
    const t1 = window.setTimeout(() => setPhase("reversing"), Math.max(0, total - 1200));
    const t2 = window.setTimeout(() => setPhase("landing"), total);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (phase !== "landing") {
    return (
      <button
        type="button"
        className={cn(
          "splash-cine fixed inset-0 z-[90] flex min-h-screen w-full items-center justify-center overflow-hidden",
          phase === "reversing" && "is-reversing",
        )}
        aria-label="ODD Vantage is opening. Skip to landing"
        onClick={() => setPhase("landing")}
      >
        <SplashScreen />
      </button>
    );
  }

  return <LandingScene />;
}

function LandingScene() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(
          new Date(),
        ),
      );
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <main className="wl">
      <div className="wl-aurora" aria-hidden="true" />
      <div className="wl-grain" aria-hidden="true" />
      <div className="wl-vignette" aria-hidden="true" />

      {/* Scene 4a — notch nav drops in (greymac-style quiet pill) */}
      <nav className="wl-notch" aria-label="Welcome">
        <span className="wl-notch-links">
          <Link to="/feed">Feed</Link>
          <Link to="/research">Research</Link>
          <Link to="/models">Models</Link>
        </span>
        <img src={asset("odd-only.png")} alt="ODD" className="wl-monogram" />
        <span className="wl-notch-links wl-notch-links--right">
          <Link to="/about">About</Link>
          <Link to="/auth" className="wl-notch-contact">
            Sign in{time ? <span className="wl-notch-time">{time}</span> : null}
          </Link>
        </span>
      </nav>

      {/* Scene 4b — the name/role hairline draws in */}
      <section className="wl-center">
        <p className="wl-hairline" aria-label="ODDVantage, Sports intelligence">
          <span className="wl-name">ODDVANTAGE</span>
          <span className="wl-rule" aria-hidden="true" />
          <span className="wl-role">Sports intelligence</span>
        </p>
        <p className="wl-sub">
          Model probability. Read the market. Find the edge.
        </p>
        <Link to="/home" className="wl-enter press">
          Enter the desk
          <span aria-hidden="true">→</span>
        </Link>
      </section>

      {/* Scene 4c — quiet credentials, like the reference footer */}
      <footer className="wl-foot">
        <p className="wl-foot-left">
          Research-driven prediction across 65,000+ matches
          <br />
          and 18 leagues — built by ApolloT3ch.
        </p>
        <p className="wl-foot-right">
          © 2026 OddVantage
          <br />
          {time ? <span className="wl-foot-time">{time}</span> : <span>Live preview</span>}
        </p>
      </footer>
    </main>
  );
}
