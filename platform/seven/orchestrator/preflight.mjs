#!/usr/bin/env node
// Slot and topic guard, run before rendering, against the current seven-data branch.
//   node preflight.mjs <request.json> <existing-review-record.json | -> <topic-log.json | -> <report.json>
// Fails if this slot already has a review package (no second video for one slot; records are never deleted or overwritten here),
// or if the topic_id is already in the channel's topic log as uploaded/approved (no repeated topics).
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const [reqPath, reviewPath, topicPath, out] = process.argv.slice(2);
const req = JSON.parse(readFileSync(reqPath, "utf8"));
const errors = [];
if (reviewPath !== "-" && existsSync(reviewPath)) {
  const r = JSON.parse(readFileSync(reviewPath, "utf8"));
  errors.push(`slot ${req.slot.date} ${req.slot.kind} already has a review package for ${req.channel} (status ${r.status}, request ${r.request_id}); not made again`);
}
if (topicPath !== "-" && existsSync(topicPath)) {
  const log = JSON.parse(readFileSync(topicPath, "utf8"));
  const used = (log.entries || []).filter((e) => e.topic_id === req.topic_id && ["uploaded_private", "approved", "public", "scheduled"].includes(e.status));
  if (used.length) errors.push(`topic_id ${req.topic_id} is already in the ${req.channel} topic log (${used.map((e) => `${e.request_id}: ${e.status}`).join(", ")})`);
}
const rep = { stage: "duplicate_slot", pass: errors.length === 0, errors, reason: errors.join("; ") || null };
writeFileSync(out, JSON.stringify(rep, null, 1));
console.log(JSON.stringify(rep, null, 1));
process.exit(rep.pass ? 0 : 1);
