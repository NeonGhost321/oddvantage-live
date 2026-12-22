import { Link, useRouterState } from "@tanstack/react-router";
import { House, LineChart, Newspaper } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Assistant } from "@/components/assistant";
import { FIXTURES } from "@/lib/board";
import { cn } from "@/lib/cn";

const LIVE_COUNT = FIXTURES.filter((fixture) => fixture.status === "live").length;

const ITEMS = [
  { to: "/feed", label: "Feed", icon: Newspaper, badge: LIVE_COUNT },
  { to: "/home", label: "Home", icon: House, badge: 0 },
  { to: "/research", label: "Research Gate", icon: LineChart, badge: 0 },
] as const;

const HIDDEN = ["/", "/landing", "/disclaimer", "/auth"];

export function GlassDock() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [compact, setCompact] = useState(false);
  const [holding, setHolding] = useState(false);
  const [chat, setChat] = useState(false);
  const hold = useRef<number | null>(null);
  const glide = useRef(0);

  useEffect(() => {
    let last = 0;
    const onScroll = (event: Event) => {
      const node = event.target;
      const y = node instanceof HTMLElement ? node.scrollTop : window.scrollY;
      const dock = document.querySelector<HTMLElement>(".dock");
      glide.current = y % 160;
      dock?.style.setProperty("--glide", `${glide.current}px`);
      if (y <= 12) setCompact(false);
      else if (y > last + 12) setCompact(true);
      else if (y < last - 12) setCompact(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", onScroll, { capture: true });
  }, []);

  useEffect(() => {
    return () => {
      if (hold.current) window.clearTimeout(hold.current);
    };
  }, []);

  if (HIDDEN.includes(path)) return null;

  function pressStart() {
    if (!compact || hold.current) return;
    setHolding(true);
    hold.current = window.setTimeout(() => {
      setChat(true);
      setHolding(false);
      try {
        navigator.vibrate?.(12);
      } catch {
        /* haptics are best-effort */
      }
    }, 460);
  }

  function pressEnd() {
    if (hold.current) window.clearTimeout(hold.current);
    hold.current = null;
    setHolding(false);
  }

  return (
    <>
      <nav
        aria-label={compact ? "Primary. Hold to open the assistant" : "Primary"}
        className={cn("dock dock-liquid", compact && "is-compact", holding && "is-holding")}
        onPointerDown={pressStart}
        onPointerUp={pressEnd}
        onPointerLeave={pressEnd}
        onPointerCancel={pressEnd}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="dock-glass">
          <div className="dock-links">
            {ITEMS.map((item) => {
              const on = path === item.to || path.startsWith(`${item.to}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn("dock-link dock-link-liquid relative", on && "is-active")}
                  aria-label={item.badge ? `${item.label}, ${item.badge} live` : item.label}
                  aria-current={on ? "page" : undefined}
                >
                  <div className="flex items-center justify-center">
                    <Icon className={cn("size-5", on && "text-primary-foreground")} />
                  </div>
                  {item.badge ? <span className="dock-badge">{item.badge}</span> : null}
                </Link>
              );
            })}
          </div>
          <button
            type="button"
            className="dock-mark"
            aria-label="Vantage. Hold to open the assistant"
            onClick={() => compact && setChat(true)}
            onPointerDown={pressStart}
            onPointerUp={pressEnd}
            onPointerLeave={pressEnd}
            onPointerCancel={pressEnd}
            onContextMenu={(e) => e.preventDefault()}
          >
            <span className="carve-refract" aria-hidden />
            <span className="carve" aria-hidden />
          </button>
        </div>
      </nav>
      {chat && <Assistant presentation="screen" onClose={() => setChat(false)} />}
    </>
  );
}
