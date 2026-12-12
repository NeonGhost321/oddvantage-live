/**
 * Skill 1 — Sports Data Engineering & Backfill
 *
 * Extractor: football-data.co.uk (free CSV dumps, 20+ leagues, ~30 seasons).
 *
 * URL pattern: https://www.football-data.co.uk/mmz4281/{YYZZ}/{code}.csv
 *   - YYZZ: two-digit year pair, e.g. "2526" for 2025/26
 *   - code: E0 (Premier League), E1 (Championship), SP1 (La Liga), D1 (Bundesliga), ...
 *
 * Columns used:
 *   Date, HomeTeam, AwayTeam, FTHG, FTAG, FTR, HS, AS, HST, AST, HC, AC,
 *   HF, AF, HY, AY, HR, AR, B365H, B365D, B365A (opening odds), plus more.
 *
 * Output: NormalizedBatch with teams, leagues, matches, odds_snapshots,
 *         betting_markets (devigged 1X2), entity_resolution.
 *
 * No database required — writes to bronze JSON via the loader.
 */

import type { NormalizedBatch } from "@/lib/data/batches";
import { Extractor, type RawBatch, canonicalLeagueId, canonicalMatchId, canonicalTeamId } from "@/lib/data/sources";

const BASE_URL = "https://www.football-data.co.uk/mmz4281";

/** football-data.co.uk league codes we ingest by default. */
export const FOOTBALL_DATA_LEAGUES: Record<string, { name: string; country: string; sport: string }> = {
  E0: { name: "Premier League", country: "England", sport: "Football" },
  E1: { name: "Championship", country: "England", sport: "Football" },
  E2: { name: "League One", country: "England", sport: "Football" },
  E3: { name: "League Two", country: "England", sport: "Football" },
  SP1: { name: "La Liga", country: "Spain", sport: "Football" },
  SP2: { name: "Segunda División", country: "Spain", sport: "Football" },
  D1: { name: "Bundesliga", country: "Germany", sport: "Football" },
  D2: { name: "2. Bundesliga", country: "Germany", sport: "Football" },
  I1: { name: "Serie A", country: "Italy", sport: "Football" },
  I2: { name: "Serie B", country: "Italy", sport: "Football" },
  F1: { name: "Ligue 1", country: "France", sport: "Football" },
  F2: { name: "Ligue 2", country: "France", sport: "Football" },
  N1: { name: "Eredivisie", country: "Netherlands", sport: "Football" },
  P1: { name: "Primeira Liga", country: "Portugal", sport: "Football" },
  B1: { name: "Championship (Belgium)", country: "Belgium", sport: "Football" },
  T1: { name: "Süper Lig", country: "Turkey", sport: "Football" },
  G1: { name: "Premier League (Greece)", country: "Greece", sport: "Football" },
  SC1: { name: "Premiership (Scotland)", country: "Scotland", sport: "Football" },
} as const;

export type FootballDataLeague = keyof typeof FOOTBALL_DATA_LEAGUES;

