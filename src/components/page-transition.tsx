import { useRouterState } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * Direction-aware page transition: forward navigation fades/zooms in,
 * going back zooms out as the previous screen settles in.
 */
export function PageShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const stack = useRef<string[]>([]);
  const [view, setView] = useState({ key: 0, dir: "" });

  useLayoutEffect(() => {
    const trail = stack.current;
    if (trail[trail.length - 1] === pathname) return;
    let dir = "page-in-forward";
    if (trail.length >= 2 && trail[trail.length - 2] === pathname) {
      trail.pop();
      dir = "page-in-back";
    } else {
      trail.push(pathname);
    }
    setView((v) => ({ key: v.key + 1, dir }));
  }, [pathname]);

  // Scroll-velocity water warp: true refraction (Chromium) + caustic shimmer (all browsers).
  useEffect(() => {
    const map = document.getElementById("warp-map");
    if (!map || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    let lastY = window.scrollY;
    let raf = 0;
    let decay = 0;
    let warpO = 0;
    const decayLoop = () => {
      const cur = Number(map.getAttribute("scale") ?? 4);
      const next = Math.max(4, cur * 0.88);
      map.setAttribute("scale", String(next));
      warpO *= 0.88;
      if (next > 4.2 || warpO > 0.01) {
        root.style.setProperty("--warp-o", warpO.toFixed(3));
        decay = window.requestAnimationFrame(decayLoop);
      } else {
        root.style.setProperty("--warp-o", "0");
        decay = 0;
      }
    };
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const velocity = Math.abs(window.scrollY - lastY);
        lastY = window.scrollY;
        map.setAttribute("scale", String(Math.min(18, 4 + velocity * 0.35)));
        warpO = Math.min(0.5, 0.08 + velocity * 0.012);
        root.style.setProperty("--warp-o", warpO.toFixed(3));
        if (!decay) decay = window.requestAnimationFrame(decayLoop);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener("scroll", onScroll, { capture: true });
      if (raf) window.cancelAnimationFrame(raf);
      if (decay) window.cancelAnimationFrame(decay);
    };
  }, []);

  return (
    <div key={view.key} className={view.dir || undefined}>
      {children}
    </div>
  );
}
