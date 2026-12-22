import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Replay enter/leave motion whenever the block crosses the viewport, up or down. */
export function ScrollReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = el.closest(".story-scroll");
    let last = root instanceof HTMLElement ? root.scrollTop : window.scrollY;

    const track = () => {
      const y = root instanceof HTMLElement ? root.scrollTop : window.scrollY;
      if (!el.classList.contains("is-in")) {
        el.style.setProperty("--rise", y < last ? "-32px" : "32px");
      }
      last = y;
    };

    const scroller = root instanceof HTMLElement ? root : window;
    scroller.addEventListener("scroll", track, { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        const y = root instanceof HTMLElement ? root.scrollTop : window.scrollY;
        const up = y < last;
        last = y;
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.28;
        if (!visible) el.style.setProperty("--rise", up ? "-36px" : "36px");
        el.classList.toggle("is-in", visible);
      },
      { root: root instanceof HTMLElement ? root : null, threshold: [0, 0.28, 0.6] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      scroller.removeEventListener("scroll", track);
    };
  }, []);

  return (
    <div ref={ref} className={cn("beat", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
