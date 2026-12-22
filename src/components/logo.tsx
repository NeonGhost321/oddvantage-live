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

/**
 * Header-corner logo, 45% larger on every side than the old centred mark
 * (2.97rem → 4.31rem wide). Two layered crops of the artwork — chrome
 * "odd" over the lime "Vantage" script — so on scroll the script shrinks
 * up into the odd and disappears while the odd itself grows 20%.
 * Drive it with an ancestor `.is-scrolled` (see Shell).
 */
export function HeaderWordmark({ to = "/home", className }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={cn("press inline-flex", className)} aria-label="ODD-Vantage home">
      <span className="header-logo">
        <img src={asset("odd-only.png")} alt="" className="header-logo-odd" aria-hidden="true" />
        <img src={asset("vantage-only.png")} alt="" className="header-logo-vantage" aria-hidden="true" />
      </span>
    </Link>
  );
}

/**
 * ApolloT3ch Inc. parent-company mark: the real uploaded handwritten
 * wordmark extracted to a transparent PNG (white script, alpha preserved).
 */
export function ApolloLogo({
  className,
  alt = "ApolloT3ch Inc.",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src={asset("apollot3ch-logo.png")}
      alt={alt}
      className={cn("apollo-logo-img", className)}
      decoding="async"
    />
  );
}

/** Compact "An ApolloT3ch Inc. company" endorsement for navs and heroes. */
export function ParentBrandPill({ className }: { className?: string }) {
  return (
    <span className={cn("apollo-parent-pill", className)}>
      <ApolloLogo alt="" className="apollo-parent-pill-logo" />
      <span className="apollo-parent-pill-sep" aria-hidden="true" />
      <span className="apollo-parent-pill-text">An ApolloT3ch Inc. company</span>
    </span>
  );
}

/** Hero banner lockup for the public pages. */
export function ParentBrandHero({ className }: { className?: string }) {
  return (
    <section
      className={cn("apollo-parent-hero", className)}
      aria-label="ApolloT3ch Inc. — parent company"
    >
      <span className="apollo-parent-eyebrow">A product of</span>
      <ApolloLogo className="apollo-parent-hero-logo" />
      <span className="apollo-parent-tag">Limitless Creative</span>
    </section>
  );
}

/** Footer endorsement with the ApolloT3ch wordmark. */
export function ParentBrandFooter({ className }: { className?: string }) {
  return (
    <div className={cn("apollo-parent-footer", className)}>
      <span className="apollo-parent-footer-label">A product of</span>
      <ApolloLogo className="apollo-parent-footer-logo" />
      <span className="apollo-parent-footer-note">ApolloT3ch Inc. · Limitless Creative</span>
    </div>
  );
}
