#!/usr/bin/env node
/**
 * One channel, one new Short, end to end, with a real reference engine executing in the render.
 *   node platform/nrp/run-channel.mjs <channel> --out <dir> [--engines <dir>]
 * Steps: clone the pinned engines, claim gate against freshly fetched sources, Kokoro narration (first variant that fits),
 * timing.json, render through doorlessai/explainer-video, event-driven SFX + original music, two-pass loudness mix,
 * stems, QA metrics, contact sheet, reports. Nothing is uploaded or published.
 */
import { spawnSync, execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { verifyClaims } from "./lib/claims.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const args = process.argv.slice(2);
const channel = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const OUT = resolve(opt("--out", join(REPO, "data/new-reference-production", channel)));
const ENG = resolve(opt("--engines", join(process.env.RUNNER_TEMP || "/tmp", "nrp-engines")));
const PY = process.platform === "win32" ? "python" : "python3";
if (!channel) throw new Error("usage: run-channel.mjs <channel> --out <dir>");

const sh = (cmd, a, o = {}) => { const r = spawnSync(cmd, a, { encoding: "utf8", maxBuffer: 1 << 28, ...o }); if (r.status !== 0) throw new Error(`${cmd} ${a.slice(0, 3).join(" ")} failed (${r.status}): ${String(r.stderr || r.stdout).slice(-900)}`); return r; };
const log = (...m) => console.log("[nrp]", ...m);
const dur = (f) => parseFloat(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).stdout);
const J = (f, v) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(v, null, 2)); };

const pins = JSON.parse(readFileSync(join(HERE, "ref-engines.json"), "utf8")).repos;
const chDir = join(HERE, "channels", channel);
const story = await import(pathToFileURL(join(chDir, "story.mjs")).href);
const cfg = (await import(pathToFileURL(join(chDir, "channel.mjs")).href)).default;
for (const d of ["", "audio", "frames", "reports"]) mkdirSync(join(OUT, d), { recursive: true });

// 1. engines at pinned commits (a real clone, a real install, recorded)
const engineLog = [];
function cloneEngine(repo, dest) {
  const p = pins[repo]; if (!p) throw new Error(`no pin for ${repo}`);
  if (!existsSync(join(dest, ".git"))) {
    mkdirSync(dest, { recursive: true });
    sh("git", ["init", "-q"], { cwd: dest }); sh("git", ["remote", "add", "origin", p.url + ".git"], { cwd: dest });
    sh("git", ["fetch", "--depth", "1", "origin", p.sha], { cwd: dest }); sh("git", ["checkout", "-q", "FETCH_HEAD"], { cwd: dest });
  }
  const head = sh("git", ["rev-parse", "HEAD"], { cwd: dest }).stdout.trim();
  if (head !== p.sha) throw new Error(`${repo} is at ${head}, pinned ${p.sha}`);
  engineLog.push({ repo, sha: head, license: p.license, url: p.url, dir: dest });
  log("engine", repo, head.slice(0, 10), p.license);
  return dest;
}
// A channel with its own render hook (cfg.render) is rendered by its reference engine, so explainer-video is not cloned for it.
let EXP = null;
if (!cfg.render) {
  EXP = cloneEngine("doorlessai/explainer-video", join(ENG, "explainer-video"));
  log("npm ci in explainer-video");
  const npmci = sh("npm", ["ci", "--no-audit", "--no-fund"], { cwd: EXP, shell: process.platform === "win32" });
  writeFileSync(join(OUT, "reports/engine-install.log"), (npmci.stdout + npmci.stderr).slice(-6000));
}
const extra = {};
for (const r of cfg.engines || []) extra[r] = cloneEngine(r, join(ENG, r.split("/")[1]));

// 2. claim gate
log("claim gate");
const gate = await verifyClaims({ sources: story.SOURCES || { nasa: story.SRC.nasa, wp: story.SRC.wp }, claims: story.CLAIMS, outFile: join(OUT, "reports/claim-gate.json") });
log("claim gate passed", gate.rows ? gate.rows.length : "");
// a channel built on structured data (not prose) recomputes its numbers from the fetched data and fails the run if the story disagrees
let facts = null;
if (story.verify) {
  facts = await story.verify({ fetchJson: async (u) => { const r = await fetch(u, { headers: { "User-Agent": "NewReferenceProduction/1.0" } }); if (!r.ok) throw new Error(u + " -> " + r.status); return r.json(); } });
  J(join(OUT, "reports/data-verify.json"), facts); log("data verify passed");
}

