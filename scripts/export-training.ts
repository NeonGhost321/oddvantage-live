#!/usr/bin/env node
/**
 * Skill 2 — Deep Learning for Sports Prediction
 *
 * Training data export: produces CSV + JSON files consumable by Python
 * (TensorFlow / PyTorch) for model training.
 *
 * Usage:
 *   npx tsx scripts/export-training.ts --sport Football --limit 5000 --out data/ml/football-1x2
 *
 * Env:
 *   DATABASE_URL — if set, uses Neon; otherwise the local PGLite fallback.
 */

import { readdirSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { getSqlNode } from "./lib/db-node";
import {
  exportTrainingData,
  vocabularyToJson,
} from "@/lib/ml/features";
import {
  createTabTransformerConfig,
  configToJson,
  defaultTrainingConfig,
  planTrainingExport,
} from "@/lib/ml/architectures";
import type { Sport } from "@/lib/ml/types";

const args = process.argv.slice(2);
const parsed: Record<string, string> = {};
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a.startsWith("--") && a.includes("=")) {
    const [k, ...v] = a.split("=");
    parsed[k.replace(/^--/, "")] = v.join("=");
  } else if (a.startsWith("--") && i + 1 < args.length && !args[i + 1].startsWith("--")) {
    parsed[a.replace(/^--/, "")] = args[i + 1];
    i += 1;
  }
}

async function main() {
  const sql = await getSqlNode();

  if (!sql) {
    console.error(
      "[export] no database available. Set DATABASE_URL (Neon) or run in an environment with PGLite.",
    );
    console.error(
      "[export] Alternatively, ingest data first and use bronze JSON directly.",
    );
    process.exit(1);
  }

  const sport = (parsed.sport ?? "Football") as Sport;
  const limit = parsed.limit ? parseInt(parsed.limit, 10) : undefined;
  const outDir = parsed.out ?? `data/ml/${sport.toLowerCase()}-1x2`;

  mkdirSync(outDir, { recursive: true });

  console.log(`[export] sport=${sport} limit=${limit ?? "all"} out=${outDir}`);

  const { examples, vocabulary, continuousStats } = await exportTrainingData(
    sql as unknown as import("@/lib/db").Sql,
    sport,
    { limit, includeMarket: true },
  );

  if (examples.length === 0) {
    console.error("[export] no training examples found — ingest data first.");
    process.exit(1);
  }

  console.log(`[export] ${examples.length} examples, ${vocabulary.numTeams} teams, ${vocabulary.numLeagues} leagues`);

  // --- Write vocabulary ---
  writeFileSync(join(outDir, "vocabulary.json"), vocabularyToJson(vocabulary));
  console.log(`[export] vocabulary written`);

  // --- Write continuous stats ---
  writeFileSync(
    join(outDir, "continuous-stats.json"),
    JSON.stringify(continuousStats, null, 2),
  );
  console.log(`[export] continuous stats written (${Object.keys(continuousStats).length} features)`);

  // --- Determine feature columns ---
  const continuousKeys = Object.keys(continuousStats);
  const categoricalKeys = Object.keys(examples[0].categorical);

  // --- Write features CSV ---
  const featureHeader = [
    "match_id",
    "league_id",
    "season_id",
    "kickoff_utc",
    "home_team_id",
    "away_team_id",
    ...categoricalKeys,
    ...continuousKeys,
  ];
  const lines: string[] = [featureHeader.join(",")];

  for (const ex of examples) {
    const row: string[] = [
      ex.matchId,
      ex.leagueId,
      ex.seasonId,
      ex.kickoffUtc,
      ex.homeTeamId,
      ex.awayTeamId,
      ...categoricalKeys.map((k) => String(ex.categorical[k])),
      ...continuousKeys.map((k) => String(ex.continuous[k])),
    ];
    lines.push(row.join(","));
  }

  writeFileSync(join(outDir, "features.csv"), lines.join("\n"));
  console.log(`[export] features.csv written (${lines.length - 1} rows)`);

  // --- Write targets CSV ---
  const targetHeader = ["match_id", "target"];
  const targetLines: string[] = [targetHeader.join(",")];
  for (const ex of examples) {
    targetLines.push(`${ex.matchId},${ex.target}`);
  }
  writeFileSync(join(outDir, "targets.csv"), targetLines.join("\n"));
  console.log(`[export] targets.csv written (${targetLines.length - 1} rows)`);

  // --- Write model config ---
  const categoricalDims: Record<string, number> = {};
  for (const k of categoricalKeys) {
    categoricalDims[k] =
      k === "team_home" || k === "team_away"
        ? vocabulary.numTeams
        : k === "league"
          ? vocabulary.numLeagues
          : 1;
  }

  const modelConfig = createTabTransformerConfig(
    categoricalDims,
    continuousKeys,
    sport,
  );
  writeFileSync(join(outDir, "model-config.json"), configToJson(modelConfig));
  console.log(`[export] model-config.json written`);

  // --- Write training run config ---
  const trainingConfig = defaultTrainingConfig(modelConfig);
  writeFileSync(
    join(outDir, "training-config.json"),
    JSON.stringify(trainingConfig, null, 2),
  );
  console.log(`[export] training-config.json written`);

  // --- Write export plan ---
  const plan = planTrainingExport(outDir, modelConfig);
  writeFileSync(
    join(outDir, "export-plan.json"),
    JSON.stringify(plan, null, 2),
  );
  console.log(`[export] export-plan.json written`);

  console.log(`[export] done — all files in ${outDir}/`);
  console.log(`[export] Next: train with Python (see docs/ml-training.md)`);
}

main().catch((err) => {
  console.error("[export] fatal:", err?.message || err);
  process.exit(1);
});
