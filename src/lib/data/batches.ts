/**
 * Skill 1 — Sports Data Engineering & Backfill
 *
 * Canonical normalized batch types. Every extractor produces a
 * NormalizedBatch whose keys map to database tables. A loader then
 * inserts these rows into the appropriate tables.
 */

export interface NormalizedBatch {
  teams?: Array<Record<string, unknown>>;
  leagues?: Array<Record<string, unknown>>;
  seasons?: Array<Record<string, unknown>>;
  matches?: Array<Record<string, unknown>>;
  match_events?: Array<Record<string, unknown>>;
  lineups?: Array<Record<string, unknown>>;
  odds_snapshots?: Array<Record<string, unknown>>;
  betting_markets?: Array<Record<string, unknown>>;
  team_strength?: Array<Record<string, unknown>>;
  league_tables?: Array<Record<string, unknown>>;
  entity_resolution?: Array<Record<string, unknown>>;
}

/** Keys of NormalizedBatch that correspond to database tables. */
export type BatchTable = keyof NormalizedBatch;

export const BATCH_TABLES: BatchTable[] = [
  "teams",
  "leagues",
  "seasons",
  "matches",
  "match_events",
  "lineups",
  "odds_snapshots",
  "betting_markets",
  "team_strength",
  "league_tables",
  "entity_resolution",
];
