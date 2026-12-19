import test from "node:test";
import assert from "node:assert/strict";
import { plan, resolveChannel, resolveFormat, UPLOAD_CHANNELS } from "./director.mjs";
import { readFileSync } from "node:fs";

const reg = JSON.parse(readFileSync(new URL("../../config/channel-registry.json", import.meta.url), "utf8"));

test("all eight registry channels resolve; unknown channels throw", () => {
  assert.equal(reg.channels.length, 8);
  for (const c of reg.channels) assert.equal(resolveChannel(c.key).key, c.key);
  assert.throws(() => resolveChannel("nope"), /not one of the 8 channels/);
});
test("legacy slot numbers resolve to the registry channel and carry autopilot data", () => {
  assert.equal(resolveChannel("1").key, "hidden-past");
  assert.equal(resolveChannel("2").key, "ai-tested");
  assert.ok(resolveChannel("hidden-past").autopilot, "autopilot schedule is joined by legacy id");
  assert.equal(resolveChannel("rival-lines").autopilot, null);
});
test("Court & Spotlight needs an explicit format and all three are real choices", () => {
  const c = resolveChannel("court-and-spotlight");
  assert.throws(() => resolveFormat(c, null), /pick one explicitly/);
  for (const f of ["investigation", "entertainment_magazine", "vox_explainer"]) assert.equal(resolveFormat(c, f), f);
  assert.throws(() => resolveFormat(c, "short"), /no format/);
});
test("every plan has 17 steps and blocked steps carry a reason", () => {
  const p = plan({ channel: "world-view" });
  assert.equal(p.steps.length, 17);
  for (const s of p.steps.filter((x) => x.status !== "ready")) assert.ok(s.reason);
});
test("upload is refused without authorisation, for non-upload channels, and is always private", () => {
  for (const c of reg.channels) {
    const p = plan({ channel: c.key, format: c.formats[0] });
    assert.equal(p.visibility, "private");
    assert.equal(p.steps.find((s) => s.id === "private_upload").status, "refused");
  }
  const w = plan({ channel: "world-view", authorizePrivateUpload: "private-upload:world-view" });
  assert.match(w.steps.at(-1).reason, /not an upload channel/);
  assert.deepEqual(UPLOAD_CHANNELS.sort(), reg.channels.filter((c) => c.upload.status === "configured").map((c) => c.key).sort());
});
test("a conflicting style is carried into the plan as a warning", () => {
  const p = plan({ channel: "red-space-facts", style: "kawaii" });
  assert.equal(p.style.level, "warn");
});
