#!/usr/bin/env node
// Runs the REAL engine for a catalogued style. There is no fallback renderer: any failure throws and writes the reason.
//   node platform/styles/render.mjs --channel <key> --style <id> --plan <plan.json> --size 1920x1080 --out <dir> [--stills 2,6,10] [--voiceover 1]
// Needs ENGINE_FACELESS=<checkout of kevinbadi/claude-motion-faceless-skills, `npm ci` run in skills/motion-styles/engine> and CHROME_PATH.
import { spawnSync, execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { compileScene } from "./compile-scene.mjs";
import { assess } from "./select.mjs";

const a = Object.fromEntries(process.argv.slice(2).reduce((r, v, i, all) => (v.startsWith("--") && r.push([v.slice(2), all[i + 1]]), r), []));
for (const k of ["channel", "style", "plan", "out"]) if (!a[k]) throw new Error(`--${k} is required`);
const root = process.env.ENGINE_FACELESS;
if (!root || !existsSync(join(root, "skills/motion-styles/engine/render.mjs"))) throw new Error("ENGINE_FACELESS must point at a checkout of the faceless engine; there is no fallback renderer");
const engineDir = join(root, "skills/motion-styles/engine");
const sha = execFileSync("git", ["-C", root, "rev-parse", "HEAD"]).toString().trim();

const verdict = assess(a.channel, a.style);
mkdirSync(a.out, { recursive: true });
const sceneFile = resolve(a.out, `scene-${a.style}.js`);
const plan = JSON.parse(readFileSync(a.plan, "utf8"));
writeFileSync(sceneFile, compileScene(plan));

const size = a.size || "1920x1080", mp4 = resolve(a.out, `${a.style}-${size}.mp4`);
const args = ["render.mjs", "--style", a.style, "--scene", sceneFile, "--size", size];
if (a.stills) args.push("--stills", a.stills, "--out", resolve(a.out, `stills-${a.style}-${size}`));
else args.push("--out", mp4, ...(a.voiceover ? ["--voiceover"] : []));
const t0 = Date.now();
const r = spawnSync("node", args, { cwd: engineDir, encoding: "utf8", timeout: 20 * 60e3, env: process.env });
const log = `${r.stdout || ""}\n${r.stderr || ""}`;
writeFileSync(resolve(a.out, `render-${a.style}-${size}.log`), log);
const manifest = {
  channel: a.channel, style: a.style, family: verdict.style.family, level: verdict.level, warnings: verdict.warnings,
  engine: { id: "faceless-canvas", sha, entry: "skills/motion-styles/engine/render.mjs", args: args.slice(1) },
  plan_id: plan.id, source: plan.source, size, seconds: (Date.now() - t0) / 1000, exit_code: r.status,
  output: a.stills ? resolve(a.out, `stills-${a.style}-${size}`) : mp4,
};
writeFileSync(resolve(a.out, `manifest-${a.style}-${size}.json`), JSON.stringify(manifest, null, 2));
if (r.status !== 0) throw new Error(`engine failed for ${a.style} (exit ${r.status}); no fallback renderer is used. See ${a.out}/render-${a.style}-${size}.log`);
if (/page errors:/.test(log)) console.warn(`PAGE ERRORS in ${a.style}: ${log.split("page errors:")[1].slice(0, 300)}`);
console.log(`ok ${a.style} ${size} ${manifest.seconds.toFixed(1)}s`);
