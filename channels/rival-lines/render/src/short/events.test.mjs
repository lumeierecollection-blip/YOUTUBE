// node --test channels/rival-lines/render/src/short/events.test.mjs
// Proves the sound follows the animation: the sound plan reads the same event table the composition reads.
import test from "node:test";
import assert from "node:assert/strict";
import { buildEvents, anchorOffset } from "./events.mjs";

const tl = (shift = 0) => ({
  beats: [["hook", 0], ["goals", 3.6], ["boots", 6.0], ["peak", 10.0], ["giggs", 16.0], ["verdict", 21.0], ["close", 25.0]].map(([id, t0], i, a) => ({ id, t0: t0 + (id === "peak" ? shift : 0), t1: (a[i + 1]?.[1] ?? 28) - 0.2 })),
  words: [{ beat: "peak", w: "32", t0: 11.5 + shift, t1: 11.8 + shift }],
});

test("moving an animation moves its sound anchor by the same amount", () => {
  const a = buildEvents(tl(0)).find((e) => e.id === "peak.32");
  const b = buildEvents(tl(0.5)).find((e) => e.id === "peak.32");
  assert.equal(+(b.t - a.t).toFixed(3), 0.5);
  assert.ok(Math.abs(b.anchors[0] - a.anchors[0] - 0.5) < 1 / 30 + 1e-9);
});

test("anchors are snapped to whole frames", () => {
  for (const e of buildEvents(tl())) for (const x of e.anchors) assert.ok(Math.abs(x * 30 - Math.round(x * 30)) < 0.01, e.id);
});

test("land anchor of a backOut pop is the first frame at full size", () => {
  assert.ok(Math.abs(anchorOffset({ ease: "backOut", anchor: "land", dur: 0.35 }) - 0.35 / 2.6) < 1e-9);
});

test("every event with a sound has a screen box and a duration", () => {
  for (const e of buildEvents(tl())) if (e.role) { assert.equal(e.box.length, 4, e.id); assert.ok(e.dur > 0, e.id); }
});
