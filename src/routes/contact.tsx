import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { ScrollReveal } from "@/components/scroll-reveal";
import { ParentBrandFooter, ParentBrandHero } from "@/components/logo";

export const Route = createFileRoute("/contact")({
  component: Contact,
});

function Contact() {
  return (
    <Shell title="Contact" subtitle="Get in touch">
      <div className="mx-auto max-w-2xl space-y-8">
        <ParentBrandHero />
        <ScrollReveal>
          <section className="glass rounded-2xl p-5 bg-[var(--ms-color-bg)] border border-[var(--ms-color-border)]/40">
            <h2 className="font-semibold tracking-[-0.02em] text-[var(--ms-color-fg)] mb-4">Get in touch</h2>
            <p className="text-sm leading-relaxed text-[var(--ms-color-fg-muted)]">
              Questions, feedback, or collaboration ideas? We'd love to hear from you.
            </p>
          </section>
        </ScrollReveal>
        <section className="glass rounded-2xl p-5 bg-[var(--ms-color-bg)] border border-[var(--ms-color-border)]/40">
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[var(--ms-radius-md)] border border-[var(--ms-color-border)]/40 bg-[var(--ms-color-bg-elevated)] flex items-center justify-center flex-shrink-0">
                <svg className="size-5 text-[var(--ms-color-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path className="stroke-width-2" d="M20 21v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2M4 7a4 4 0 014 4h4a4 4 0 01-4-4H4z" /></svg>
              </div>
              <div>
                <p className="font-medium text-[var(--ms-color-fg)]">Email</p>
                <p className="mt-0.5 text-[var(--ms-color-fg-muted)]" aria-label="Email address">
                  <a href="mailto:hello@oddvantage.com" className="underline text-[var(--ms-color-accent)] hover:text-[var(--ms-color-fg)]">
                    hello@oddvantage.com
                  </a>
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[var(--ms-radius-md)] border border-[var(--ms-color-border)]/40 bg-[var(--ms-color-bg-elevated)] flex items-center justify-center flex-shrink-0">
                <svg className="size-5 text-[var(--ms-color-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path className="stroke-width-2" d="M4 4h16c1.1 0 2 .9 2 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V4a2 2 0 012-2zm9 8h-2m2 4h-2m2-4h-2V5a2 2 0 012-2h2v12z" /></svg>
              </div>
              <div>
                <p className="font-medium text-[var(--ms-color-fg)]">Response time</p>
                <p className="mt-0.5 text-[var(--ms-color-fg-muted)]">
                  We aim to respond within 3-5 business days.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[var(--ms-radius-md)] border border-[var(--ms-color-border)]/40 bg-[var(--ms-color-bg-elevated)] flex items-center justify-center flex-shrink-0">
                <svg className="size-5 text-[var(--ms-color-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path className="stroke-width-2" d="M21 21l-6-6L5 21m4.5-7.5a2.25 2.25 0 110 3.05L10.5 21H5a2 2 0 01-2-2v-1a2 2 0 012-2h3.34l.45-.23a1 1 0 01.76 1.08l1.5 2.65a2.25 2.25 0 01-2.1 2.23L3.53 13H6" /></svg>
              </div>
              <div>
                <p className="font-medium text-[var(--ms-color-fg)]">Twitter</p>
                <p className="mt-0.5 text-[var(--ms-color-fg-muted)]">
                  <a href="https://x.com/oddvantage" target="_blank" rel="noopener" className="underline text-[var(--ms-color-accent)] hover:text-[var(--ms-color-fg)]">
                    @oddvantage
                  </a>
                </p>
              </div>
            </div>
          </div>
        </section>
        <div className="flex gap-3 pt-8 border-t border-[var(--ms-color-border)]/40">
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