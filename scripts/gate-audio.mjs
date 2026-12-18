// Usage: node scripts/gate-audio.mjs <video-or-audio> [--target -18] [--json out.json]
// Exit 0 = measured values inside the mission's range, 1 = outside it, 2 = bad input or ffmpeg failure.
// Range (mission): integrated loudness -20 to -17 LUFS (target about -18), true peak at or below -1 dBTP.
// WHAT THIS PROVES: two numbers from ffmpeg's ebur128 meter. It does NOT prove the sound is good: balance of voice
// against effects, effect choice and timing still need a human to listen. Output always says "human listen: NOT DONE".
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const argv = process.argv.slice(2);
const file = argv[0];
if (!file || !fs.existsSync(file)) { console.error("usage: gate-audio.mjs <file> [--json out.json]"); process.exit(2); }
const jIdx = argv.indexOf("--json");

const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
if (r.status !== 0) { console.error("ffmpeg failed:", String(r.stderr).split("\n").slice(-3).join(" ")); process.exit(2); }
const sum = String(r.stderr).split("Summary:").pop();
const num = (re) => { const m = sum.match(re); return m ? Number(m[1]) : NaN; };
const lufs = num(/I:\s+(-?[\d.]+)\s+LUFS/), lra = num(/LRA:\s+([\d.]+)\s+LU/), tp = num(/Peak:\s+(-?[\d.]+)\s+dBFS/);
if ([lufs, tp].some(Number.isNaN)) { console.error("could not parse ebur128 summary"); process.exit(2); }

const findings = [];
if (lufs < -20 || lufs > -17) findings.push(`AUD-1 integrated loudness ${lufs} LUFS is outside -20 to -17`);
if (tp > -1) findings.push(`AUD-2 true peak ${tp} dBTP is above -1`);
const out = { file, integrated_lufs: lufs, loudness_range_lu: lra, true_peak_dbtp: tp, pass: findings.length === 0, findings, human_listen: "NOT DONE" };
if (jIdx > -1) fs.writeFileSync(argv[jIdx + 1], JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
process.exit(out.pass ? 0 : 1);
