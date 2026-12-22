import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/cn";

const MASK = {
  maskImage: "url(/odd-mark.png)",
  WebkitMaskImage: "url(/odd-mark.png)",
} as const;

export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("brand-lockup liquid-brand", className)}>
      <span className="odd-glass liquid-odd-mark" style={MASK} aria-hidden />
      <img src="/vantage-script.png" alt="" className="vantage-pulse liquid-vantage-script" />
    </span>
  );
}

export function Wordmark({ to = "/landing", className }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={cn("press inline-flex", className)} aria-label="ODD-Vantage home">
      <BrandLockup className="w-[clamp(2.35rem,10vw,2.97rem)]" />
    </Link>
  );
}
