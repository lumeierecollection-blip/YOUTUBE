import test from "node:test";
import assert from "node:assert/strict";
import { assess, getStyle, resolve, catalogue, policy, registry } from "./select.mjs";
import { compileScene, validatePlan } from "./compile-scene.mjs";

const plan = { id: "t", duration: 12, title: { lines: ["A", "B"] }, left: { text: "x" }, right: { text: "y" }, link: { label: "z" }, fact: { label: "f" }, takeaway: { lines: ["c"] }, source: { name: "n", url: "https://example.org" } };

test("every registry channel has a style policy", () => {
  for (const c of registry().channels) assert.ok(policy()[c.key], c.key);
  assert.equal(registry().channels.length, 9);
});
test("catalogue excludes styles that failed to render", () => {
  for (const id of ["cross-stitch", "bauhaus", "teletext", "flow-field"]) assert.throws(() => getStyle(id), /not in platform\/styles\/catalogue/);
  assert.equal(catalogue().length, 74);
});
test("every catalogue entry has the required fields and a preview image", () => {
  for (const s of catalogue()) for (const f of ["id", "name", "description", "family", "renderer", "supported_channels", "supported_formats", "aspect_ratios", "capabilities", "dependencies", "preview", "licence", "test_status"]) assert.ok(s[f] !== undefined && s[f] !== null, `${s.id}.${f}`);
});
test("a style that conflicts with a channel's editorial line warns", () => {
  assert.equal(assess("red-space-facts", "kawaii").level, "warn");
  assert.match(assess("ai-tested", "psychedelic").warnings[0], /CONFLICT/);
  assert.equal(assess("hidden-past", "newsprint").level, "preferred");
});
test("resolution order is scene, video, channel; no implicit default", () => {
  assert.equal(resolve({ channel: "ai-tested", scene: "editorial-chart", video: "tech-glow", channelDefault: "isotype" }).chosen_by, "scene");
  assert.equal(resolve({ channel: "ai-tested", video: "tech-glow", channelDefault: "isotype" }).chosen_by, "video");
  assert.throws(() => resolve({ channel: "ai-tested" }), /no implicit default/);
  assert.throws(() => resolve({ channel: "nope", scene: "kawaii" }), /no channel/);
});
test("scene plan validation refuses unsourced or dashed text", () => {
  assert.doesNotThrow(() => validatePlan(plan));
  assert.throws(() => validatePlan({ ...plan, source: {} }), /source url/);
  assert.throws(() => validatePlan({ ...plan, takeaway: { lines: ["a — b"] } }), /dash/);
  assert.throws(() => validatePlan({ ...plan, duration: 30 }), /outside/);
  assert.match(compileScene(plan), /window\.SCENE/);
});
