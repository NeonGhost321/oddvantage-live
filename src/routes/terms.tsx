import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Panel, Section } from "@/components/app-ui";
import { ParentBrandFooter, ParentBrandHero } from "@/components/logo";

export const Route = createFileRoute("/terms")({
  component: Terms,
});

function Terms() {
  return (
    <Shell title="Terms of Use" subtitle="Legal">
      <ParentBrandHero className="mb-6" />
      <Panel className="p-5 bg-[var(--ms-color-bg)] border-b border-[var(--ms-color-border)]/40">
        <p className="text-sm leading-relaxed text-[var(--ms-color-fg-muted)]">
          ODD-Vantage provides sports research, model probabilities, and informational content. It is not a bookmaker, does not accept stakes, and does not guarantee outcomes.
        </p>
      </Panel>
      <Section title="Plain-language summary" hint="Key usage rules">
        <div className="space-y-3 text-sm leading-relaxed text-[var(--ms-color-fg-muted)]">
          <Panel className="p-4">
            <strong className="text-[var(--ms-color-fg)]">Age requirement.</strong>
            You must be of legal age in your jurisdiction (18+ where applicable). You are responsible for complying with local laws.
          </Panel>
          <Panel className="p-4">
            <strong className="text-[var(--ms-color-fg)]">Estimates, not guarantees.</strong>
            Predictions, tiers, and probabilities are estimates based on available data. They are not guarantees, financial advice, or betting instructions.
          </Panel>
          <Panel className="p-4">
            <strong className="text-[var(--ms-color-fg)]">Prohibited misuse.</strong>
            Do not misuse the service, attempt unauthorized access, or present ODD-Vantage content as guaranteed wins.
          </Panel>
          <Panel className="p-4">
            <strong className="text-[var(--ms-color-fg)]">VIP/paid features.</strong>
            Paid/VIP features, if enabled, are subject to the pricing and refund rules shown at purchase time. No outcome-based guarantee is offered.
          </Panel>
        </div>
      </Section>
      <Panel className="p-4 mt-6">
        <p className="text-sm leading-relaxed text-[var(--ms-color-fg-muted)]">
          See also <Link to="/privacy" className="text-[var(--ms-color-accent)] hover:underline">Privacy</Link> and <Link to="/contact" className="text-[var(--ms-color-accent)] hover:underline">Contact</Link>.
        </p>
      </Panel>
      <ParentBrandFooter className="mt-6" />
    </Shell>
  );
}