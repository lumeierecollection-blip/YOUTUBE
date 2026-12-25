// Mix a Rival Lines Short's soundtrack from the sound plan, sample-accurately, outside the renderer (issue #30).
//   node mix-short.mjs <narration.mp3> <music.mp3|-> <sfx-plan.json> <sounds-dir> <duration_s> <out-dir>
// Writes out-dir/mix.wav (final), stems voice.wav, music.wav, sfx.wav (same gain as in the mix), and mix-report.json.
// Chain (targets as channels/rival-lines/scripts/mix-audio.mjs): voice two-pass loudnorm to -16 LUFS; music set 18 dB under the voice
// and ducked a further ~6 dB while the narrator speaks (sidechain keyed by the voice); each effect trimmed, gained, faded when its
// movement ends and placed by sample delay; master two-pass loudnorm to -14 LUFS / -1.5 dBTP with a limiter.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const [narration, music, planPath, soundsDir, durArg, out] = process.argv.slice(2);
const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
const D = Number(durArg), SR = 48000;
fs.mkdirSync(out, { recursive: true });
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"], maxBuffer: 1 << 26 });
function loudJson(file, t = { i: -16, tp: -2, lra: 7 }) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `loudnorm=I=${t.i}:TP=${t.tp}:LRA=${t.lra}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" });
  const m = (r.stderr || "").match(/\{[\s\S]*?"target_offset"[\s\S]*?\}/); if (!m) throw new Error(`no loudnorm measurement: ${file}`); return JSON.parse(m[0]);
}
const ln = (s, t) => `loudnorm=I=${t.i}:TP=${t.tp}:LRA=${t.lra}:measured_I=${s.input_i}:measured_TP=${s.input_tp}:measured_LRA=${s.input_lra}:measured_thresh=${s.input_thresh}:offset=${s.target_offset}:linear=true`;
function stats(file) {
  const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true:framelog=info", "-f", "null", "-"], { encoding: "utf8" }).stderr || "";
  const I = e.match(/I:\s+(-?[\d.]+) LUFS/g); const P = e.match(/Peak:\s+(-?[\d.inf]+) dBFS/g);
  const M = [...e.matchAll(/ M:\s*(-?[\d.]+)/g)].map((m) => +m[1]).filter((x) => x > -70);
  const vd = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr || "";
  return { lufs: I ? +I[I.length - 1].match(/-?[\d.]+/)[0] : null, true_peak_dbtp: P ? +(P[P.length - 1].match(/-?[\d.]+|inf/)[0]) : null, max_momentary_lufs: M.length ? Math.max(...M) : null, sample_peak_db: +((vd.match(/max_volume:\s*(-?[\d.]+)/) || [0, -99])[1]) };
}

// 1 voice
const VT = { i: -16, tp: -2, lra: 7 };
const voice = path.join(out, "voice.wav");
ff(["-i", narration, "-af", `${ln(loudJson(narration, VT), VT)},aresample=${SR},apad=whole_dur=${D}`, "-ac", "2", "-ar", String(SR), "-t", String(D), voice]);
// 2 music, ducked by the voice
const musicOut = path.join(out, "music.wav");
let hasMusic = music && music !== "-" && fs.existsSync(music);
if (hasMusic) {
  const mm = loudJson(music, { i: -24, tp: -2, lra: 7 });
  const gain = -34 - Number(mm.input_i);
  ff(["-i", music, "-i", voice, "-filter_complex",
    `[0:a]aformat=sample_rates=${SR}:channel_layouts=stereo,aloop=loop=-1:size=2000000000,atrim=0:${D},volume=${gain.toFixed(2)}dB,afade=t=in:d=0.4,afade=t=out:st=${(D - 1).toFixed(2)}:d=1[m];` +
    `[1:a]aformat=channel_layouts=stereo[k];[m][k]sidechaincompress=threshold=0.015:ratio=4:attack=30:release=400:makeup=1[d]`, "-map", "[d]", "-ar", String(SR), "-t", String(D), musicOut]);
}
// 3 effects, each placed to the sample
const sfxOut = path.join(out, "sfx.wav");
const inputs = [], chains = [];
for (const [k, s] of plan.sounds.entries()) {
  inputs.push("-i", path.join(soundsDir, s.file));
  const len = Math.max(0.05, s.fade_at_s - s.start_s + s.fade_s);
  const delay = Math.round(s.start_s * SR);
  chains.push(`[${k}:a]aformat=sample_rates=${SR}:channel_layouts=stereo,atrim=start=${s.trim_s}:duration=${len.toFixed(4)},asetpts=PTS-STARTPTS,volume=${s.gain_db}dB,${s.fade_in_s ? `afade=t=in:d=${s.fade_in_s},` : ""}afade=t=out:st=${Math.max(0, s.fade_at_s - s.start_s).toFixed(4)}:d=${s.fade_s},adelay=${delay}S|${delay}S[s${k}]`);
}
if (plan.sounds.length) {
  ff([...inputs, "-filter_complex", `${chains.join(";")};${plan.sounds.map((_, k) => `[s${k}]`).join("")}amix=inputs=${plan.sounds.length}:normalize=0:duration=longest,apad=whole_dur=${D}[o]`, "-map", "[o]", "-ar", String(SR), "-t", String(D), sfxOut]);
} else ff(["-f", "lavfi", "-i", `anullsrc=r=${SR}:cl=stereo`, "-t", String(D), sfxOut]);
// 4 master
const pre = path.join(out, "_premix.wav");
const stems = [voice, ...(hasMusic ? [musicOut] : []), sfxOut];
ff([...stems.flatMap((f) => ["-i", f]), "-filter_complex", `${stems.map((_, i) => `[${i}:a]`).join("")}amix=inputs=${stems.length}:normalize=0[o]`, "-map", "[o]", "-ar", String(SR), pre]);
const MT = { i: -14, tp: -1.5, lra: 9 };
const mm = loudJson(pre, MT);
const mix = path.join(out, "mix.wav");
ff(["-i", pre, "-af", `${ln(mm, MT)},alimiter=limit=0.84:level=false`, "-ar", String(SR), mix]);
fs.rmSync(pre);
const report = {
  duration_s: D, sounds: plan.sounds.length, palette: plan.palette,
  voice: stats(voice), music: hasMusic ? stats(musicOut) : null, sfx: stats(sfxOut), mix: stats(mix),
  master_gain_db: +(-14 - Number(mm.input_i)).toFixed(2),
};
report.checks = {
  mix_lufs_ok: Math.abs(report.mix.lufs + 14) <= 1,
  mix_true_peak_ok: report.mix.true_peak_dbtp <= -1.4,
  sfx_peak_6db_under_voice: report.sfx.sample_peak_db <= report.voice.sample_peak_db - 6,
  sfx_momentary_under_voice: report.sfx.max_momentary_lufs === null || report.sfx.max_momentary_lufs <= report.voice.max_momentary_lufs,
};
fs.writeFileSync(path.join(out, "mix-report.json"), JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
