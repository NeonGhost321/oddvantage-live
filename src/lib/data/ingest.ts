/**
 * Skill 1 — Sports Data Engineering & Backfill
 *
 * Ingestion orchestration: registers extractors, runs them, and writes
 * NormalizedBatch JSON to the bronze layer (filesystem).
 *
 * Pipeline stages:
 *   1. extract   — fetch raw payloads + normalize (no DB required)
 *   2. load      — (separate step: scripts/load.ts) inserts bronze JSON into DB
 *
 * All runs are idempotent: re-running never duplicates data.
 */

import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import type { NormalizedBatch } from "@/lib/data/batches";
import { BATCH_TABLES } from "@/lib/data/batches";
import { Extractor, type ExtractResult } from "@/lib/data/sources";

/** Root of the bronze layer. All paths relative to project root. */
const BRONZE_ROOT = "data/bronze";

/** Registered extractor entry. */
interface RegisteredExtractor {
  extractor: Extractor;
  /** Optional list of (seasonLabel, leagueId) tuples to run. */
  scope?: Array<{ seasonLabel: string; leagueId: string }>;
}

/** Result of a full orchestration run. */
export interface IngestRunResult {
  runId: string;
  startedAt: string;
  finishedAt: string | null;
  results: ExtractResult[];
  totals: {
    recordsSeen: number;
  };
  failed: ExtractResult[];
}

/**
 * Orchestrator: holds registered extractors and runs them.
 */
export class Ingestor {
  private readonly extractors = new Map<string, RegisteredExtractor>();
  private readonly log: (message: string, ...args: unknown[]) => void;

  constructor({ log }: { log?: (message: string, ...args: unknown[]) => void } = {}) {
    this.log = log ?? ((_msg, ..._args) => {});
  }

  /** Register an extractor with an optional fixed scope. */
  register(extractor: Extractor, scope?: RegisteredExtractor["scope"]): void {
    this.extractors.set(extractor.source, { extractor, scope });
    this.log(`[ingest] registered extractor: ${extractor.source}:${extractor.dataset}`);
  }

  /** Run all registered extractors, or a subset by source name. */
  async runAll(options: {
    runId?: string;
    sources?: string[];
  }): Promise<IngestRunResult> {
    const runId = options.runId ?? `ingest-${Date.now()}`;
    const startedAt = new Date().toISOString();
    this.log(`[ingest] run ${runId} started at ${startedAt}`);

    const results: ExtractResult[] = [];

    const toRun = options.sources
      ? [...this.extractors.entries()].filter(([name]) => options.sources!.includes(name))
      : [...this.extractors.entries()];

    for (const [source, reg] of toRun) {
      const { extractor, scope } = reg;

      if (scope && scope.length > 0) {
        for (const { seasonLabel, leagueId } of scope) {
          const result = await runExtractor(extractor, { seasonLabel, leagueId });
          results.push(result);
          await writeBronze(result);
          this.log(
            `[ingest] ${source}:${extractor.dataset} ${seasonLabel}/${leagueId} → ${result.recordsSeen} records`,
          );
        }
      } else {
        const result = await runExtractor(extractor, { seasonLabel: null, leagueId: null });
        results.push(result);
        await writeBronze(result);
        this.log(
          `[ingest] ${source}:${extractor.dataset} → ${result.recordsSeen} records`,
        );
      }
    }

    const finishedAt = new Date().toISOString();
    const totals = results.reduce(
      (acc, r) => ({ recordsSeen: acc.recordsSeen + r.recordsSeen }),
      { recordsSeen: 0 },
    );
    const failed = results.filter((r) => r.recordsSeen === 0 && r.batches.length === 0);

    this.log(
      `[ingest] run ${runId} finished at ${finishedAt} — ${results.length} extractor(s), ` +
        `${totals.recordsSeen} total records`,
    );

    return {
      runId,
      startedAt,
      finishedAt,
      results,
      totals,
      failed,
    };
  }

  /** List registered sources. */
  listSources(): string[] {
    return [...this.extractors.keys()];
  }
}

/** Run a single extractor and return its result. */
async function runExtractor(extractor: Extractor, context: {
  seasonLabel?: string | null;
  leagueId?: string | null;
}): Promise<ExtractResult> {
  return extractor.extract(context);
}

/** Write a NormalizedBatch to the bronze layer as JSON files. */
async function writeBronze(result: ExtractResult): Promise<void> {
  const { source, dataset, seasonLabel, leagueId, normalized } = result;

  // Directory: data/bronze/{source}/{dataset}/{seasonLabel-or-all}/{leagueId-or-all}/
  const seasonDir = seasonLabel ?? "all";
  const leagueDir = leagueId ?? "all";
  const dir = join(BRONZE_ROOT, source, dataset, seasonDir, leagueDir);
  mkdirSync(dir, { recursive: true });

  // Write one JSON file per table.
  for (const table of BATCH_TABLES) {
    const rows = normalized[table];
    if (!rows || rows.length === 0) continue;
    const filePath = join(dir, `${table}.json`);
    writeFileSync(filePath, JSON.stringify(rows, null, 2));
  }

  // Also write a manifest.
  const manifest = {
    source,
    dataset,
    seasonLabel,
    leagueId,
    recordsSeen: result.recordsSeen,
    tables: Object.fromEntries(
      BATCH_TABLES.map((t) => [t, normalized[t]?.length ?? 0]),
    ),
    writtenAt: new Date().toISOString(),
  };
  writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
}

/** Create an orchestrator. */
export function createIngestor(options?: {
  log?: (message: string, ...args: unknown[]) => void;
}): Ingestor {
  return new Ingestor(options);
}
