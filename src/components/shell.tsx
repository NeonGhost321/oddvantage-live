import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, LayoutGrid, Zap, Crown, Bell, User } from "lucide-react";
import { Wordmark } from "@/components/logo";
import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useUI } from "@/lib/ui-store";

export function Shell({
  title,
  subtitle,
  children,
  action,
  back,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
  back?: { to: string; label?: string };
  wide?: boolean;
}) {
  const xp = useUI((s) => s.xp);
  const vip = useUI((s) => s.vip);
  const unseen = useUI((s) => s.seen.length);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <div className="aurora pointer-events-none fixed inset-0 opacity-60" />
      <div className="field-grid pointer-events-none fixed inset-0 opacity-40" />
      <div className={cn("relative z-10 mx-auto min-h-screen pb-28", wide ? "max-w-5xl" : "max-w-3xl")}>
        <header className="glass-nav sticky top-0 z-20 px-[0.7rem] py-[0.55rem]">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="flex min-w-0 items-center">
              {back && (
                <Link
                  to={back.to}
                  aria-label={back.label ?? "Back"}
                  className="press -ml-1 grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover-lift"
                >
                  <ChevronLeft className="size-4" />
                </Link>
              )}
            </div>
            <Wordmark to="/home" />
            <div className="flex shrink-0 items-center justify-end gap-1.5">
              {action}
              <Link
                to="/more"
                aria-label="All pages"
                className="press grid size-9 place-items-center rounded-full border border-border/60 text-muted-foreground hover-lift bg-surface-2/40 hover:bg-surface-2/60"
              >
                <LayoutGrid className="size-4" />
              </Link>
              <Link
                to="/alerts"
                aria-label="Alerts"
                className={cn(
                  "press relative grid size-9 place-items-center rounded-full border border-border/60 text-muted-foreground hover-lift bg-surface-2/40 hover:bg-surface-2/60",
                  unseen > 0 ? "border-accent/40 text-accent bg-accent/5" : "",
                )}
              >
                <Bell className={cn("size-4", unseen > 0 && "text-accent animate-pulse-slow")} />
                {unseen > 0 && (
                  <span className="absolute top-1 right-1 size-2 rounded-full bg-negative"></span>
                )}
              </Link>
              <Link
                to="/vip"
                aria-label="VIP"
                className={cn(
                  "press grid size-9 place-items-center rounded-full border border-primary/20 bg-primary/5 text-primary hover-lift",
                  vip ? "border-primary/40 bg-primary/10 shadow-[0_0_12px_-4px_color-mix(in_oklab,var(--color-primary)_60%_transparent)]" : "",
                )}
              >
                <Crown className={cn("size-4", vip && "animate-pulse-slow")} />
              </Link>
              <Link
                to="/profile"
                aria-label="Profile"
                className="press grid size-9 place-items-center rounded-full border border-border/60 text-muted-foreground hover-lift bg-surface-2/40 hover:bg-surface-2/60"
              >
                <User className="size-4" />
              </Link>
            </div>
          </div>
          <div className="mt-1 min-w-0">
            {subtitle && (
              <p className="font-mono text-[0.55rem] uppercase tracking-widest text-primary">{subtitle}</p>
            )}
            <h1 className="truncate font-display text-[0.9rem] font-semibold leading-tight">{title}</h1>
          </div>
        </header>
        <main className="px-5 py-6">{children}</main>
      </div>
    </div>
  );
}