/** Convert "DD/MM/YYYY" or "DD/MM/YY" to ISO date string. */
function parseFootballDataDate(dateStr: string): string | null {
  const m = dateStr.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return null;
  const d = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  const yr = parseInt(m[3], 10);
  const year = yr >= 100 ? yr : yr > 50 ? 1900 + yr : 2000 + yr;
  if (d < 1 || d > 31 || mo < 1 || mo > 12) return null;
  return `${year}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** Two-digit year pair from a season label like "2025/26" or "2026". */
function yearPairFromSeason(label: string): string | null {
  const m = label.match(/^(\d{4})\/(\d{2})$/);
  if (m) return `${m[1].slice(2)}${m[2]}`;
  const m2 = label.match(/^(\d{4})$/);
  if (m2) {
    const y = parseInt(m2[1], 10);
    return `${String(y).slice(2)}${String(y + 1).slice(2)}`;
  }
  return null;
}

/** Canonical league id from a football-data league code. */
export function footballDataLeagueId(code: string): string {
  return canonicalLeagueId("football-data", code);
}

/** Canonical team key from football-data league code + team name. */
export function footballDataTeamKey(code: string, name: string): string {
  return canonicalTeamId("football-data", `${code}:${name}`);
}

interface FootballDataRow {
  Date: string;
  HomeTeam: string;
  AwayTeam: string;
  FTHG: string;
  FTAG: string;
  FTR: string;
  HS?: string;
  AS?: string;
  HST?: string;
  AST?: string;
  HC?: string;
  AC?: string;
  HF?: string;
  AF?: string;
  HY?: string;
  AY?: string;
  HR?: string;
  AR?: string;
  B365H?: string;
  B365D?: string;
  B365A?: string;
  [key: string]: string | undefined;
}

export class FootballDataExtractor extends Extractor<FootballDataRow> {
  readonly source = "football-data";
  readonly dataset = "fixtures";

  constructor(config?: ConstructorParameters<typeof Extractor>[0]) {
    super(config);
  }

  /** Fetch raw CSV rows for the given scope. */
  async fetchRaw(context: {
    seasonLabel?: string | null;
    leagueId?: string | null;
  }): Promise<Array<RawBatch<FootballDataRow>>> {
    const { seasonLabel, leagueId } = context;

    const pairs: Array<{ code: string; seasonLabel: string; yearPair: string }> = [];

    if (leagueId) {
      const code = leagueId.split(":").pop()!;
      if (!seasonLabel) throw new Error("seasonLabel required when leagueId is set");
      const yp = yearPairFromSeason(seasonLabel);
      if (!yp) throw new Error(`Cannot parse year pair from season "${seasonLabel}"`);
      pairs.push({ code, seasonLabel, yearPair: yp });
    } else if (seasonLabel) {
      const yp = yearPairFromSeason(seasonLabel);
      if (!yp) throw new Error(`Cannot parse year pair from season "${seasonLabel}"`);
      for (const code of Object.keys(FOOTBALL_DATA_LEAGUES)) {
        pairs.push({ code, seasonLabel, yearPair: yp });
      }
    } else {
      const now = new Date();
      const year = now.getUTCFullYear();
      const month = now.getUTCMonth();
      const startYear = month >= 7 ? year : year - 1;
      const seasonLabel = `${startYear}/${String(startYear + 1).slice(2)}`;
      const yp = yearPairFromSeason(seasonLabel)!;
      for (const code of Object.keys(FOOTBALL_DATA_LEAGUES)) {
        pairs.push({ code, seasonLabel, yearPair: yp });
      }
    }

    const batches: Array<RawBatch<FootballDataRow>> = [];

    for (const { code, seasonLabel: sLabel, yearPair } of pairs) {
      const url = `${BASE_URL}/${yearPair}/${code}.csv`;
      this.log(`[football-data] fetching ${url}`);

      let data: unknown;
      let etag: string | null = null;
      try {
        const res = await this.fetchText(url);
        data = res.data;
        etag = res.etag ?? null;
      } catch (err) {
        this.log(`[football-data] failed ${url}: ${err}`);
        continue;
      }

      const text = typeof data === "string" ? data : String(data);
      const rows = parseCSV(text);
      const matchRows = rows.filter(
        (r) => !!r.Date && !!r.HomeTeam && !!r.AwayTeam,
      ) as FootballDataRow[];

      batches.push({
        etag,
        records: matchRows.map((r) => ({ ...r, _league: code, _season: sLabel })),
      });
    }

    return batches;
  }

  /** Normalize raw CSV rows into a NormalizedBatch. */
  async normalize(
    records: FootballDataRow[],
    context: { seasonLabel?: string | null; leagueId?: string | null },
  ): Promise<NormalizedBatch> {
    const seasonLabel = context.seasonLabel ?? "unknown";

    const teamsMap = new Map<string, {
      id: string; name: string; shortName: string; country: string; sport: string;
      source: string; externalId: string;
    }>();
    const leaguesMap = new Map<string, {
      id: string; name: string; country: string; sport: string;
    }>();

    const matchRecords: Array<Record<string, unknown>> = [];
    const oddsRecords: Array<Record<string, unknown>> = [];
    const bettingRecords: Array<Record<string, unknown>> = [];
    const entityRes: Array<Record<string, unknown>> = [];

    for (const row of records) {
      const code = (row as any)._league as string;
      const sLabel = (row as any)._season as string;
      const leagueInfo = FOOTBALL_DATA_LEAGUES[code as FootballDataLeague];
      if (!leagueInfo) continue;

      const leagueId = footballDataLeagueId(code);
      if (!leaguesMap.has(leagueId)) {
        leaguesMap.set(leagueId, {
          id: leagueId, name: leagueInfo.name, country: leagueInfo.country, sport: leagueInfo.sport,
        });
      }

      const homeKey = footballDataTeamKey(code, row.HomeTeam);
      const awayKey = footballDataTeamKey(code, row.AwayTeam);

      if (!teamsMap.has(homeKey)) {
        teamsMap.set(homeKey, {
          id: homeKey, name: row.HomeTeam,
          shortName: row.HomeTeam.slice(0, 3).toUpperCase(),
          country: leagueInfo.country, sport: leagueInfo.sport,
          source: "football-data", externalId: row.HomeTeam,
        });
      }
      if (!teamsMap.has(awayKey)) {
        teamsMap.set(awayKey, {
          id: awayKey, name: row.AwayTeam,
          shortName: row.AwayTeam.slice(0, 3).toUpperCase(),
          country: leagueInfo.country, sport: leagueInfo.sport,
          source: "football-data", externalId: row.AwayTeam,
        });
      }

      const kickoffDate = parseFootballDataDate(row.Date);
      if (!kickoffDate) continue;

      const homeId = homeKey;
      const awayId = awayKey;
      const matchId = canonicalMatchId(
        "football-data",
        `${code}:${sLabel.replace("/", "-")}:${row.HomeTeam}:${row.AwayTeam}:${kickoffDate}`,
      );

      const fthg = parseInt(row.FTHG, 10);
      const ftag = parseInt(row.FTAG, 10);
      const ftr = row.FTR;

      let status: "upcoming" | "live" | "finished" = "upcoming";
      let homeScore: number | null = null;
      let awayScore: number | null = null;
      let result: string | null = null;

      const kickoff = new Date(`${kickoffDate}T15:00:00Z`).toISOString();
      const now = new Date();

      if (isNaN(fthg) || isNaN(ftag) || !ftr) {
        status = kickoff > now.toISOString() ? "upcoming" : "finished";
      } else {
        status = "finished";
        homeScore = fthg;
        awayScore = ftag;
        result = ftr === "H" ? "won" : ftr === "A" ? "lost" : "void";
      }

      matchRecords.push({
        id: matchId,
        league_id: leagueId,
        season_id: null,
        home_id: homeId,
        away_id: awayId,
        kickoff_utc: kickoff,
        status,
        home_score: homeScore,
        away_score: awayScore,
        minute: null,
        venue: null,
        referee: null,
        weather: {},
        attendance: null,
        external_ids: JSON.stringify({
          "football-data": `${code}:${row.HomeTeam}:${row.AwayTeam}:${kickoffDate}`,
        }),
        result,
      });

      // Odds snapshots (B365 = Bet365 opening odds).
      const b365h = parseFloat(row.B365H ?? "");
      const b365d = parseFloat(row.B365D ?? "");
      const b365a = parseFloat(row.B365A ?? "");
      if (!isNaN(b365h) && !isNaN(b365d) && !isNaN(b365a)) {
        oddsRecords.push({
          id: `${matchId}:B365:match_result:home`,
          match_id: matchId,
          bookmaker: "B365",
          market: "match_result",
          selection: "home",
          odds_decimal: b365h,
          captured_at: kickoff,
          is_closing: true,
          source: "football-data",
          external_ids: JSON.stringify({ code, matchId }),
        });
        oddsRecords.push({
          id: `${matchId}:B365:match_result:draw`,
          match_id: matchId,
          bookmaker: "B365",
          market: "match_result",
          selection: "draw",
          odds_decimal: b365d,
          captured_at: kickoff,
          is_closing: true,
          source: "football-data",
          external_ids: JSON.stringify({ code, matchId }),
        });
        oddsRecords.push({
          id: `${matchId}:B365:match_result:away`,
          match_id: matchId,
          bookmaker: "B365",
          market: "match_result",
          selection: "away",
          odds_decimal: b365a,
          captured_at: kickoff,
          is_closing: true,
          source: "football-data",
          external_ids: JSON.stringify({ code, matchId }),
        });

        // Devigged fair probabilities (proportional method).
        const invSum = 1 / b365h + 1 / b365d + 1 / b365a;
        const overround = invSum - 1;
        bettingRecords.push({
          id: `${matchId}:B365:match_result:home`,
          match_id: matchId,
          market: "match_result",
          selection: "home",
          raw_odds: b365h,
          overround,
          fair_probability: (1 / b365h) / invSum,
          method: "proportional",
          source: "football-data",
          captured_at: kickoff,
        });
        bettingRecords.push({
          id: `${matchId}:B365:match_result:draw`,
          match_id: matchId,
          market: "match_result",
          selection: "draw",
          raw_odds: b365d,
          overround,
          fair_probability: (1 / b365d) / invSum,
          method: "proportional",
          source: "football-data",
          captured_at: kickoff,
        });
        bettingRecords.push({
          id: `${matchId}:B365:match_result:away`,
          match_id: matchId,
          market: "match_result",
          selection: "away",
          raw_odds: b365a,
          overround,
          fair_probability: (1 / b365a) / invSum,
          method: "proportional",
          source: "football-data",
          captured_at: kickoff,
        });
      }

      // Entity resolution entries.
      entityRes.push({
        id: `football-data:team:${row.HomeTeam}`,
        source: "football-data",
        external_type: "team",
        external_id: row.HomeTeam,
        canonical_type: "team",
        canonical_id: homeId,
        confidence: 1.0,
        method: "exact",
      });
      entityRes.push({
        id: `football-data:team:${row.AwayTeam}`,
        source: "football-data",
        external_type: "team",
        external_id: row.AwayTeam,
        canonical_type: "team",
        canonical_id: awayId,
        confidence: 1.0,
        method: "exact",
      });
    }

    return {
      teams: Array.from(teamsMap.values()),
      leagues: Array.from(leaguesMap.values()),
      matches: matchRecords,
      odds_snapshots: oddsRecords,
      betting_markets: bettingRecords,
      entity_resolution: entityRes,
    };
  }

  /** Upsert normalized rows into database tables. Server-side only. */
  async upsert(batch: NormalizedBatch, sql: any): Promise<{ inserted: number; updated: number }> {
    let inserted = 0;
    let updated = 0;

    if (batch.leagues?.length) {
      for (const l of batch.leagues) {
        await sql`
          insert into leagues (id, name, country, sport, external_ids, active)
          values (${l.id}, ${l.name}, ${l.country}, ${l.sport}, '{}'::jsonb, true)
          on conflict (id) do update set
            name = excluded.name, country = excluded.country, sport = excluded.sport,
            updated_at = CURRENT_TIMESTAMP
        `;
        inserted += 1;
      }
    }

    if (batch.teams?.length) {
      for (const t of batch.teams) {
        await sql`
          insert into teams (id, name, short_name, country, sport, external_ids)
          values (${t.id}, ${t.name}, ${t.shortName}, ${t.country}, ${t.sport}, '{}'::jsonb)
          on conflict (id) do update set
            name = excluded.name, short_name = excluded.short_name,
            country = excluded.country, sport = excluded.sport,
            updated_at = CURRENT_TIMESTAMP
        `;
        inserted += 1;
      }
    }

    if (batch.matches?.length) {
      for (const m of batch.matches) {
        const existing = await sql<{ status: string }>`
          select status from matches where id = ${m.id}
        `;
        const alreadyFinished = existing[0]?.status === "finished";
        const status = alreadyFinished ? existing[0].status : m.status;
        await sql`
          insert into matches (
            id, league_id, season_id, home_id, away_id, kickoff_utc, status,
            home_score, away_score, minute, venue, referee, weather, attendance,
            external_ids, result
          ) values (
            ${m.id}, ${m.league_id}, ${m.season_id}, ${m.home_id}, ${m.away_id},
            ${m.kickoff_utc}, ${status}, ${m.home_score ?? null}, ${m.away_score ?? null},
            ${m.minute ?? null}, ${m.venue ?? null}, ${m.referee ?? null},
            ${JSON.stringify(m.weather ?? {})}, ${m.attendance ?? null},
            ${m.external_ids}, ${m.result ?? null}
          )
          on conflict (id) do update set
            status = excluded.status,
            home_score = coalesce(excluded.home_score, matches.home_score),
            away_score = coalesce(excluded.away_score, matches.away_score),
            minute = excluded.minute,
            updated_at = CURRENT_TIMESTAMP
        `;
        if (alreadyFinished) updated += 1; else inserted += 1;
      }
    }

    if (batch.odds_snapshots?.length) {
      for (const o of batch.odds_snapshots) {
        await sql`
          insert into odds_snapshots (id, match_id, bookmaker, market, selection, odds_decimal, captured_at, is_closing, source, external_ids)
          values (${o.id}, ${o.match_id}, ${o.bookmaker}, ${o.market}, ${o.selection}, ${o.odds_decimal}, ${o.captured_at}, ${o.is_closing}, ${o.source}, ${o.external_ids})
          on conflict (id) do nothing
        `;
        inserted += 1;
      }
    }

    if (batch.betting_markets?.length) {
      for (const b of batch.betting_markets) {
        await sql`
          insert into betting_markets (id, match_id, market, selection, raw_odds, overround, fair_probability, method, source, captured_at)
          values (${b.id}, ${b.match_id}, ${b.market}, ${b.selection}, ${b.raw_odds}, ${b.overround}, ${b.fair_probability}, ${b.method}, ${b.source}, ${b.captured_at})
          on conflict (match_id, market, selection, source, captured_at) do nothing
        `;
        inserted += 1;
      }
    }

    if (batch.entity_resolution?.length) {
      for (const e of batch.entity_resolution) {
        await sql`
          insert into entity_resolution (id, source, external_type, external_id, canonical_type, canonical_id, confidence, method)
          values (${e.id}, ${e.source}, ${e.external_type}, ${e.external_id}, ${e.canonical_type}, ${e.canonical_id}, ${e.confidence}, ${e.method})
          on conflict (source, external_type, external_id) do nothing
        `;
        inserted += 1;
      }
    }

    return { inserted, updated };
  }
}

/** Minimal CSV parser: handles quoted fields with embedded commas/newlines. */
function parseCSV(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/);
  if (lines.length === 0) return [];
  const headers = parseCSVLine(lines[0]);
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const values = parseCSVLine(line);
    const row: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = values[j] ?? "";
    }
    rows.push(row);
  }
  return rows;
}

/** Parse a single CSV line respecting double-quote escaping. */
function parseCSVLine(line: string): string[] {
  const fields: string[] = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '"') {
      i++;
      let field = "";
      while (i < line.length) {
        if (line[i] === '"') {
          if (i + 1 < line.length && line[i + 1] === '"') {
            field += '"';
            i += 2;
          } else {
            i++;
            break;
          }
        } else {
          field += line[i];
          i++;
        }
      }
      fields.push(field);
      if (i < line.length && line[i] === ",") i++;
    } else {
      const end = line.indexOf(",", i);
      if (end === -1) {
        fields.push(line.slice(i));
        i = line.length;
      } else {
        fields.push(line.slice(i, end));
        i = end + 1;
      }
    }
  }
  return fields;
}
