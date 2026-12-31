import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CATEGORIES, STAGES, create, gate, judge, load, markDone, productionId, repeats, setTopic } from "../production.mjs";

const data = () => mkdtempSync(join(tmpdir(), "daily-"));
const all = (n) => Object.fromEntries(CATEGORIES.map((c) => [c, n]));

test("ids are fixed by channel, date and cycle, and creating twice keeps the first record", () => {
  assert.equal(productionId("RL", "20270101", 2), "RL-20270101-2");
  assert.throws(() => productionId("XX", "20270101", 1));
  assert.throws(() => productionId("RL", "20270101", 3));
  const d = data();
  create(d, "RL", "20270101", 1);
  setTopic(d, "RL-20270101-1", "Giroud won the World Cup without scoring");
  assert.equal(create(d, "RL", "20270101", 1).topic, "Giroud won the World Cup without scoring");
});

test("a repeated topic is refused, on one channel only, including older seeded topics", () => {
  assert.ok(repeats("Why Britain grew a hedge across India", ["Britain's hedge across India"]));
  assert.equal(repeats("The Caprivi Strip", ["Britain's hedge across India"]), null);
  const d = data();
  mkdirSync(join(d, "topics"));
  writeFileSync(join(d, "topics", "HP.txt"), "Bir Tawil, the land no country wants\n");
  create(d, "HP", "20270101", 1);
  assert.throws(() => setTopic(d, "HP-20270101-1", "Bir Tawil: land no country wants"), /repeats/);
  create(d, "AIT", "20270101", 1);
  setTopic(d, "AIT-20270101-1", "Bir Tawil: land no country wants");
});

test("gate needs 85 overall, 70 everywhere and no critical failure", () => {
  assert.equal(gate(all(85)).pass, true);
  assert.equal(gate(all(84)).pass, false);
  assert.equal(gate({ ...all(95), sound: 69 }).pass, false);
  assert.equal(gate(all(95), ["wrong fact"]).pass, false);
  assert.equal(gate({}).pass, false);
});

test("stages go in order, and good scores cannot make an unfinished production ready", () => {
  const d = data(), id = create(d, "GM", "20270101", 1).id;
  assert.throws(() => markDone(d, id, "render"), /lessons comes first/);
  const r = load(d, id);
  writeFileSync(join(d, "productions", id, "record.json"), JSON.stringify({ ...r, scores: all(95) }));
  assert.equal(judge(d, id).status, "incomplete");
  setTopic(d, id, "why your ears pop");
  for (const s of STAGES.slice(0, -1)) markDone(d, id, s);
  assert.equal(judge(d, id).status, "ready");
});
