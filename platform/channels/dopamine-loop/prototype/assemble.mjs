#!/usr/bin/env node
// Turns OpenToonz's rendered frames into the preview MP4 (issue #26): frames -> silent H.264, the shared sound mix (narration, room tone,
// rain, low pad, -14 LUFS), then the automatic QA. Usage: assemble.mjs <timeline.json> <frames-dir> <out-dir> [<name> <max-seconds>]
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { mix } from "../pilots/sound.mjs";
const [tlPath, frames, out, NAME = "dopamine-loop-compare-prototype", MAXS = "35"] = process.argv.slice(2), ROOT = resolve(new URL("../../../..", import.meta.url).pathname);
const run = (c, a) => { const r = spawnSync(c, a, { encoding: "utf8", maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(c + " " + r.stderr.slice(-2000)); return r; };
const tl = JSON.parse(readFileSync(tlPath, "utf8")); mkdirSync(out, { recursive: true });
const files = readdirSync(frames).filter((f) => f.endsWith(".png")).sort(), first = files[0], pat = first.replace(/\d{4}\.png$/, "%04d.png"), start = +first.match(/(\d{4})\.png$/)[1];
const silent = join(out, "silent.mp4");
run("ffmpeg", ["-y", "-v", "error", "-framerate", "30", "-start_number", String(start), "-i", join(frames, pat), "-f", "lavfi", "-i", "color=c=black:s=1080x1920:r=30",
  "-filter_complex", "[1][0]overlay=shortest=1,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-maxrate", "9M", "-bufsize", "18M", "-r", "30", silent]);
const mp4 = join(out, `${NAME}.mp4`);
const pre = join(out, "premix.mp4"); mix(ROOT, tl, [], silent, pre, out);
// final loudness pass on the finished file: -14 LUFS with true peak at most -2 dBTP after AAC (two-pass loudnorm, then a limiter)
const m = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", pre, "-af", "loudnorm=I=-14:TP=-2:LRA=9:print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const J = JSON.parse(m.slice(m.lastIndexOf("{"), m.lastIndexOf("}") + 1));
run("ffmpeg", ["-y", "-v", "error", "-i", pre, "-c:v", "copy", "-af", `loudnorm=I=-14:TP=-2:LRA=9:measured_I=${J.input_i}:measured_TP=${J.input_tp}:measured_LRA=${J.input_lra}:measured_thresh=${J.input_thresh}:offset=${J.target_offset}:linear=false,alimiter=limit=0.6:attack=2:release=60:level=false`, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", mp4]);
// QA: duration, brightness for a dark grade, black and frozen frames, determinism is covered by the cel keys
const dur = +run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", mp4]).stdout.trim();
const lum = run("ffmpeg", ["-v", "error", "-i", mp4, "-vf", "fps=2,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-f", "null", "-"]).stdout.split("\n").filter((l) => l.includes("YAVG")).map((l) => +l.split("=")[1]);
const black = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4, "-vf", "blackdetect=d=0.3:pix_th=0.04", "-an", "-f", "null", "-"], { encoding: "utf8" }).stderr.match(/black_start/g)?.length || 0;
const frz = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4, "-vf", "freezedetect=n=0.0005:d=2.5", "-an", "-f", "null", "-"], { encoding: "utf8" }).stderr.match(/freeze_start/g)?.length || 0;
const sorted = [...lum].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)];
const summary = { duration_s: +dur.toFixed(2), duration_ok: dur >= 25 && dur <= +MAXS, median_luma: +med.toFixed(1), min_luma: +sorted[0].toFixed(1), luma_ok: med >= 22 && sorted[0] >= 10,
  black_segments: black, black_ok: black === 0, frozen_over_2_5s: frz, freeze_ok: frz === 0 };
summary.pass = ["duration_ok", "luma_ok", "black_ok", "freeze_ok"].every((k) => summary[k]);
writeFileSync(join(out, "qa.json"), JSON.stringify({ summary, luma_every_half_second: lum.map((v) => +v.toFixed(1)) }, null, 1));
console.log("QA", JSON.stringify(summary)); if (!summary.pass) process.exitCode = 1;
