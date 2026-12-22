import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { ScrollReveal } from "@/components/scroll-reveal";
import { ParentBrandFooter, ParentBrandHero } from "@/components/logo";

export const Route = createFileRoute("/faq")({
  component: Faq,
});

function Faq() {
  return (
    <Shell title="FAQ" subtitle="ODD-Vantage">
      <div className="mx-auto max-w-2xl space-y-8">
        <ParentBrandHero />
        <ScrollReveal>
          <section className="glass rounded-2xl p-5 bg-[var(--ms-color-bg)] border border-[var(--ms-color-border)]/40">
            <h2 className="font-semibold tracking-[-0.02em] text-[var(--ms-color-fg)] mb-4">General</h2>
            <dl className="space-y-4 text-sm text-[var(--ms-color-fg-muted)]">
              <div className="flex gap-4">
                <dt className="font-medium w-24">What is ODD-Vantage?</dt>
                <dd>ODD-Vantage is a research-driven sports intelligence platform that provides model probabilities, market comparison, form analysis, and curated selections for sports research.</dd>
              </div>
              <div className="flex gap-4">
                <dt className="font-medium w-24">Is ODD-Vantage a betting or gambling platform?</dt>
                <dd>No. ODD-Vantage does not accept stakes, process bets, or guarantee outcomes. It provides estimates and research data only.</dd>
              </div>
              <div className="flex gap-4">
                <dt className="font-medium w-24">Do I need to sign in to use ODD-Vantage?</dt>
                <dd>No. Core functionality is available without sign-in. Account features are opt-in and configured per user.</dd>
              </div>
            </dl>
          </section>
        </ScrollReveal>
        <ScrollReveal>
          <section className="glass rounded-2xl p-5 bg-[var(--ms-color-bg)] border border-[var(--ms-color-border)]/40">
            <h2 className="font-semibold tracking-[-0.02em] text-[var(--ms-color-fg)] mb-4">Model & Data</h2>
            <dl className="space-y-4 text-sm text-[var(--ms-color-fg-muted)]">
              <div className="flex gap-4">
                <dt className="font-medium w-24">How are model probabilities calculated?</dt>
                <dd>Model probabilities are computed using research models that consider team form, injuries, head-to-head data, and other statistical factors. See our methodology for details.</dd>
              </div>
              <div className="flex gap-4">
                <dt className="font-medium w-24">Are the predictions guaranteed?</dt>
                <dd>No. All predictions and probabilities are estimates based on available data. They do not guarantee outcomes.</dd>
              </div>
              <div className="flex gap-4">
                <dt className="font-medium w-24">Which sports and leagues are covered?</dt>
                <dd>65,000+ matches across 20+ leagues are covered. Coverage varies by season and competition availability.</dd>
              </div>
            </dl>
          </section>
        </ScrollReveal>
        <ScrollReveal>
          <section className="glass rounded-2xl p-5 bg-[var(--ms-color-bg)] border border-[var(--ms-color-border)]/40">
            <h2 className="font-semibold tracking-[-0.02em] text-[var(--ms-color-fg)] mb-4">Account & Access</h2>
            <dl className="space-y-4 text-sm text-[var(--ms-color-fg-muted)]">
              <div className="flex gap-4">
                <dt className="font-medium w-24">Do I need an account to access all features?</dt>
                <dd>No. Core research features are available without an account. Account features are opt-in.</dd>
              </div>
              <div className="flex gap-4">
                <dt className="font-medium w-24">Can I access ODD-Vantage on mobile?</dt>
                <dd>The platform is responsive and usable on mobile devices (390×844 viewport and up). Some features may be optimized differently for touch interfaces.</dd>
              </div>
            </dl>
          </section>
        </ScrollReveal>
        <div className="flex gap-3">
          <Link to="/privacy" className="text-[var(--ms-color-fg)] hover:text-[var(--ms-color-accent)] transition-colors duration-150">
            Privacy
          </Link>
          <Link to="/terms" className="text-[var(--ms-color-fg)] hover:text-[var(--ms-color-accent)] transition-colors duration-150">
            Terms
          </Link>
        </div>
        <ParentBrandFooter />
      </div>
    </Shell>
  );
}