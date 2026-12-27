#!/usr/bin/env node
// Write the outcome of one make run into a seven-data checkout (cwd), from the stage reports in <checks-dir>.
//   node records.mjs <checks-dir> <request.json> <run_id> <run_url>
// Outcomes:
//   uploaded_private  -> <root>review/<date>/<channel>/<kind>.json   (review package record; awaits the owner's approval)
//   sealed_no_upload  -> same path (channel has no upload login, e.g. Gray Matter; reason recorded)
//   failed            -> <root>failures/<date>/<channel>/<kind>-<run_id>.json (stage, reason, slip target); nothing was uploaded
// Every outcome is appended to <root>topics/<channel>.json (per-channel topic log). <root> is "test/" for test requests.
// Media never goes here: video, contact sheet and thumbnails are only inside the sealed bundle (make/...tar.enc).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { slotTiming, nextSlot } from "./lib/slots.mjs";

const [checksDir, reqPath, runId, runUrl] = process.argv.slice(2);
const rd = (n) => { const p = join(checksDir, `${n}.json`); return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null; };
const req = JSON.parse(readFileSync(reqPath, "utf8"));
const stages = { request: rd("request"), duplicate_slot: rd("slot"), script: rd("script"), route: rd("route"), qc: rd("qc"), seal: rd("seal"), upload: rd("upload") };
const root = req.test ? "test/" : "";
const now = new Date();
const uploadEnabled = stages.request?.upload_enabled === true;

// The first stage that did not pass, in pipeline order. A missing stage after a failure is simply "not reached".
const order = ["request", "duplicate_slot", "script", "route", "qc", "seal", ...(uploadEnabled ? ["upload"] : [])];
let failedStage = null;
for (const s of order) { if (!stages[s] || stages[s].pass !== true) { failedStage = s; break; } }
const reasonOf = (s) => { const r = stages[s]; if (!r) return "stage not reached (an earlier step or the runner failed; see the run log)";
  return r.reason || (r.errors && r.errors.join("; ")) || "did not pass"; };

let timing; try { timing = slotTiming(req.channel, req.slot, now); } catch (e) { timing = { error: String(e.message) }; }
const safeNext = () => { try { return nextSlot(req.channel, req.slot); } catch { return null; } };
const status = failedStage ? "failed" : uploadEnabled ? "uploaded_private" : "sealed_no_upload";
const up = stages.upload || {};
const summary = {
  request: stages.request && { pass: stages.request.pass, warnings: stages.request.warnings, errors: stages.request.errors },
  script: stages.script && { pass: stages.script.pass, words: stages.script.words, estimated_seconds: stages.script.estimated_seconds,
    wpm: stages.script.wpm, wpm_source: stages.script.wpm_source, errors: stages.script.errors, warnings: stages.script.warnings },
  route: stages.route && { pass: stages.route.pass, route: stages.route.route, reason: stages.route.reason || null,
    tools_ref: stages.route.route_report?.tools_ref || null },
  qc: stages.qc && { pass: stages.qc.pass, duration_s: stages.qc.duration_s, technical: stages.qc.technical, visual_clean: stages.qc.visual_clean,
    audio_subjective: stages.qc.audio_subjective },
};
const record = {
  schema_version: 1, status, request_id: req.request_id, channel: req.channel, format: req.format, slot: req.slot, timing,
  topic_id: req.topic_id, topic: req.topic, title: up.title || req.upload?.title || null, test: Boolean(req.test),
  ...(status === "failed" ? {
    failed_stage: failedStage, reason: reasonOf(failedStage), uploaded: false,
    slip: { rule: "calendar.json slip_rule: not released for this slot; moves to the channel's next slot", slipped_to: safeNext() },
    ...(up.existing_video_id ? { existing_video_id: up.existing_video_id } : {}),
  } : {
    video: uploadEnabled ? { video_id: up.video_id, url: up.url, channel: up.channel, privacy_verified: up.read_back?.privacy,
      publish_at: up.read_back?.publish_at ?? null, thumbnail: up.thumbnail, uploaded_at: up.uploaded_at }
      : { uploaded: false, reason: stages.request?.upload_skip_reason },
    approval: req.test ? { state: "never: test video (seven-approve.yml refuses test records)" } : uploadEnabled
      ? { state: "awaiting owner", how: "commit seven-approvals/<video_id>.json on an approve/** branch only after the owner's explicit yes for this video (seven-approve.yml)",
          release: req.format === "short" ? "public on approval" : `publishAt ${timing.release_utc}` }
      : { state: "not possible", why: "no upload" },
  }),
  checks: summary,
  sources: req.sources ?? [],
  sealed_bundle: stages.seal?.pass ? { path: stages.seal.path, files: `${stages.seal.name}.tar.enc + ${stages.seal.name}.key.enc`,
    contact_sheet: "sheet.jpg inside the bundle", open_with: "bash platform/seven/unseal.sh <owner private.pem> <dir> <name> <dest>" } : null,
  run: { id: runId, url: runUrl }, recorded_at: now.toISOString(),
};

const rel = status === "failed"
  ? `${root}failures/${req.slot.date}/${req.channel}/${req.slot.kind}-${runId}.json`
  : `${root}review/${req.slot.date}/${req.channel}/${req.slot.kind}.json`;
mkdirSync(dirname(rel), { recursive: true });
writeFileSync(rel, JSON.stringify(record, null, 1) + "\n");

const logPath = `${root}topics/${req.channel}.json`;
mkdirSync(dirname(logPath), { recursive: true });
const log = existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : { channel: req.channel, entries: [] };
log.entries.push({ topic_id: req.topic_id, topic: req.topic, title: record.title, request_id: req.request_id, slot: req.slot, status,
  ...(record.video?.video_id ? { video_id: record.video.video_id } : {}), ...(failedStage ? { failed_stage: failedStage } : {}),
  record: rel, run_id: runId, recorded_at: record.recorded_at, test: Boolean(req.test) });
log.updated_at = record.recorded_at;
writeFileSync(logPath, JSON.stringify(log, null, 1) + "\n");
console.log(`records: ${status}${failedStage ? ` at ${failedStage}` : ""} -> ${rel}; topic log ${logPath}`);