// 3. narration: first variant whose audio fits the limit
const env = { ...process.env, TTS_PROVIDER: "kokoro", KOKORO_VOICE: "bm_george", KOKORO_MODEL: process.env.KOKORO_MODEL || "/tmp/kk/kokoro-v1.0.onnx", KOKORO_VOICES: process.env.KOKORO_VOICES || "/tmp/kk/voices-v1.0.bin" };
let chosen = null;
for (let v = 0; v < story.VARIANTS.length; v++) {
  const sents = story.VARIANTS[v], d = join(OUT, "audio", `variant-${v}`); mkdirSync(d, { recursive: true });
  writeFileSync(join(d, "script.txt"), sents.map((s) => s.text).join(" ") + "\n");
  if (cfg.tts) {
    // a channel may bring its own narrator (same outputs as tts_kokoro.py, plus the scene of each sentence)
    writeFileSync(join(d, "sentences.json"), JSON.stringify(sents.map((s) => ({ scene: s.scene, text: s.text }))));
    sh(PY, [cfg.tts.script, "--voice", cfg.tts.voice || "default", ...(cfg.tts.args || []), "--file", join(d, "script.txt"), "--sentences", join(d, "sentences.json"), "--mp3", join(d, "voice.mp3"), "--srt", join(d, "voice.srt"), "--words", join(d, "words.json")], { env, cwd: REPO });
  } else sh(PY, [join(REPO, "platform/production/tts_kokoro.py"), "--voice", "bm_george", "--speed", "1.0", "--file", join(d, "script.txt"), "--mp3", join(d, "voice.mp3"), "--srt", join(d, "voice.srt"), "--words", join(d, "words.json")], { env, cwd: REPO });
  const words = JSON.parse(readFileSync(join(d, "words.json"), "utf8")), len = dur(join(d, "voice.mp3"));
  log(`variant ${v}: narration ${len.toFixed(2)} s, ${words.sentences.length} sentences (script has ${sents.length})`);
  if (words.sentences.length !== sents.length) { log("sentence count mismatch, trying next variant"); continue; }
  if (len <= story.MAX_NARRATION_SECONDS) { chosen = { v, d, sents, words, len }; break; }
}
if (!chosen) throw new Error("no script variant fits the narration limit, nothing rendered");
const D = Math.min(story.MAX_VIDEO_SECONDS || 30, +(chosen.len + 1.2).toFixed(2));
const timing = { duration: D, sentences: chosen.sents.map((s, i) => ({ scene: s.scene, text: s.text, start: i === 0 ? 0 : +chosen.words.sentences[i].start.toFixed(3), end: +chosen.words.sentences[i].end.toFixed(3) })), words: chosen.words.words.map((w) => ({ text: w.text, start: w.start, end: w.end })) };
J(join(OUT, "reports/timing.json"), timing);
cpSync(join(chosen.d, "voice.mp3"), join(OUT, "audio/voice.mp3")); cpSync(join(chosen.d, "voice.srt"), join(OUT, "audio/voice.srt"));
writeFileSync(join(OUT, "script.md"), `# ${story.META.title}\n\n${chosen.sents.map((s) => `- [${s.scene}] ${s.text}  (claims: ${(s.claims || []).join(", ") || "editorial question"})`).join("\n")}\n`);

// 4. place the scene and its engine files inside the explainer-video clone, then render with the engine's own renderer
const silent = join(OUT, "silent.mp4");
let hooked = null;
if (cfg.render) {
  hooked = await cfg.render({ extra, timing, D, silent, sh, OUT, ENG, log, facts, story });
  writeFileSync(join(OUT, "reports/render.log"), "rendered by the channel render hook (reference engine); see reports/openamm-*.log\n" + JSON.stringify(hooked.evidence, null, 2));
  log("rendered", silent, dur(silent).toFixed(2), "s");
}
const sceneDir = EXP && join(EXP, "nrp", channel);
if (!hooked) {
  mkdirSync(sceneDir, { recursive: true });
  cpSync(join(chDir, "scene.html"), join(sceneDir, "scene.html")); J(join(sceneDir, "timing.json"), timing);
  cfg.stage && (await cfg.stage({ EXP, extra, sceneDir, sh }));
}
const rv = hooked ? { status: 0 } : spawnSync("node", ["core/render/render-video.mjs", `nrp/${channel}/scene.html`, "--aspect", "9:16", "--fps", "30", "--duration", String(D), "--out", silent], { cwd: EXP, encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH || process.env.CHROME_BIN || "" } });
if (!hooked) {
  writeFileSync(join(OUT, "reports/render.log"), (rv.stdout || "") + (rv.stderr || ""));
  if (rv.status !== 0) throw new Error("render failed: " + String(rv.stderr || rv.stdout).slice(-1200));
  log("rendered", silent, dur(silent).toFixed(2), "s");
}

