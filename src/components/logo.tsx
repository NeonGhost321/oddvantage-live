import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/cn";

export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("brand-lockup liquid-brand", className)}>
      <svg
        className="odd-mark"
        viewBox="0 0 240 100"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="odd-chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e8e8ea" />
            <stop offset="25%" stopColor="#a8a8ac" />
            <stop offset="50%" stopColor="#e8e8ea" />
            <stop offset="75%" stopColor="#8a8a90" />
            <stop offset="100%" stopColor="#5a5a60" />
          </linearGradient>
        </defs>
        {/* "odd" wordmark in silver/chrome */}
        <text
          x="50%"
          y="52%"
          fontFamily="Archivo, 'Inter Tight', sans-serif"
          fontSize="54"
          fontWeight="900"
          fill="url(#odd-chrome)"
          textAnchor="middle"
          dominantBaseline="middle"
          letterSpacing="-0.03em"
        >
          o d d
        </text>
        {/* Diagonal slash details across the letters (matching the uploaded logo) */}
        <g stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeLinecap="round">
          <line x1="38%" y1="58%" x2="52%" y2="42%" />
          <line x1="54%" y1="48%" x2="68%" y2="34%" />
          <line x1="62%" y1="52%" x2="76%" y2="38%" />
        </g>
      </svg>
      <svg
        className="vantage-script"
        viewBox="0 0 360 110"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <filter id="vantage-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="vantage-neon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ccff00" />
            <stop offset="50%" stopColor="#b4f551" />
            <stop offset="100%" stopColor="#ccff00" />
          </linearGradient>
        </defs>
        {/* "Vantage" wordmark in lime green neon script */}
        <text
          x="50%"
          y="58%"
          fontFamily="Kaushan Script, cursive"
          fontSize="52"
          fill="url(#vantage-neon)"
          textAnchor="middle"
          dominantBaseline="middle"
          filter="url(#vantage-glow)"
        >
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
