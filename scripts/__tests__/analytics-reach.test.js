import test from "node:test";
import assert from "node:assert/strict";
import { collectReach, relativeLoss } from "../analytics/reach.mjs";
import { bands } from "../analytics/retention.mjs";
import { validate } from "../analytics/studio-swipe-away.mjs";

const Q = "ids=channel==MINE&startDate=2026-11-01&endDate=2026-12-02&filters=video==abc";

test("a refused metric group is recorded with the API message and never hides the others", async () => {
  const get = async (url) => {
    if (url.includes("metrics=subscribersLost")) return { rows: [[4]] };
    if (url.includes("insightTrafficSourceType")) throw new Error("HTTP 403 forbidden");
    if (url.includes("videoThumbnailImpressions")) throw new Error("HTTP 400 unknown metric");
    if (url.includes("metrics=impressions,")) throw new Error("HTTP 400 unknown metric 2");
    throw new Error("unexpected " + url);
  };
  const r = await collectReach(get, "https://x", Q);
  assert.equal(r.subscribers_lost, 4);
  assert.equal(r.traffic_sources, null);
  assert.equal(r.impressions, null);
  assert.equal(r.impressions_ctr, null);
  assert.match(r.unavailable.trafficSources, /403/);
  assert.match(r.unavailable.impressions, /unknown metric 2/);
});

test("when the first impression metric spelling fails the second is tried and recorded", async () => {
  const get = async (url) => {
    if (url.includes("videoThumbnailImpressions")) throw new Error("nope");
    if (url.includes("metrics=impressions,")) return { rows: [[1000, 4.5]] };
    return { rows: [[0]] };
  };
  const r = await collectReach(get, "https://x", Q);
  assert.equal(r.impressions, 1000);
  assert.equal(r.impressions_ctr, 4.5);
  assert.equal(r.impression_metric_names.impressions, "impressions");
  assert.equal(r.unavailable.impressions, undefined);
});

test("traffic sources are mapped from the API rows", async () => {
  const get = async (url) => (url.includes("insightTrafficSourceType") ? { rows: [["SHORTS", 90, 12], ["YT_SEARCH", 10, 3]] } : { rows: [[0]] });
  const r = await collectReach(get, "https://x", Q);
  assert.deepEqual(r.traffic_sources[0], { type: "SHORTS", views: 90, minutes_watched: 12 });
});

test("relative loss is measured against the curve's own start, so replay does not flatter it", () => {
  const curve = Array.from({ length: 100 }, (_, i) => [i / 99, 1.2 - i * 0.006]);
  const half = relativeLoss(curve, 0.5);
  assert.ok(half > 0.2 && half < 0.3, String(half));
  assert.equal(relativeLoss([[0, 1]], 0.5), null);
});

test("long-form hook band is 30 s, Short hook band stays 3 s", () => {
  assert.equal(bands(600)[0][2], 30 / 600);
  assert.equal(bands(35)[0][2], 3 / 35);
});

const ok = { video_id: "AbCdEfGhIjK", public_at: "2026-12-02T09:00:00Z", recorded_at: "2026-12-04T09:30:00Z", viewed_pct: 62.4, swiped_away_pct: 37.6, source: "youtube-studio" };

test("swipe-away entry from Studio at about 48 h validates", () => {
  const { errors, warnings } = validate({ entries: [ok] });
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, []);
});

test("swipe-away entry from any other source, with figures not adding to 100, or a duplicate, is refused", () => {
  assert.ok(validate({ entries: [{ ...ok, source: "api" }] }).errors.length);
  assert.ok(validate({ entries: [{ ...ok, viewed_pct: 70 }] }).errors.some((e) => /100/.test(e)));
  assert.ok(validate({ entries: [ok, ok] }).errors.some((e) => /duplicate/.test(e)));
});

test("a reading taken far from 48 h warns instead of passing silently", () => {
  const late = { ...ok, recorded_at: "2026-12-12T09:00:00Z" };
  const r = validate({ entries: [late] });
  assert.deepEqual(r.errors, []);
  assert.equal(r.warnings.length, 1);
});
