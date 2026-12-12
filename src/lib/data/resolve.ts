/**
 * Skill 1 — Sports Data Engineering & Backfill
 *
 * Entity resolution: maps external source team/league/match ids to ODD-Vantage
 * canonical ids, with an audit trail in `entity_resolution`.
 *
 * Resolution order:
 *   1. exact match on a previously recorded external id
 *   2. fuzzy name match against known teams in the same league/sport
 *   3. manual override table (not implemented here — would be an admin UI)
 *
 * All functions are server-only (they write to `entity_resolution`).
 */

import type { Sql } from "@/lib/db";

/** A candidate match between an external entity and a canonical team. */
export interface TeamCandidate {
  canonicalId: string;
  name: string;
  shortName: string | null;
  country: string;
  sport: string;
  confidence: number; // 0..1
  method: "exact" | "fuzzy";
}

/** Result of resolving a single external team. */
export interface TeamResolution {
  externalSource: string;
  externalId: string;
  externalName: string;
  canonicalId: string;
  confidence: number;
  method: "exact" | "fuzzy";
}

/** Normalize a team name for comparison (lowercase, strip punctuation, common suffixes). */
export function normalizeTeamName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+(fc|afc|bfc|dfb|sc|sv|c\.f\.|f\.c\.)\b/g, "")
    .replace(/\s+(united|city|rangers|celtic|athletic|real|sporting)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Simple token-overlap similarity between two normalized names (0..1).
 * Good enough for first-pass fuzzy matching; manual review catches the rest.
 */
function nameSimilarity(a: string, b: string): number {
  const ta = new Set(a.split(" ").filter(Boolean));
  const tb = new Set(b.split(" ").filter(Boolean));
  if (ta.size === 0 || tb.size === 0) return 0;
  const intersection = [...ta].filter((x) => tb.has(x)).length;
  const union = new Set([...ta, ...tb]).size;
  return intersection / union;
}

/**
 * Resolve an external team to a canonical team id.
 *
 * 1. Look up `entity_resolution` for an exact external id match.
 * 2. If none, fuzzy-match the external name against canonical teams in the
 *    same sport/country.
 * 3. If confidence >= threshold, insert a resolution row and return the canonical id.
 * 4. Otherwise return null (caller should queue for manual review).
 */
export async function resolveTeam(
  sql: Sql,
  options: {
    source: string;
    externalId: string;
    externalName: string;
    sport: string;
    country?: string | null;
    fuzzyThreshold?: number;
  },
): Promise<TeamResolution | null> {
  const { source, externalId, externalName, sport, country = null, fuzzyThreshold = 0.85 } = options;

  // 1. Exact external id -> canonical mapping already recorded.
  const exact = await sql<{ canonical_id: string; confidence: number }>`
    select canonical_id, confidence from entity_resolution
    where source = ${source} and external_type = 'team' and external_id = ${externalId}
    limit 1
  `;
  if (exact[0]) {
    return {
      externalSource: source,
      externalId,
      externalName,
      canonicalId: exact[0].canonical_id,
      confidence: exact[0].confidence,
      method: "exact",
    };
  }

  // 2. Fuzzy match against canonical teams.
  const teams = await sql<{
    id: string;
    name: string;
    short_name: string | null;
    country: string;
  }>`
    select id, name, short_name, country from teams where sport = ${sport}
  `;

  const normExternal = normalizeTeamName(externalName);
  let best: TeamCandidate | null = null;

  for (const t of teams) {
    if (country && t.country !== country) continue;
    const simName = nameSimilarity(normExternal, normalizeTeamName(t.name));
    const simShort = t.short_name ? nameSimilarity(normExternal, normalizeTeamName(t.short_name)) : 0;
    const sim = Math.max(simName, simShort);
    if (sim >= fuzzyThreshold && (!best || sim > best.confidence)) {
      best = {
        canonicalId: t.id,
        name: t.name,
        shortName: t.short_name,
        country: t.country,
        sport,
        confidence: sim,
        method: "fuzzy",
      };
    }
  }

  if (!best) return null;

  // 3. Record the resolution (audit trail) and return.
  const resolutionId = `${source}:team:${externalId}`;
  await sql`
    insert into entity_resolution (
      id, source, external_type, external_id, canonical_type, canonical_id,
      confidence, method
    ) values (
      ${resolutionId}, ${source}, 'team', ${externalId}, 'team', ${best.canonicalId},
      ${best.confidence}, ${best.method}
    )
    on conflict (source, external_type, external_id) do update set
      canonical_id = excluded.canonical_id,
      confidence = excluded.confidence,
      method = excluded.method,
      resolved_at = CURRENT_TIMESTAMP
  `;

  return {
    externalSource: source,
    externalId,
    externalName,
    canonicalId: best.canonicalId,
    confidence: best.confidence,
    method: best.method,
  };
}

/**
 * Bulk-resolve many external teams at once. Returns resolutions and a list of
 * unresolved externals for manual review.
 */
export async function resolveTeamsBulk(
  sql: Sql,
  teams: Array<{ source: string; externalId: string; externalName: string; sport: string; country?: string | null }>,
  options: { fuzzyThreshold?: number } = {},
): Promise<{ resolutions: TeamResolution[]; unresolved: typeof teams }> {
  const resolutions: TeamResolution[] = [];
  const unresolved: typeof teams = [];

  for (const t of teams) {
    const r = await resolveTeam(sql, { ...t, fuzzyThreshold: options.fuzzyThreshold });
    if (r) resolutions.push(r);
    else unresolved.push(t);
  }

  return { resolutions, unresolved };
}

/**
 * Register a canonical team if it doesn't exist, returning its id.
 * Used when a fuzzy match isn't good enough but the team is known to exist
 * under a different external id in the same source.
 */
export async function ensureTeam(
  sql: Sql,
  options: {
    id: string;
    name: string;
    shortName: string;
    country: string;
    sport: string;
  },
): Promise<string> {
  const { id, name, shortName, country, sport } = options;
  await sql`
    insert into teams (id, name, short_name, country, sport, external_ids)
    values (${id}, ${name}, ${shortName}, ${country}, ${sport}, '{}'::jsonb)
    on conflict (id) do update set
      name = excluded.name,
      short_name = excluded.short_name,
      country = excluded.country,
      sport = excluded.sport,
      updated_at = CURRENT_TIMESTAMP
  `;
  return id;
}

/**
 * Link an external team id to a canonical team in external_ids.
 */
export async function linkExternalTeam(
  sql: Sql,
  options: {
    canonicalId: string;
    source: string;
    externalId: string;
  },
): Promise<void> {
  const { canonicalId, source, externalId } = options;
  await sql`
    update teams
    set external_ids = external_ids || jsonb_build_object(${source}, ${externalId}),
        updated_at = CURRENT_TIMESTAMP
    where id = ${canonicalId}
  `;
}
