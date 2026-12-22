import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { BrandLockup, ParentBrandFooter, ParentBrandHero } from "@/components/logo";
import { ScrollReveal } from "@/components/scroll-reveal";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/about")({
  component: About,
});

const MISSION = [
  ["Premium sports intelligence", "Model probabilities alongside market prices, transparently"],
  ["Data-driven research", "65K+ matches across 20+ leagues, form, injuries and curated selections"],
  ["No guaranteed outcomes", "Estimates based on available data — never bets, never guarantees"],
];

function About() {
  return (
    <Shell title="About ODD-Vantage" subtitle="Premium sports intelligence">
      <div className="mx-auto max-w-2xl space-y-8">
        <ParentBrandHero />
        <ScrollReveal>
          <section className="glass rounded-2xl p-5 bg-[var(--ms-color-bg)] border border-[var(--ms-color-border)]/40">
            <BrandLockup className="mb-4 w-28" />
            <p className="text-sm leading-relaxed text-[var(--ms-color-fg-muted)]">
              ODD-Vantage is a research-driven sports intelligence platform: model probabilities, market comparison, form, injuries and curated selections.
            </p>
          </section>
        </ScrollReveal>
        <ScrollReveal>
          <section className="glass rounded-2xl p-5 bg-[var(--ms-color-bg)] border border-[var(--ms-color-border)]/40">
            <h2 className="font-semibold tracking-[-0.02em] text-[var(--ms-color-fg)] mb-4">Our mission</h2>
            <ul className="space-y-3 text-sm text-[var(--ms-color-fg-muted)]">
              {MISSION.map(([title, body]) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="text-[var(--ms-color-accent)] flex-shrink-0">●</span>
                  <div>
                    <p className="font-medium text-[var(--ms-color-fg)]">{title}</p>
                    <p className="mt-0.5 text-[var(--ms-color-fg-muted)]">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </ScrollReveal>
        <ScrollReveal>
          <section className="glass rounded-2xl p-5 bg-[var(--ms-color-bg)] border border-[var(--ms-color-border)]/40">
            <h2 className="font-semibold tracking-[-0.02em] text-[var(--ms-color-fg)] mb-4">Tokenized design system</h2>
            <ul className="space-y-3 text-sm text-[var(--ms-color-fg-muted)]">
              <li className="flex items-start gap-3">
                <span className="text-[var(--ms-color-accent)] flex-shrink-0">●</span>
                <span>Cinematic full-screen layouts with dark-first color stages</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--ms-color-accent)] flex-shrink-0">●</span>
                <span>Layered compositions with image cutouts and transparent visual subjects</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--ms-color-accent)] flex-shrink-0">●</span>
                <span>Scroll-controlled storytelling with video scrubbing and progress beats</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--ms-color-accent)] flex-shrink-0">●</span>
                <span>Smooth scrolling and layered transitions using tokenized duration curves</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--ms-color-accent)] flex-shrink-0">●</span>
                <span>Responsive design from desktop to mobile portrait, preserving media proportions</span>
              </li>
            </ul>
          </section>
        </ScrollReveal>
        <div className="flex gap-3">
          <Link to="/privacy" className="text-[var(--ms-color-fg)] hover:text-[var(--ms-color-accent)] transition-colors duration-150">
            Privacy
          </Link>
          <Link to="/terms" className="text-[var(--ms-color-fg)] hover:text-[var(--ms-color-accent)] transition-colors duration-150">
            Terms
          </Link>
          <Link to="/faq" className="text-[var(--ms-color-fg)] hover:text-[var(--ms-color-accent)] transition-colors duration-150">
            FAQ
          </Link>
        </div>
        <ParentBrandFooter />
      </div>
    </Shell>
  );
}