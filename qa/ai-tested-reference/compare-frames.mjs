// Extracts one frame per scene from the rendered Short, builds a contact sheet and
// writes a timestamped comparison table against the InsiderForce reference.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const id = process.env.REVIEW_ID || process.argv[2] || "44";
const root = path.resolve(import.meta.dirname, "..", "..");
const out = path.join(root, "data", "ai-tested", "shorts-v5", "if", "out");
const qa = path.resolve(import.meta.dirname);
const frames = path.join(qa, `frames-${id}`);
fs.mkdirSync(frames, { recursive: true });
const props = JSON.parse(fs.readFileSync(path.join(out, `if${id}.props.json`), "utf8"));
const mp4 = path.join(out, `if${id}.mp4`);
const REF_T = [0, 2.5, 3.5, 7.4, 11.4, 18.5, 24.8, 32.7, 40.9, 44.9, 55.9, 59.0];
const rows = [];
let n = 0;
for (const [i, scene] of props.plan.scenes.entries()) {
  const t = Math.max(0.1, Math.min(scene.t0 + 0.75, scene.t1 - 0.15));
  const file = path.join(frames, `${String(i + 1).padStart(2, "0")}_${t.toFixed(2)}.jpg`);
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", t.toFixed(2), "-i", mp4, "-frames:v", "1", "-vf", "scale=270:480", file], { stdio: "inherit" });
  rows.push({ our: t.toFixed(2), ref: REF_T[Math.min(i, REF_T.length - 1)], scene: i + 1 });
  n++;
}
const list = path.join(frames, "list.txt");
fs.writeFileSync(list, rows.map((r) => `file '${fs.readdirSync(frames).find((f) => f.startsWith(String(r.scene).padStart(2, "0"))).replace(/'/g, "'\\''")}'`).join("\n") + "\n");
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-vf", `tile=4x${Math.ceil(n / 4)}:padding=6:color=white`, "-frames:v", "1", path.join(qa, `contact${id}.png`)], { stdio: "inherit" });
const md = [`# Timestamped reference comparison — Short ${id}`, "", "| Scene | Our t (s) | Reference t (s) | What to check |", "|---|---:|---:|---|",
  ...rows.map((r) => `| ${r.scene} | ${r.our} | ${r.ref} | Same idea? Evidence large and highlighted? Word reveal + pill + prop drift? One-frame clear? |`), "",
  `Frames: \`qa/ai-tested-reference/frames-${id}/\`. Contact sheet: \`qa/ai-tested-reference/contact${id}.png\`.`, "",
  "Reference sheets committed at `qa/ai-tested-reference/ref-frames/`. Human/Gemini verdicts go in `gemini-review-<id>.md` and the comparison report.", ""].join("\n");
fs.writeFileSync(path.join(qa, `compare-${id}.md`), md);
console.log(`wrote ${path.join(qa, `compare-${id}.md`)} and contact sheet (${n} scenes)`);
