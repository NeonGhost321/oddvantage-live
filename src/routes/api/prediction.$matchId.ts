/**
 * Skill 2 + 3 — Prediction API route.
 *
 * Serves model predictions for a specific match.
 *
 * Online (Vercel): Reads from the database (ml_predictions table) if available,
 * falls back to the static public/api/predictions.json file.
 * Offline (dev): Reads from public/api/predictions.json (PGLite has no predictions table yet).
 * GitHub Pages: Client-side fetches public/api/predictions.json directly.
 *
 * Route: /api/prediction/$matchId
 */

import { createServerFn } from "@tanstack/react-start";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import type { Sql } from "@/lib/db";

const PREDICTIONS_PATH = join(process.cwd(), "public", "api", "predictions.json");

let predictionsCache: Record<string, any> | null = null;

function loadPredictionsFromFile(): Record<string, any> {
  if (predictionsCache) return predictionsCache;
  if (existsSync(PREDICTIONS_PATH)) {
    predictionsCache = JSON.parse(readFileSync(PREDICTIONS_PATH, "utf8")) as Record<string, any>;
    return predictionsCache;
  }
  return {};
}

export const getPrediction = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const matchId =
      typeof input === "object" && input && "matchId" in input
        ? String((input as { matchId: unknown }).matchId)
        : "";
    if (!matchId) throw new Error("matchId is required");
    return { matchId };
  })
  .handler(async ({ data }) => {
    const { matchId } = data;

    // Try database first (online/Vercel)
    try {
      const sql = await (await import("@/lib/db")).getSql() as Sql;
      const rows = await sql.query<{
        match_id: string;
        home_win_prob: number;
        draw_prob: number;
        away_win_prob: number;
        confidence: number;
        predicted_at: string;
      }>(
        "SELECT match_id, home_win_prob, draw_prob, away_win_prob, confidence, predicted_at FROM ml_predictions WHERE match_id = $1",
        [matchId],
      );
      if (rows.length > 0) {
        const r = rows[0];
        return {
          matchId: r.match_id,
          probs: [r.home_win_prob, r.draw_prob, r.away_win_prob],
          confidence: r.confidence,
          predictedAt: r.predicted_at,
          source: "database",
        };
      }
    } catch {
      // DB not available — fall through to file
    }

    // Fall back to static predictions.json
    const predictions = loadPredictionsFromFile();
    const pred = predictions[matchId];
    if (pred) {
      return {
        matchId: pred.matchId,
        probs: pred.probs,
        confidence: pred.confidence,
        predictedAt: pred.createdAt,
        source: "static",
      };
    }

    throw new Error(`No prediction found for match ${matchId}`);
  });
