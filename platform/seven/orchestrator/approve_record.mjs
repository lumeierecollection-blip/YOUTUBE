#!/usr/bin/env node
// Write an approval outcome into a seven-data checkout (cwd): approvals/<date>/<channel>/<kind>.json (success) or
// approvals/failed/<date>/<channel>/<kind>-<run>.json, and append the result to topics/<channel>.json.
//   node approve_record.mjs <approval.json> <approve-out.json | -> <run_id> <run_url>
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
const [apPath, outPath, runId, runUrl] = process.argv.slice(2);
const ap = JSON.parse(readFileSync(apPath, "utf8"));
const out = outPath !== "-" && existsSync(outPath) ? JSON.parse(readFileSync(outPath, "utf8")) : { pass: false, reason: "approve step not reached; see run log" };
const now = new Date().toISOString();
const rec = { schema_version: 1, approval: ap, result: out, run: { id: runId, url: runUrl }, recorded_at: now };
const rel = out.pass ? `approvals/${ap.slot.date}/${ap.channel}/${ap.slot.kind}.json` : `approvals/failed/${ap.slot.date}/${ap.channel}/${ap.slot.kind}-${runId}.json`;
mkdirSync(dirname(rel), { recursive: true }); writeFileSync(rel, JSON.stringify(rec, null, 1) + "\n");
const lp = `topics/${ap.channel}.json`;
const log = existsSync(lp) ? JSON.parse(readFileSync(lp, "utf8")) : { channel: ap.channel, entries: [] };
log.entries.push({ request_id: ap.request_id, slot: ap.slot, video_id: ap.video_id, status: out.pass ? out.state : "approval_failed",
  ...(out.pass ? {} : { reason: out.reason }), record: rel, run_id: runId, recorded_at: now, test: false });
log.updated_at = now; mkdirSync(dirname(lp), { recursive: true }); writeFileSync(lp, JSON.stringify(log, null, 1) + "\n");
console.log(`approval record -> ${rel}`);