// 5. what the scene itself reported: sound events and engine evidence
const probe = join(OUT, "reports/probe.mjs");
if (!hooked) writeFileSync(probe, `import { startStaticServer, REPO_ROOT } from "${pathToFileURL(join(EXP, "core/render/server.mjs")).href}";
import { launchHeadlessBrowser } from "${pathToFileURL(join(EXP, "core/render/browser.mjs")).href}";
const srv = await startStaticServer({ rootDir: REPO_ROOT }); const b = await launchHeadlessBrowser(); const pg = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
const msgs = []; pg.on("console", (m) => msgs.push(m.type() + ": " + m.text())); pg.on("pageerror", (e) => msgs.push("pageerror: " + e.message));
await pg.goto(srv.baseUrl + "/nrp/${channel}/scene.html?aspect=9:16&capture=1", { waitUntil: "networkidle" });
await pg.waitForFunction(() => window.READY === true, null, { timeout: 20000 });
const r = await pg.evaluate(() => ({ events: window.NRP_EVENTS, evidence: window.NRP_EVIDENCE, model: window.NRP_MODEL }));
r.console = msgs; console.log(JSON.stringify(r)); await b.close(); await srv.close?.(); process.exit(0);`);
let probed;
if (hooked) probed = { events: hooked.events, evidence: hooked.evidence, console: [] };
else { const pr = sh("node", [probe], { cwd: EXP, env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH || process.env.CHROME_BIN || "" } }); probed = JSON.parse(pr.stdout.trim().split("\n").pop()); }
J(join(OUT, "reports/scene-events.json"), probed.events); J(join(OUT, "reports/engine-evidence.json"), { ...probed.evidence, console: probed.console });

// 6. sound: stems, then the mix
const A = join(OUT, "audio");
sh("ffmpeg", ["-y", "-v", "error", "-i", join(A, "voice.mp3"), "-af", `aresample=44100,apad=whole_dur=${D}`, "-ac", "2", "-t", String(D), join(A, "stem-voice.wav")]);
const hits = timing.sentences.slice(1).map((s) => s.start.toFixed(2)).join(",");
// a channel can switch the music bed off (cfg.music === false): the stem is then digital silence, so the mix below is unchanged
if (cfg.music === false) { sh("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", String(D), join(A, "stem-music.wav")]); log("music bed off for this channel (silent stem)"); }
else sh(PY, [join(REPO, "platform/production/music.py"), join(A, "stem-music.wav"), "--mood", cfg.mood, "--seconds", String(D), "--hits", hits, "--seed", "11"]);
J(join(A, "scene-events.json"), probed.events);
if (cfg.sfx) await cfg.sfx({ timing, D, A, OUT, events: probed.events, sh, log, REPO, PY });
else sh(PY, [join(HERE, "lib/sfx.py"), join(A, "scene-events.json"), join(A, "stem-sfx.wav"), "--seconds", String(D), "--palette", cfg.palette]);
const pre = join(A, "premix.wav");
sh("ffmpeg", ["-y", "-v", "error", "-i", join(A, "stem-voice.wav"), "-i", join(A, "stem-music.wav"), "-i", join(A, "stem-sfx.wav"), "-filter_complex",
  `[1:a]volume=0.42[m];[0:a]asplit=2[v1][v2];[m][v1]sidechaincompress=threshold=0.03:ratio=10:attack=15:release=400[md];[2:a]volume=0.8[s];[md][v2][s]amix=inputs=3:duration=first:normalize=0[o]`, "-map", "[o]", "-t", String(D), "-ar", "44100", pre]);
