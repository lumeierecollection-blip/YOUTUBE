#!/usr/bin/env node
/**
 * Validator for hand-entered YouTube Studio "viewed vs swiped away" figures for Shorts.
 *
 *   node scripts/analytics/studio-swipe-away.mjs [data/analytics/studio-swipe-away.json]
 *
 * The YouTube Analytics API does not return this figure, so nothing here fetches, estimates or derives it. The owner reads it in
 * Studio about 48 hours after a Short goes public and types it into the file. This script only checks the entries are well formed.
 * Process: docs/analytics/STUDIO-SWIPE-AWAY.md.
 */
import { readFileSync } from "node:fs";

const HOURS_MIN = 40, HOURS_MAX = 72;

/** Returns { errors, warnings } for a parsed file body. */
export function validate(body) {
  const errors = [], warnings = [];
  if (!body || !Array.isArray(body.entries)) return { errors: ["file must be an object with an `entries` array"], warnings };
  const seen = new Set();
  body.entries.forEach((e, i) => {
    const at = `entries[${i}]${e?.video_id ? ` (${e.video_id})` : ""}`;
    if (!e || typeof e !== "object") { errors.push(`${at}: not an object`); return; }
    if (!/^[\w-]{11}$/.test(e.video_id || "")) errors.push(`${at}: video_id must be an 11 character YouTube id`);
    if (seen.has(e.video_id)) errors.push(`${at}: duplicate video_id; one reading per video`);
    seen.add(e.video_id);
    if (e.source !== "youtube-studio") errors.push(`${at}: source must be "youtube-studio"; figures from any other origin are refused`);
    for (const k of ["viewed_pct", "swiped_away_pct"]) if (typeof e[k] !== "number" || e[k] < 0 || e[k] > 100) errors.push(`${at}: ${k} must be a number from 0 to 100 read from Studio`);
    if (typeof e.viewed_pct === "number" && typeof e.swiped_away_pct === "number" && Math.abs(e.viewed_pct + e.swiped_away_pct - 100) > 0.6) errors.push(`${at}: viewed_pct + swiped_away_pct must be 100 (within 0.6 for rounding); got ${e.viewed_pct + e.swiped_away_pct}`);
    const pub = Date.parse(e.public_at), rec = Date.parse(e.recorded_at);
    if (Number.isNaN(pub) || Number.isNaN(rec)) errors.push(`${at}: public_at and recorded_at must be ISO timestamps`);
    else {
      const h = (rec - pub) / 3600000;
      if (h < 0) errors.push(`${at}: recorded_at is before public_at`);
      else if (h < HOURS_MIN || h > HOURS_MAX) warnings.push(`${at}: recorded ${h.toFixed(0)} h after going public; the process asks for about 48 h (${HOURS_MIN} to ${HOURS_MAX} h), so this is not comparable with the others`);
    }
  });
  return { errors, warnings };
}

if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("scripts/analytics/studio-swipe-away.mjs")) {
  const file = process.argv[2] || "data/analytics/studio-swipe-away.json";
  const { errors, warnings } = validate(JSON.parse(readFileSync(file, "utf8")));
  for (const w of warnings) console.log(`warning: ${w}`);
  for (const e of errors) console.error(`error: ${e}`);
  console.log(errors.length ? `${errors.length} error(s)` : "ok");
  process.exit(errors.length ? 1 : 0);
}
