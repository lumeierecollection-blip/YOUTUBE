// Lays footage clips into the top band of a RivalSplit preview with ffmpeg, locally, so third-party media never enters a render artifact or the repository.
// usage: node scripts/footage/composite.mjs --board preview.mp4 --plan plan.json --out out.mp4
// A segment without "clip" draws a dark card saying the beat is unresolved ("card" overrides the text), so a missing clip is visible and never silently board-only.
// plan.json: { "segments": [{ "clip": "path.mp4", "ss": 0, "at": 3.2, "dur": 4, "label": "Japan 2-1 Spain, 1 Dec 2022", "credit": "Source: FIFA+ (internal reference)" }] }
// "at" is the second in the board video where the segment starts, "ss" the second inside the clip, so each cut is tied to the narration second it illustrates.
// The band is the top 608 px of the 1080x1920 board; the clip fills 1080x600, a label strip sits on its lower edge, a segment outside the band's own 4 px rule.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const arg = (k) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : undefined; };
const board = arg("board"), planFile = arg("plan"), out = arg("out");
if (!board || !planFile || !out) { console.error("usage: composite.mjs --board <mp4> --plan <json> --out <mp4>"); process.exit(2); }
const plan = JSON.parse(readFileSync(planFile, "utf8"));
const FONT = process.env.FOOTAGE_FONT || "C\\:/Windows/Fonts/arialbd.ttf";
const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "\u2019").replace(/%/g, "\\%");

const args = ["-nostdin", "-y", "-v", "error", "-i", board];
const chain = [];
let last = "0:v";
plan.segments.forEach((s, i) => {
  if (s.clip) args.push("-ss", String(s.ss || 0), "-t", String(s.dur), "-i", s.clip);
  else args.push("-f", "lavfi", "-t", String(s.dur), "-i", "color=c=0x14181f:s=1080x600:r=30");
  const v = `v${i}`, o = `o${i}`, t = `t${i}`;
  chain.push(`[${i + 1}:v]scale=1080:600:force_original_aspect_ratio=increase,crop=1080:600,fps=30,setpts=PTS-STARTPTS+${s.at}/TB[${v}]`);
  if (!s.clip) { const ls = String(s.card || "Unresolved: no cleared clip for this beat").split(" - "); chain[chain.length - 1] = `[${i + 1}:v]` + ls.map((l, k) => `drawtext=fontfile='${FONT}':text='${esc(l)}':x=(w-tw)/2:y=${250 + k * 60}:fontsize=40:fontcolor=white`).join(",") + `,fps=30,setpts=PTS-STARTPTS+${s.at}/TB[${v}]`; }
  chain.push(`[${last}][${v}]overlay=0:0:eof_action=pass:enable='between(t,${s.at},${s.at + s.dur})'[${o}]`);
  const lab = esc(s.label || ""), cr = esc(s.credit || "");
  chain.push(`[${o}]drawbox=x=0:y=556:w=1080:h=44:color=black@0.62:t=fill:enable='between(t,${s.at},${s.at + s.dur})',`
    + `drawtext=fontfile='${FONT}':text='${lab}':x=24:y=564:fontsize=26:fontcolor=white:enable='between(t,${s.at},${s.at + s.dur})',`
    + `drawtext=fontfile='${FONT}':text='${cr}':x=w-tw-24:y=568:fontsize=20:fontcolor=white@0.8:enable='between(t,${s.at},${s.at + s.dur})'[${t}]`);
  last = t;
});
args.push("-filter_complex", chain.join(";"), "-map", `[${last}]`, "-map", "0:a?", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "copy", out);
const r = spawnSync("ffmpeg", args, { encoding: "utf8" });
if (r.status !== 0) { console.error(r.stderr || r.error?.message); process.exit(1); }
console.log("composited", out, `${plan.segments.length} segments`);
