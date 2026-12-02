// DIR-06: the figure a counted card settles on must be a number the beat's narration says (scripts/gate-stat-consistency.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { checkStatConsistency } from "../gate-stat-consistency.mjs";
import { statText, statSettles, statProgress, STAT_RAMP } from "../../src/skills/remotion-render/channels/lf2/stat-count.mjs";

const beat = (value, vo, extra = {}) => ({ id: "H01", vo, scene: { type: "ixstat", value, decimals: 1, suffix: "%", ...extra } });

test("count-up lands exactly on the value and never passes it", () => {
  assert.equal(statProgress(STAT_RAMP.start), 0);
  assert.equal(statProgress(STAT_RAMP.end), 1);
  assert.equal(statProgress(STAT_RAMP.end + 500), 1);
  let prev = -1;
  for (let f = 0; f <= 120; f++) { const p = statProgress(f); assert.ok(p >= prev && p <= 1); prev = p; }
  assert.equal(statText({ value: 45.6, decimals: 1, suffix: "%" }, 9999), "45.6%");
});

test("frame 45 of the 45.6% card is NOT the final figure (the 45.2/45.3 the old still showed), the settled frame is", () => {
  const s = { value: 45.6, decimals: 1, suffix: "%" };
  assert.notEqual(statText(s, 45), "45.6%");
  const { frame, text } = statSettles(s);
  assert.equal(text, "45.6%");
  assert.equal(statText(s, frame), "45.6%");
  assert.notEqual(statText(s, frame - 1), "45.6%");
  assert.equal(frame, 55);
});

test("pass: card settles on 45.6% and the narration says forty-five point six", () => {
  const r = checkStatConsistency({ beats: [beat(45.6, "Forty-five point six percent. That is how often the home team won.", { sub: { value: "28.8%" } })] });
  assert.equal(r[0].ok, true);
  assert.equal(r[0].number, "45.6");
  assert.equal(r[1].role, "secondary");
});

test("fail: card value 45.2 under a script that says forty-five point six", () => {
  const r = checkStatConsistency({ beats: [beat(45.2, "Forty-five point six percent. That is how often the home team won.")] });
  assert.equal(r[0].ok, false);
  assert.equal(r[0].displayed, "45.2%");
});

test("fail: secondary figure the script never says", () => {
  const r = checkStatConsistency({ beats: [beat(45.6, "Forty-five point six percent. The away team won twenty-eight point eight.", { sub: { value: "29.9%" } })] });
  assert.deepEqual(r.map((x) => x.ok), [true, false]);
});

test("digits in the narration count too; non-ixstat scenes are ignored", () => {
  assert.equal(checkStatConsistency({ beats: [beat(45.6, "It is 45.6% of matches.")] })[0].ok, true);
  assert.deepEqual(checkStatConsistency({ beats: [{ id: "H02", vo: "Nothing.", scene: { type: "ixdots", label: "99.9%" } }] }), []);
});

test("CLI: the real Rival Lines episode passes, exit 0", () => {
  const r = spawnSync("node", ["scripts/gate-stat-consistency.mjs", "--episode", "rival-lines-home-advantage"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /DIR-06 pass: beat H01 main figure shows 45\.6%/);
});
