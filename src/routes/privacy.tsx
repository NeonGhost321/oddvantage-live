import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Panel, Section } from "@/components/app-ui";
import { ParentBrandFooter, ParentBrandHero } from "@/components/logo";

export const Route = createFileRoute("/privacy")({
  component: Privacy,
});

function Privacy() {
  return (
    <Shell title="Privacy Policy" subtitle="Legal">
      <ParentBrandHero className="mb-6" />
      <Panel className="p-5 bg-[var(--ms-color-bg)] border-b border-[var(--ms-color-border)]/40">
        <p className="text-sm leading-relaxed text-[var(--ms-color-fg-muted)]">
          ODD-Vantage respects your privacy. This page describes how we handle data and user information across the platform.
        </p>
      </Panel>
      <Section title="Data categories" hint="How we handle different data types">
        <div className="space-y-3 text-sm leading-relaxed text-[var(--ms-color-fg-muted)]">
          <Panel className="p-4">
            <strong className="text-[var(--ms-color-fg)]">Device preferences.</strong>
            Theme, slip, and UI preferences may be stored on your device (localStorage) for functionality. These are per-device and never transmitted to servers without your consent.
          </Panel>
          <Panel className="p-4">
            <strong className="text-[var(--ms-color-fg)]">Account data (when applicable).</strong>
            Email/login identifiers and account settings may be stored when auth is configured. See the Terms for data handling under account usage.
          </Panel>
          <Panel className="p-4">
            <strong className="text-[var(--ms-color-fg)]">Payment information.</strong>
            Payments are processed by the configured provider. ODD-Vantage should not store raw card details; all payment data is handled by the integrated payment provider.
          </Panel>
          <Panel className="p-4">
            <strong className="text-[var(--ms-color-fg)]">Push notification tokens.</strong>
            Push subscription tokens are stored only to deliver notifications you opt into. Tokens are managed via the device's notification service.
          </Panel>
        </div>
      </Section>
      <Panel className="p-4 mt-6">
        <p className="text-sm leading-relaxed text-[var(--ms-color-fg-muted)]">
          Questions about this privacy policy? <Link to="/contact" className="text-[var(--ms-color-accent)] hover:underline">Contact us</Link>.
        </p>
      </Panel>
      <ParentBrandFooter className="mt-6" />
    </Shell>
  );
}