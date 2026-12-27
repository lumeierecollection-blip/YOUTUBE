// Run: node --test platform/seven/orchestrator/orchestrator.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { releaseUtc, readyByUtc, nextSlot, slotTiming, isLongDayFor } from "./lib/slots.mjs";
import { planApproval } from "./approve.mjs";

test("release times: 07:00 / 18:00 / 22:00 SAST = 05:00 / 16:00 / 20:00 UTC on the same date", () => {
  assert.equal(releaseUtc({ date: "2026-12-28", kind: "morning" }).toISOString(), "2026-12-28T05:00:00.000Z");
  assert.equal(releaseUtc({ date: "2026-12-28", kind: "evening" }).toISOString(), "2026-12-28T16:00:00.000Z");
  assert.equal(releaseUtc({ date: "2026-12-28", kind: "long" }).toISOString(), "2026-12-28T20:00:00.000Z");
  assert.throws(() => releaseUtc({ date: "2026-02-30", kind: "morning" }));
});

test("ready-by: Shorts 12 h before, long-form private upload 24 h before", () => {
  assert.equal(readyByUtc({ date: "2026-12-28", kind: "morning" }).toISOString(), "2026-12-27T17:00:00.000Z");
  assert.equal(readyByUtc({ date: "2026-12-28", kind: "evening" }).toISOString(), "2026-12-28T04:00:00.000Z");
  assert.equal(readyByUtc({ date: "2026-12-28", kind: "long" }).toISOString(), "2026-12-27T20:00:00.000Z");
});

test("next slot (slip rule): morning -> evening -> next morning; long -> channel's next weekly day", () => {
  assert.deepEqual(nextSlot("hidden-past", { date: "2026-12-28", kind: "morning" }), { date: "2026-12-28", kind: "evening" });
  assert.deepEqual(nextSlot("hidden-past", { date: "2026-12-31", kind: "evening" }), { date: "2027-01-01", kind: "morning" });
  // 2026-12-28 is a Monday: Hidden Past long-form Mon and Thu
  assert.ok(isLongDayFor("hidden-past", "2026-12-28"));
  assert.deepEqual(nextSlot("hidden-past", { date: "2026-12-28", kind: "long" }), { date: "2026-12-31", kind: "long" });
  assert.deepEqual(nextSlot("hidden-past", { date: "2026-12-31", kind: "long" }), { date: "2027-01-04", kind: "long" });
});

test("timing marks a late slot as slipped", () => {
  const t = slotTiming("hidden-past", { date: "2026-12-28", kind: "morning" }, new Date("2026-12-27T18:00:00Z"));
  assert.equal(t.on_time, false);
  assert.deepEqual(t.slipped_to, { date: "2026-12-28", kind: "evening" });
  assert.equal(slotTiming("hidden-past", { date: "2026-12-28", kind: "evening" }, new Date("2026-12-27T18:00:00Z")).on_time, true);
});

const rec = (o = {}) => ({ status: "uploaded_private", request_id: "2026-12-31-hidden-past-long", channel: "hidden-past", format: "long",
  slot: { date: "2026-12-31", kind: "long" }, title: "T", video: { video_id: "abcdefghijk" }, test: false, ...o });
const ap = (o = {}) => ({ video_id: "abcdefghijk", request_id: "2026-12-31-hidden-past-long", channel: "hidden-past", format: "long",
  slot: { date: "2026-12-31", kind: "long" }, ...o });

test("approval: long-form is scheduled at 20:00 UTC on its day; Shorts go public", () => {
  assert.deepEqual(planApproval(ap(), rec(), new Date("2026-12-28T10:00:00Z")),
    { action: "schedule", video_id: "abcdefghijk", title: "T", publish_at: "2026-12-31T20:00:00.000Z" });
  const s = { format: "short", request_id: "2026-12-28-hidden-past-evening", slot: { date: "2026-12-28", kind: "evening" } };
  assert.equal(planApproval(ap(s), rec(s)).action, "public");
});

test("approval refusals: test video, id mismatch, wrong slot, not uploaded, past release", () => {
  const now = new Date("2026-12-28T10:00:00Z");
  assert.throws(() => planApproval(ap(), rec({ test: true }), now), /test videos/);
  assert.throws(() => planApproval(ap({ video_id: "zzzzzzzzzzz" }), rec(), now), /does not match/);
  assert.throws(() => planApproval(ap({ slot: { date: "2027-01-04", kind: "long" } }), rec(), now), /slot differs/);
  assert.throws(() => planApproval(ap(), rec({ status: "failed" }), now), /not uploaded_private/);
  assert.throws(() => planApproval(ap(), rec(), new Date("2026-12-31T19:45:00Z")), /past or under 30 minutes/);
  assert.throws(() => planApproval(ap(), null, now), /no review record/);
});
