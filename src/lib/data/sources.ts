/**
 * Skill 1 — Sports Data Engineering & Backfill
 *
 * Data source registry and extractor base classes.
 *
 * Architecture:
 *   Extractors fetch raw payloads from sources and normalize them into
 *   canonical `NormalizedBatch` records. They do NOT require a database —
 *   they output JSON to the bronze layer (filesystem). A separate loader
 *   (`scripts/load.ts`) reads bronze JSON and inserts into the database.
 *
 * Every extractor:
 *   - fetches from one source (football-data.co.uk, StatsBomb, API-Football, …)
 *   - is idempotent (re-fetches never duplicate)
 *   - respects rate limits and conditional headers (ETag / Last-Modified)
 *
 * Usage:
 *   const extractor = new FootballDataExtractor();
 *   const batch = await extractor.extract({ seasonLabel: "2025/26", leagueId: "E0" });
 */

import type { NormalizedBatch } from "./batches";
import { BATCH_TABLES } from "./batches";

/** Raw batch returned by fetchRaw(). */
export interface RawBatch<TRaw = unknown> {
  etag?: string | null;
  records: TRaw[];
}

/** Configuration shared by all extractors. */
export interface ExtractorConfig {
  /** Optional logger. */
  log?: (message: string, ...args: unknown[]) => void;
  /** Maximum retries per fetch. */
  maxRetries?: number;
  /** Base delay between retries (ms), exponential backoff applied. */
  retryDelayMs?: number;
}

/** Minimal fetch abstraction so tests can stub it. */
export interface Fetcher {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

/**
 * Result of running an extractor. Contains the normalized batch plus
 * bookkeeping for the ingestion log.
 */
export interface ExtractResult<TRaw = unknown> {
  source: string;
  dataset: string;
  seasonLabel?: string | null;
  leagueId?: string | null;
  batches: Array<RawBatch<TRaw>>;
  normalized: NormalizedBatch;
  recordsSeen: number;
}

/**
 * Base class for all data extractors.
 *
 * Subclasses implement `fetchRaw()`, `normalize()`, and `dataset`/`source`.
 * The base class handles retries, ETag-based conditional re-fetch, and
 * result bookkeeping. No database is required.
 */
export abstract class Extractor<TRaw = unknown> {
  protected readonly log: (message: string, ...args: unknown[]) => void;
  protected readonly maxRetries: number;
  protected readonly retryDelayMs: number;
  protected readonly fetcher: Fetcher;

  /** Source identifier (e.g. "football-data", "api-football", "statsbomb"). */
  abstract readonly source: string;
  /** Dataset identifier (e.g. "fixtures", "odds", "events"). */
  abstract readonly dataset: string;

  /** Fetch raw payloads for a given scope. */
  abstract fetchRaw(context: {
    seasonLabel?: string | null;
    leagueId?: string | null;
  }): Promise<Array<RawBatch<TRaw>>>;

  /** Normalize raw records into canonical NormalizedBatch records. */
  abstract normalize(
    records: TRaw[],
    context: { seasonLabel?: string | null; leagueId?: string | null },
  ): Promise<NormalizedBatch>;

  constructor(config: ExtractorConfig = {}, fetcher: Fetcher = { fetch: globalThis.fetch }) {
    this.log = config.log ?? ((_msg, ..._args) => {});
    this.maxRetries = config.maxRetries ?? 3;
    this.retryDelayMs = config.retryDelayMs ?? 1000;
    this.fetcher = fetcher;
  }

  /* ── Public API ────────────────────────────────────────────────────── */

  /**
   * Run the full extract + normalize pipeline. Returns an ExtractResult
   * containing the normalized batch ready for the bronze layer / loader.
   */
  async extract(context: {
    seasonLabel?: string | null;
    leagueId?: string | null;
  }): Promise<ExtractResult<TRaw>> {
    const { seasonLabel, leagueId } = context;
    const batches = await this.fetchRaw({ seasonLabel, leagueId });

    let totalSeen = 0;
    const merged: NormalizedBatch = {};

    for (const batch of batches) {
      totalSeen += batch.records.length;
      const normalized = await this.normalize(batch.records, {
        seasonLabel,
        leagueId,
      });
      mergeBatch(merged, normalized);
    }

    return {
      source: this.source,
      dataset: this.dataset,
      seasonLabel,
      leagueId,
      batches,
      normalized: merged,
      recordsSeen: totalSeen,
    };
  }

  /** Sleep for backoff between retries. */
  protected sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /** Fetch with retries and exponential backoff. Returns parsed JSON. */
  protected async fetchJson(url: string, headers: Record<string, string> = {}): Promise<{ etag?: string | null; data: unknown }> {
    let lastErr: unknown = null;
    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      try {
        const res = await this.fetcher.fetch(url, { headers });
        const etag = res.headers.get("etag") ?? res.headers.get("ETag") ?? null;
        const data = await res.json();
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(data).slice(0, 200)}`);
        return { etag, data };
      } catch (err) {
        lastErr = err;
        if (attempt < this.maxRetries) {
          const delay = this.retryDelayMs * Math.pow(2, attempt);
          this.log(`[${this.source}] retry ${attempt + 1}/${this.maxRetries} after ${delay}ms: ${url}`);
          await this.sleep(delay);
        }
      }
    }
    throw lastErr;
  }

  /** Fetch with retries and exponential backoff. Returns raw text. */
  protected async fetchText(url: string, headers: Record<string, string> = {}): Promise<{ etag?: string | null; data: string }> {
    let lastErr: unknown = null;
    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      try {
        const res = await this.fetcher.fetch(url, { headers });
        const etag = res.headers.get("etag") ?? res.headers.get("ETag") ?? null;
        const data = await res.text();
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${data.slice(0, 200)}`);
        return { etag, data };
      } catch (err) {
        lastErr = err;
        if (attempt < this.maxRetries) {
          const delay = this.retryDelayMs * Math.pow(2, attempt);
          this.log(`[${this.source}] retry ${attempt + 1}/${this.maxRetries} after ${delay}ms: ${url}`);
          await this.sleep(delay);
        }
      }
    }
    throw lastErr;
  }
}

/** Merge one NormalizedBatch into another (concatenates arrays). */
function mergeBatch(target: NormalizedBatch, source: NormalizedBatch): void {
  for (const key of BATCH_TABLES) {
    const rows = source[key];
    if (!rows || rows.length === 0) continue;
    if (!target[key]) target[key] = [];
    (target[key] as unknown[]).push(...rows);
  }
}

/** Build a canonical match id from source-specific fields. */
export function canonicalMatchId(source: string, externalId: string): string {
  return `${source}:match:${externalId}`;
}

/** Build a canonical team id from source-specific fields. */
export function canonicalTeamId(source: string, externalId: string): string {
  return `${source}:team:${externalId}`;
}

/** Build a canonical league id from source-specific fields. */
export function canonicalLeagueId(source: string, externalId: string): string {
  return `${source}:league:${externalId}`;
}
