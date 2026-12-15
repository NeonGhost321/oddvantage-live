import { useId } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/cn";

/**
 * ODD-Vantage brand lockup: chrome "odd" over a lime neon script "Vantage",
 * drawn as inline SVG so it renders identically on every host (Vercel,
 * GitHub Pages, dev) without depending on bitmap assets.
 */
export function BrandLockup({ className }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const chrome = `odd-chrome-${uid}`;
  const clip = `odd-clip-${uid}`;
  const glow = `vantage-glow-${uid}`;
  const neon = `vantage-neon-${uid}`;
  return (
    <span className={cn("brand-lockup liquid-brand", className)}>
      <svg className="odd-mark" viewBox="0 0 240 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <linearGradient id={chrome} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f2f2f4" />
            <stop offset="22%" stopColor="#b9b9be" />
            <stop offset="45%" stopColor="#ececef" />
            <stop offset="68%" stopColor="#8f8f96" />
            <stop offset="85%" stopColor="#d6d6da" />
            <stop offset="100%" stopColor="#5f5f66" />
          </linearGradient>
          <clipPath id={clip}>
            <text x="120" y="52" fontFamily="Archivo, 'Inter Tight', sans-serif" fontSize="58" fontWeight="900" textAnchor="middle" dominantBaseline="middle" letterSpacing="-0.04em">
              o d d
            </text>
          </clipPath>
        </defs>
        {/* "odd" wordmark in silver/chrome */}
        <text x="120" y="52" fontFamily="Archivo, 'Inter Tight', sans-serif" fontSize="58" fontWeight="900" fill={`url(#${chrome})`} textAnchor="middle" dominantBaseline="middle" letterSpacing="-0.04em">
          o d d
        </text>
        {/* Diagonal sheen cuts inside each letter, matching the uploaded mark */}
        <g clipPath={`url(#${clip})`}>
          <rect x="0" y="0" width="240" height="100" fill="#111114" opacity="0.55" transform="translate(6,0)" />
          <rect x="0" y="0" width="240" height="100" fill={`url(#${chrome})`} transform="translate(-4,-2)" />
          <g stroke="rgba(255,255,255,0.5)" strokeWidth="1.4" strokeLinecap="round">
            <line x1="70" y1="70" x2="98" y2="30" />
            <line x1="104" y1="70" x2="132" y2="30" />
            <line x1="138" y1="70" x2="166" y2="30" />
          </g>
        </g>
      </svg>
      <svg className="vantage-script" viewBox="0 0 360 110" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id={neon} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#d4ff2b" />
            <stop offset="45%" stopColor="#b4f551" />
            <stop offset="100%" stopColor="#c8ff00" />
          </linearGradient>
        </defs>
        {/* "Vantage" wordmark in lime green neon script */}
        <text x="180" y="62" fontFamily="Kaushan Script, cursive" fontSize="58" fill={`url(#${neon})`} textAnchor="middle" dominantBaseline="middle" filter={`url(#${glow})`}>
          Vantage
        </text>
      </svg>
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
