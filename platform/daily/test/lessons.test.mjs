import test from "node:test";
import assert from "node:assert/strict";
import { derive, markdown, shape } from "../lessons.mjs";

const curve = (f) => Array.from({ length: 100 }, (_, i) => [(i + 1) / 100, f((i + 1) / 100)]);
const video = (id, extra) => ({ id, title: id, published: "2026-12-01", duration: 30, views: 1000, likes: 50, comments: 5, ...extra });

test("steepest drop is put in the right band", () => {
  assert.equal(shape(curve((x) => (x < 0.06 ? 1 : 0.4)), 30).dropBand, 0);
  assert.equal(shape(curve((x) => (x < 0.6 ? 0.9 : 0.3)), 30).dropBand, 2);
});

test("compares videos, finds a shared drop-off, and leaks no metric", () => {
  const d = derive([
    video("aaa", { views: 9137, avp: 91.37, curve: curve((x) => (x < 0.06 ? 1 : 0.83)) }),
    video("bbb", { views: 137, avp: 41.53, curve: curve((x) => (x < 0.06 ? 1 : 0.31)) }),
  ], new Date("2026-12-10"));
  assert.equal(d.sharedDropOff, "opening (first 3 s)");
  assert.ok(d.videos[0].strengths.includes("held the opening"));
  assert.ok(d.videos[1].weaknesses.includes("reached fewer people"));
  const text = markdown("X", d, "2026-12-10") + JSON.stringify(d);
  for (const secret of ["9137", "137,", "91.37", "41.53", "0.83", "0.31"]) assert.ok(!text.includes(secret), secret);
});

test("missing analytics is reported, never invented", () => {
  const d = derive([video("aaa"), video("bbb", { likes: undefined })]);
  assert.equal(d.videos[0].steepestDrop, null);
  assert.ok(d.unavailable.some((u) => u.includes("likes")));
  assert.match(markdown("X", derive([]), "d"), /nothing to learn/);
});

test("a Short younger than three days is listed but never compared", () => {
  const d = derive([video("new", { published: "2026-12-09", views: 1 }), video("a", { views: 500 }), video("b", { views: 100 })], new Date("2026-12-10"));
  assert.equal(d.listed, 3);
  assert.equal(d.compared, 2);
  assert.deepEqual(d.videos[0].weaknesses, []);
});
