import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { ShieldCheck, Database, Bell, FileText } from "lucide-react";
import { DemoTag, Panel, Section, Stat, LinkRow } from "@/components/app-ui";
import { ADMIN_SOURCES, ADMIN_MODEL } from "@/lib/insights";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/admin")({
  component: Admin,
});

function Admin() {
  return (
    <Shell title="Admin dashboard" subtitle="Provenance & model status">
      <DemoTag>Sample board</DemoTag>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ADMIN_SOURCES.map((source) => (
          <Stat key={source.name} label={source.name} value={String(source.rows)} hint={source.freshness} tone="default" />
        ))}
      </div>

      <Section title="Data sources" hint="Seeded only — no live feed is connected.">
        <div className="space-y-2">
          {ADMIN_SOURCES.map((source) => (
            <LinkRow
              key={source.name}
              to="/status"
              title={source.name}
              body={`${source.status} · ${source.freshness} · ${source.rows} rows`}
              icon={source.name === "Odds feed" ? Bell : Database}
              tone="default"
            />
          ))}
        </div>
      </Section>

      <Section title="Model" hint="demo-0.1 — illustrative, not calibrated.">
        <Panel className="p-4">
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex justify-between">
              <span>Version</span>
              <span className="font-mono">{ADMIN_MODEL.version}</span>
            </div>
            <div className="flex justify-between">
              <span>Calibrated</span>
              <span className="text-negative">No</span>
            </div>
            <p className="mt-1 text-[0.64rem]">{ADMIN_MODEL.note}</p>
          </div>
          <div className="mt-4 space-y-2">
            {ADMIN_MODEL.gates.map((g) => (
              <div key={g.name} className="flex items-center justify-between gap-3">
                <span className="text-sm">{g.name}</span>
                <span className={cn("text-[0.64rem] font-mono", g.state === "pass" ? "text-primary" : "text-negative")}>
                  {g.state}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </Section>

      <Section title="Admin actions" hint="Read-only in this preview.">
        <div className="grid gap-3 sm:grid-cols-2">
          <LinkRow
            to="/status"
            title="Check data status"
            body="Provenance and feed health"
            icon={ShieldCheck}
            tone="primary"
          />
          <LinkRow
            to="/analytics"
            title="View analytics"
            body="Model edge by tier and sample results"
            icon={FileText}
            tone="accent"
          />
        </div>
      </Section>

      <p className="mt-5 text-[0.68rem] text-center text-muted-foreground">
        Admin surfaces are read-only models. No live data source is attached and no write operations exist.
      </p>
    </Shell>
  );
}
