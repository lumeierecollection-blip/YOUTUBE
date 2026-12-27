#!/usr/bin/env node
// Slot deadline check (for the PROPOSED schedule, seven-schedule.yml.proposed; nothing runs it on a timer yet).
// Run with cwd = a seven-data checkout:  node slot_check.mjs [--now <ISO time>] [--dry-run]
// For every channel slot that should be private-and-ready by now but is not yet released (ready_by <= now < release + 1 h),
// it looks for the slot's review record (review/<date>/<channel>/<kind>.json). If there is none, it writes a slip record
// slips/<date>/<channel>/<kind>.json (calendar.json slip rule: the slot is skipped, not filled late). It renders, uploads and
// publishes nothing. Existing slip records are left alone.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { CALENDAR, releaseUtc, readyByUtc, isLongDayFor, nextSlot } from "./lib/slots.mjs";

const args = process.argv.slice(2);
const now = args.includes("--now") ? new Date(args[args.indexOf("--now") + 1]) : new Date();
const dry = args.includes("--dry-run");
const day = (n) => new Date(now.getTime() + n * 864e5).toISOString().slice(0, 10);
const due = [];
for (const date of [day(-1), day(0), day(1), day(2)]) {
  for (const channel of CALENDAR.channels) {
    const slots = [{ date, kind: "morning" }, { date, kind: "evening" }, ...(isLongDayFor(channel, date) ? [{ date, kind: "long" }] : [])];
    for (const slot of slots) {
      const rb = readyByUtc(slot), rel = releaseUtc(slot);
      if (rb <= now && now < new Date(rel.getTime() + 3600e3)) due.push({ channel, slot, ready_by: rb.toISOString(), release: rel.toISOString() });
    }
  }
}
const out = [];
for (const d of due) {
  const p = `${d.slot.date}/${d.channel}/${d.slot.kind}.json`;
  if (existsSync(`review/${p}`)) { out.push({ ...d, state: "ready" }); continue; }
  if (existsSync(`slips/${p}`)) { out.push({ ...d, state: "slip already recorded" }); continue; }
  out.push({ ...d, state: dry ? "would record slip" : "slip recorded" });
  if (!dry) {
    mkdirSync(dirname(`slips/${p}`), { recursive: true });
    writeFileSync(`slips/${p}`, JSON.stringify({ schema_version: 1, channel: d.channel, slot: d.slot, ready_by_utc: d.ready_by, release_utc: d.release,
      reason: "no review package (private upload) by the slot's ready-by time", rule: CALENDAR.longform.slip_rule,
      slipped_to: nextSlot(d.channel, d.slot), checked_at: now.toISOString() }, null, 1) + "\n");
  }
}
console.log(JSON.stringify({ now: now.toISOString(), checked: out.length, slots: out.map((o) => `${o.slot.date} ${o.slot.kind} ${o.channel}: ${o.state}`) }, null, 1));
