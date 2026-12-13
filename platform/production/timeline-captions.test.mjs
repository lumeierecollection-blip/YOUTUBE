// Captions must not run across a sentence break when the aligned words carry no punctuation (Jungholz preview run 49136944769 showed "three bank branches Letters can").
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTimeline } from "./index.mjs";

test("a caption breaks at a sentence change even without punctuation", () => {
  const w = (text, start, sentence) => ({ text, start, end: start + 0.3, sentence });
  const words = [w("three", 0, 0), w("bank", 0.3, 0), w("branches", 0.6, 0), w("Letters", 0.9, 1), w("can", 1.2, 1)];
  const narration = { sentences: [{ start: 0, end: 0.9 }, { start: 0.9, end: 1.5 }], words, seconds: 1.5 };
  const { captions } = buildTimeline({ narration, sceneOfSentence: [0, 1], sceneMeta: [{ id: "a" }, { id: "b" }] });
  assert.deepEqual(captions.map((c) => c.text), ["three bank branches", "Letters can"]);
});