const measure = sh("ffmpeg", ["-hide_banner", "-nostats", "-i", pre, "-af", "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr;
const m = JSON.parse(measure.slice(measure.lastIndexOf("{"), measure.lastIndexOf("}") + 1));
const final = join(A, "mix-18lufs.wav");
sh("ffmpeg", ["-y", "-v", "error", "-i", pre, "-af", `loudnorm=I=-18:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,apad=whole_dur=${D}`, "-t", String(D), "-ar", "44100", final]);
const chk = sh("ffmpeg", ["-hide_banner", "-nostats", "-i", final, "-af", "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr;
const fm = JSON.parse(chk.slice(chk.lastIndexOf("{"), chk.lastIndexOf("}") + 1));
const loud = { integrated_lufs: +fm.input_i, true_peak_dbtp: +fm.input_tp, lra: +fm.input_lra, pass: +fm.input_i >= -20 && +fm.input_i <= -17 && +fm.input_tp <= -1 };
J(join(OUT, "reports/loudness.json"), loud); log("loudness", loud);

const mp4 = join(OUT, `${channel}-short.mp4`);
sh("ffmpeg", ["-y", "-v", "error", "-i", silent, "-i", final, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(D), mp4]);
// Optional Remotion pass (cfg.compose): integrates picture, mix and subtitles. The plain ffmpeg mux above stays as the fallback.
if (cfg.compose) {
  try {
    const comp = await cfg.compose({ silent, final, mp4, timing, D, sh, OUT, log });
    log("compose hook:", JSON.stringify({ ok: comp.ok, replaced: !!comp.replaced_plain_mux }));
  } catch (e) {
    log("compose hook failed, plain ffmpeg mux kept:", String(e.message).slice(0, 400));
    mkdirSync(join(OUT, "reports/remotion"), { recursive: true });
    writeFileSync(join(OUT, "reports/remotion/compose.json"), JSON.stringify({ ok: false, error: String(e.message).slice(0, 2000), note: "plain ffmpeg mux used" }, null, 2));
  }
}
rmSync(silent, { force: true });

// 7. QA: real frames, motion, contact sheet
const fps = 30, N = 18;
for (let i = 0; i < N; i++) { const t = ((i + 0.5) / N) * (dur(mp4) - 0.05); sh("ffmpeg", ["-y", "-v", "error", "-ss", t.toFixed(2), "-i", mp4, "-frames:v", "1", "-vf", "scale=360:-1", join(OUT, "frames", `f${String(i).padStart(2, "0")}.png`)]); }
sh("ffmpeg", ["-y", "-v", "error", "-framerate", "1", "-i", join(OUT, "frames/f%02d.png"), "-vf", "tile=6x3:padding=6:color=0x03050a", "-frames:v", "1", join(OUT, "contact-sheet.png")]);
const probeV = JSON.parse(sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate,codec_name,nb_frames", "-of", "json", mp4]).stdout).streams[0];
// motion: frame-to-frame luma difference sampled at 4 fps; a static slide scores ~0
const motion = sh("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4, "-vf", "fps=4,scale=108:-1,format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-an", "-f", "null", "-"]).stdout;
const ys = [...motion.matchAll(/YAVG=([\d.]+)/g)].map((x) => +x[1]);
const per = ys.length ? ys : [0];
const static_frames = per.filter((y) => y < 0.15).length;
const qa = { channel, size: `${probeV.width}x${probeV.height}`, codec: probeV.codec_name, fps: probeV.r_frame_rate, duration_s: +dur(mp4).toFixed(2), within_30s: dur(mp4) <= 30.05, vertical_1080x1920: probeV.width === 1080 && probeV.height === 1920, loudness: loud, motion: { samples_4fps: per.length, mean_frame_difference: +(per.reduce((a, b) => a + b, 0) / per.length).toFixed(3), near_static_samples: static_frames, near_static_share: +(static_frames / per.length).toFixed(3) }, narration_variant: chosen.v, narration_s: +chosen.len.toFixed(2), sound_events: probed.events.length, engines: engineLog.map(({ repo, sha, license }) => ({ repo, sha, license })), claim_gate: "passed", uploaded: false };
J(join(OUT, "reports/qa-metrics.json"), qa);
cpSync(join(OUT, "reports/claim-gate.json"), join(OUT, "source-manifest.json"));
log("done", mp4, JSON.stringify(qa.motion));
