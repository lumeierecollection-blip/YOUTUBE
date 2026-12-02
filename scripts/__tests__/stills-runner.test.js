// stills-runner: platform/longform/stills/run.mjs must hand specs.mjs an episode slug (it once passed a context object, so specs.mjs imported
// "[object Object].mjs" and every stills run failed), and an episode's external match clips must be fetched at run time, never committed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const run = read("platform/longform/stills/run.mjs"), wf = read(".github/workflows/longform-stills.yml"), render = read(".github/workflows/longform-render.yml");

test("run.mjs passes an episode slug (string or undefined) to SPECS, never the context object", () => {
  const calls = [...run.matchAll(/SPECS\[ch\]\(([^)]*)\)/g)].map((m) => m[1]);
  assert.deepEqual(calls, ["episode"]);
  assert.match(run, /const episode = process\.env\.STILLS_EPISODE \|\| undefined;/);
});

test("run.mjs refuses an episode that belongs to a different channel", () => {
  assert.match(run, /episode !== ch && !episode\.startsWith\(`\$\{ch\}-`\)\) throw/);
});

test("specs.mjs builds the real episode from its slug and the channel's sample episode by default", async () => {
  const { SPECS } = await import("../../platform/longform/stills/specs.mjs");
  const ep = await SPECS["rival-lines"]("rival-lines-home-advantage");
  assert.equal(ep.title, "Why Do Home Teams Win So Much?");
  assert.ok(ep.shots.length >= 20);
  const sample = await SPECS["rival-lines"](undefined);
  assert.notEqual(sample.title, ep.title);
  for (const ch of Object.keys(SPECS)) assert.equal(typeof (await SPECS[ch](undefined)).title, "string", ch);
  await assert.rejects(() => SPECS["rival-lines"]({}), /object Object/, "the old call shape fails exactly like the original bug");
});

test("footage-source.json: every listed episode exists, the commit is a full SHA, the file list equals the clips the episode uses", async () => {
  const { SOURCES, sourceFor } = await import("../../platform/longform/stills/fetch-episode-footage.mjs");
  assert.equal(sourceFor("rival-lines"), null);
  assert.equal(sourceFor(undefined), null);
  assert.equal(sourceFor("_note"), null);
  for (const [slug, s] of Object.entries(SOURCES).filter(([k]) => k[0] !== "_")) {
    assert.ok(existsSync(`platform/longform/v2/episodes/${slug}.mjs`), slug);
    assert.match(s.commit, /^[0-9a-f]{40}$/);
    const used = [...new Set([...read(`platform/longform/v2/episodes/${slug}.mjs`).matchAll(/\bMC\("([a-z0-9]+)"\)/g)].map((m) => `mc-${m[1]}.mp4`))].sort();
    assert.deepEqual([...s.files].sort(), used);
  }
});

test("the workflow sets the episode from an existing episode file and fetches clips at run time, with no add/commit/push", () => {
  assert.match(wf, /\[ -f "platform\/longform\/v2\/episodes\/\$b\.mjs" \]/);
  assert.match(wf, /STILLS_EPISODE=\$b" >> "\$GITHUB_ENV"/);
  assert.match(wf, /node platform\/longform\/stills\/fetch-episode-footage\.mjs "\$b"/);
  assert.doesNotMatch(wf, /git (add|commit|push)/);
  assert.match(wf, /permissions:\n  contents: read/);
  assert.doesNotMatch(wf, /YOUTUBE_|OAUTH|client_secret|refresh_token/i);
  assert.ok(wf.indexOf("fetch-episode-footage.mjs") < wf.indexOf("node platform/longform/stills/run.mjs"), "clips are fetched before the render");
});

test("no match footage is committed on this branch", () => {
  const tracked = execFileSync("git", ["ls-files", "src/skills/remotion-render/public/lf2/footage"], { encoding: "utf8" }).trim();
  assert.equal(tracked, "", "tracked footage: " + tracked);
});

test("the full long-form render fetches pinned clips only in its footage job, and does not use the stills runner", () => {
  assert.doesNotMatch(render, /STILLS_EPISODE|stills\/run\.mjs/);
  const jobs = render.split(/\n(?=  [a-z-]+:\n)/);
  const withFetch = jobs.filter((j) => /fetch-episode-footage/.test(j));
  assert.equal(withFetch.length, 1);
  assert.match(withFetch[0], /^  footage:/);
  assert.doesNotMatch(render, /git (add|commit|push)/);
});

test("a counted-figure card gets a stat-timeline and its default still is taken after the count settles (not at frame 45, which read 45.2%)", async () => {
  const { SPECS } = await import("../../platform/longform/stills/specs.mjs");
  const ep = await SPECS["rival-lines"]("rival-lines-home-advantage");
  const tl = ep.shots.filter((s) => s.group === "stat-timeline");
  assert.deepEqual(tl.map((s) => s.frame), [0, 15, 30, 45, 54, 55, 90, 150]);
  assert.match(tl.find((s) => s.frame === 45).label.scene, /expected on screen: 45\.3%/);
  assert.match(tl.find((s) => s.frame === 54).label.scene, /expected on screen: 45\.5%/);
  assert.match(tl.find((s) => s.frame === 55).label.scene, /expected on screen: 45\.6%/);
  const h01 = ep.shots.find((s) => /-H01-f/.test(s.name) && s.group !== "stat-timeline");
  assert.ok(h01.frame >= 55, `H01 default still at frame ${h01.frame}`);
  for (const s of tl) assert.equal(s.props.scene?.value ?? s.props.value, 45.6);
});
