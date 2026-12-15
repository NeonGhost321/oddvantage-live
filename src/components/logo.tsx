import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/cn";
import { asset } from "@/lib/asset";

/**
 * ODD-Vantage brand lockup: the real uploaded logo artwork (chrome "odd"
 * over a lime neon script "Vantage"), cropped from the original poster and
 * keyed to a transparent background so it works on any surface.
 */
export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("brand-lockup", className)}>
      <img src={asset("odd-mark.png")} alt="" className="brand-lockup-img" aria-hidden="true" />
    </span>
  );
}

export function Wordmark({ to = "/landing", className }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={cn("press inline-flex", className)} aria-label="ODD-Vantage home">
      <BrandLockup className="w-[2.97rem]" />
    </Link>
  );
}
