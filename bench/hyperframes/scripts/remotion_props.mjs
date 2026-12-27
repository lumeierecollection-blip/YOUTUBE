// Remotion comparison for issue 35: prepares the repo's existing AI Tested IF-24 Remotion Short (Remotion 4.0.507,
// data/ai-tested/shorts-v5/render) exactly as if/render-if.mjs does, but only writes the props file, so the workflow can
// time the Remotion render step alone (frames 0-359 = 12 s) under /usr/bin/time -v. Run from the repo root.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { parseVtt } from "../../../data/ai-tested/shorts-v5/plan-lib.mjs";

const shorts = path.resolve("data/ai-tested/shorts-v5");
const root = path.join(shorts, "render"), pub = path.join(root, "public");
const ID = "24";
function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) { const s = path.join(src, f), d = path.join(dst, f); fs.statSync(s).isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d); }
}
copyDir(path.join(shorts, "assets", "sfx2"), path.join(pub, "sfx2"));
copyDir(path.join(shorts, "assets", "v7", ID), path.join(pub, "v7", ID));
fs.mkdirSync(path.join(pub, "if"), { recursive: true });
fs.copyFileSync(path.join(shorts, "if", "audio", `${ID}.mp3`), path.join(pub, "if", `${ID}.mp3`));
const dur = parseFloat(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path.join(shorts, "if", "audio", `${ID}.mp3`)], { encoding: "utf8" }).stdout.trim());
const T = parseVtt(fs.readFileSync(path.join(shorts, "if", "audio", `${ID}.vtt`), "utf8")).map((c) => c.start);
const plan = { ...(await import(path.join(shorts, "if", "plans", `${ID}.mjs`))).default(T), watermark: "AI Tested" };
const out = path.resolve(process.argv[2] || "remotion-props.json");
fs.writeFileSync(out, JSON.stringify({ plan, audioSrc: `if/${ID}.mp3`, audioDurationSec: dur }));
console.log(`props ${out}: ${plan.scenes.length} scenes, narration ${dur.toFixed(2)} s`);
