// Slot arithmetic for the seven-channel calendar (platform/seven/calendar.json).
// A slot is { date: "YYYY-MM-DD" (SAST calendar date), kind: "morning" | "evening" | "long" }.
// South Africa (Africa/Johannesburg) is UTC+2 all year, so every release falls on the same UTC date:
//   morning 07:00 SAST = 05:00 UTC, evening 18:00 SAST = 16:00 UTC, long-form 22:00 SAST = 20:00 UTC.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const CALENDAR = JSON.parse(readFileSync(join(HERE, "..", "..", "calendar.json"), "utf8"));
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export function releaseUtc(slot) {
  const hhmm =
    slot.kind === "long" ? CALENDAR.longform.release_utc
      : (CALENDAR.shorts.slots.find((s) => s.name === slot.kind) || {}).release_utc;
  if (!hhmm || !/^\d{4}-\d{2}-\d{2}$/.test(slot.date)) throw new Error(`bad slot ${JSON.stringify(slot)}`);
  const d = new Date(`${slot.date}T${hhmm}:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== slot.date) throw new Error(`bad slot date ${slot.date}`);
  return d;
}

// Shorts: private and ready lead_time_hours (12) before release. Long-form: private upload 24 h before release
// (calendar.longform.stages_before_release_hours.private_upload).
export function readyByUtc(slot) {
  const h = slot.kind === "long" ? CALENDAR.longform.stages_before_release_hours.private_upload : CALENDAR.shorts.lead_time_hours;
  return new Date(releaseUtc(slot).getTime() - h * 3600e3);
}

export function weekday(date) {
  return DAYS[new Date(`${date}T12:00:00Z`).getUTCDay()];
}

export function isLongDayFor(channel, date) {
  return (CALENDAR.longform.weekly[weekday(date)] || []).includes(channel);
}

function addDays(date, n) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// The channel's next slot of the same format (slip rule: a late or failed video moves there; it is never released early or late).
export function nextSlot(channel, slot) {
  if (slot.kind === "morning") return { date: slot.date, kind: "evening" };
  if (slot.kind === "evening") return { date: addDays(slot.date, 1), kind: "morning" };
  for (let i = 1; i <= 7; i++) {
    const d = addDays(slot.date, i);
    if (isLongDayFor(channel, d)) return { date: d, kind: "long" };
  }
  throw new Error(`${channel} has no long-form day in calendar.json`);
}

export function slotTiming(channel, slot, now = new Date()) {
  const release = releaseUtc(slot), readyBy = readyByUtc(slot);
  const late = now.getTime() > readyBy.getTime();
  return {
    release_utc: release.toISOString(),
    release_sast: new Date(release.getTime() + CALENDAR.utc_offset_hours * 3600e3).toISOString().replace("Z", "+02:00").replace(".000", ""),
    ready_by_utc: readyBy.toISOString(),
    checked_at_utc: now.toISOString(),
    on_time: !late,
    ...(late ? { slipped: true, slipped_to: nextSlot(channel, slot), slip_reason: "not private and ready by the slot's ready-by time (calendar.json slip rule)" } : {}),
  };
}
