// Red Space Facts, batch 2: renders every Short listed in batch2/batch.json in one preview run, on GitHub only.
// Same pipeline as the Saturn Short (preview.mjs): Gemini voice at natural pace (Edge fallback), scenes cut on the
// measured sentence starts, real 3D through @remotion/three, a contact sheet and the channel QA per Short.
// Each Short's files land in <run>/<slug>/. The run fails if any Short fails QA.
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { narrate } from "../../production/index.mjs";
import { runQa } from "./qa.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "../../..");
const PUBLIC = join(ROOT, "src/skills/remotion-render/public");
const channel = JSON.parse(readFileSync(join(here, "channel.json"), "utf8"));
const FPS = 30, MAX_S = 30, TAIL_S = 0.6;
const STYLE = "Gripping, curious and confident, like a top science Shorts narrator. A touch quicker than conversational, clear articulation, a small lift on the question and on each number.";

// Solar System Scope textures (CC BY 4.0, https://www.solarsystemscope.com/textures/), fetched per run so no binary
// lands in the repo without its licence being read. Earth and Sun already live in public/lf2/red-space-facts/.
const TEXTURES = ["2k_jupiter.jpg", "2k_venus_atmosphere.jpg", "2k_mars.jpg", "2k_neptune.jpg"];
// CC0 ambience already registered for this channel in config/longform-audio-library.json (slot AMB_SPACE_DRONE).
// SOLSYS (https://github.com/ThomasAFink/SOLSYS, MIT): only its solsys/ physics package is checked out, at this commit.
const SOLSYS = { repo: "https://github.com/ThomasAFink/SOLSYS.git", commit: "839b92499860bc01fd68c44d13f0e1a66be09421" };
const DRONE = { url: "https://cdn.freesound.org/previews/20/20705_53896-hq.mp3", credit: "\"spacedrone3.wav\" by Elektrocell, CC0 1.0 (freesound 20705)" };

function fetchTo(url, file) {
  execFileSync("curl", ["-fsSL", "--retry", "4", "--retry-delay", "5", "--connect-timeout", "20", "--max-time", "120", "-o", file, url], { stdio: "inherit" });
  if (!existsSync(file) || statSync(file).size < 10000) throw new Error(`download too small or missing: ${url}`);
}

function prepareAssets(tools, needTextures = true) {
  mkdirSync(join(PUBLIC, "rsf"), { recursive: true });
  // A SOLSYS-plate Short draws no textured planets, so the texture host (which hung a run on 26 Dec) is not needed.
  for (const t of needTextures ? TEXTURES : []) {
    const f = join(PUBLIC, "rsf", t);
    if (!existsSync(f)) fetchTo(`https://www.solarsystemscope.com/textures/download/${t}`, f);
  }
  // Owner, 27 Dec 2026: no background sound on Red Space Facts Shorts; voice only.
  return { drone: null };
}

/** Voice only, padded to the video length (owner, 27 Dec 2026: no background sound on Red Space Facts). */
function voiceOnly(voice, seconds, out, loudness = false) {
  if (!loudness) {
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", voice, "-af", "aresample=44100,apad,alimiter=limit=0.95", "-t", seconds.toFixed(3), "-ar", "44100", "-b:a", "192k", out]);
    return null;
  }
  // Two-pass EBU R128 normalisation to the repo's -18 LUFS target (tools/audio-mix: -18 LUFS, TP <= -1.5 dBTP).
  const LN = "I=-18:TP=-1.5:LRA=11";
  let m = null;
  try { m = JSON.parse(execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "$0" -af "aresample=48000,loudnorm=${LN}:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p'`, voice]).toString()); } catch (e) { console.log("loudnorm pass 1 parse failed; single-pass loudnorm used", e.message); }
  const lin = m ? `:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true` : "";
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", voice, "-af", `aresample=48000,loudnorm=${LN}${lin},aresample=44100,apad`, "-t", seconds.toFixed(3), "-ar", "44100", "-b:a", "192k", out]);
  return m;
}

/** Former bed mix (voice under a ducked CC0 drone), no longer called. */
function mixBed(voice, drone, seconds, out) {
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", voice, "-stream_loop", "-1", "-i", drone, "-filter_complex",
    `[0:a]aresample=44100,apad,asplit=2[v1][v2];[1:a]aresample=44100,volume=0.55,afade=t=in:d=0.6,afade=t=out:st=${Math.max(0, seconds - 1).toFixed(2)}:d=1[m];[m][v1]sidechaincompress=threshold=0.04:ratio=8:attack=20:release=350[duck];[duck][v2]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[out]`,
    "-map", "[out]", "-t", seconds.toFixed(3), "-ar", "44100", "-b:a", "192k", out]);
}

async function voice(sample, outDir) {
  const ids = sample.scenes.map((s) => s.scene_id);
  const text = sample.scenes.map((s) => s.narration).join(" ");
  let n = null;
  const MAXS = sample.max_seconds || MAX_S;
  // Locked voice (sample.voice_lock, issue #41): Gemini Charon on one fixed model, the script text ONLY (issue #39: Gemini speaks any
  // style note aloud), a transcript check that fails on extra speech, and no fallback to another voice.
  const lock = sample.voice_lock || null;
  if (lock) {
    process.env.TTS_GEMINI_PLAIN = "1";
    process.env.TTS_GEMINI_MODEL = lock.model;
    process.env.TTS_MAX_EXTRA_RATIO = String(lock.max_extra_ratio || 1.2);
  }
  let lastErr = null;
  for (let take = 1; take <= 3; take++) {
    try {
      n = await narrate({ text, edgeVoice: channel.voice.tts_voice, outDir, name: "voice-track", style: lock ? null : STYLE, voice: lock ? lock.voice : null, fallback: !lock });
    } catch (e) { lastErr = e; n = null; console.log(`${sample.slug} voice take ${take} failed: ${String(e.message).slice(0, 300)}`); continue; }
    if (lock && n.engine !== `gemini:${lock.voice}`) throw new Error(`${sample.slug}: voice ${n.engine} is not the locked ${lock.voice}`);
    console.log(`${sample.slug} voice take ${take}: ${n.seconds.toFixed(2)}s, ${n.wpm} wpm, ${n.sentences.length} sentences (${n.engine})`);
    if (n.sentences.length === ids.length && n.seconds + TAIL_S <= MAXS - 0.3) break;
  }
  if (!n) throw lastErr || new Error(`${sample.slug}: no voice`);
  if (n.sentences.length !== ids.length) throw new Error(`${sample.slug}: voice produced ${n.sentences.length} sentences for ${ids.length} scenes`);
  if (n.seconds + TAIL_S > MAXS - 0.3) throw new Error(`${sample.slug}: narration is ${n.seconds.toFixed(2)}s at natural speed; cut words, never speed the voice`);
  return n;
}

/**
 * Sentence starts from speech recognition can land early when the first word is misheard (RSF-S1 run 52063400459: "Apophis"
 * heard as "a poppus" put sentence 2 at 4.80 s while the audio pause ran 5.23-5.71 s, so the scene cut and captions came ~0.9 s
 * early). Each sentence start after the first is snapped to the end of the audio pause that overlaps it (pause begins no later
 * than 0.5 s after the aligned start, ends within -0.3..+1.2 s of it), and that sentence's word times are re-mapped linearly onto
 * the corrected span. Sentences whose aligned start already sits on a pause barely move.
 */
function snapToPauses(narr) {
  const log = execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "$0" -af silencedetect=n=-40dB:d=0.15 -f null - 2>&1 || true`, narr.mp3]).toString();
  const sil = [];
  for (const m of log.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)) sil.push([+m[1], +m[2]]);
  const moves = [];
  narr.sentences.forEach((s, i) => {
    if (i === 0) return;
    const cands = sil.filter(([a, b]) => a <= s.start + 0.5 && b >= s.start - 0.3 && b <= s.start + 1.2);
    if (!cands.length) return;
    const [, end] = cands.reduce((x, y) => (Math.abs(y[1] - s.start) < Math.abs(x[1] - s.start) ? y : x));
    const ns = Math.max(0, end - 0.05), os = s.start, oe = s.end;
    if (Math.abs(ns - os) < 0.08 || ns >= oe - 0.3) return;
    for (const w of narr.words.filter((x) => x.sentence === i)) {
      const k = (t) => ns + ((t - os) / Math.max(0.01, oe - os)) * (oe - ns);
      w.start = Math.round(k(w.start) * 1000) / 1000; w.end = Math.round(k(Math.min(w.end, oe)) * 1000) / 1000;
    }
    moves.push({ sentence: i, from: os, to: ns });
    s.start = ns;
  });
  return moves;
}

async function one({ tools, slug, drone }) {
  const sample = JSON.parse(readFileSync(join(here, "batch2", `${slug}.json`), "utf8"));
  const sub = join(tools.outDir, slug);
  mkdirSync(sub, { recursive: true });
  const w = (name, c) => tools.write(`${slug}/${name}`, c);
  const sub_tools = { ...tools, outDir: sub, write: w };

  const narr = await voice(sample, sub);
  console.log(`${slug}: voice ${narr.seconds.toFixed(2)} s (${narr.engine})`);
  if (sample.snap_sentences_to_pauses) { const moves = snapToPauses(narr); console.log(`${slug}: sentence starts snapped to pauses: ${JSON.stringify(moves)}`); w("sentence-snap.json", moves); }
  const ids = sample.scenes.map((s) => s.scene_id);
  const totalS = Math.ceil((narr.seconds + TAIL_S) * FPS) / FPS;
  const timing = narr.sentences.map((s, i) => ({ id: ids[i], start_s: i === 0 ? 0 : s.start, end_s: i + 1 < ids.length ? narr.sentences[i + 1].start : totalS, voice_s: s.end - s.start, text: sample.scenes[i].narration }));
  const frames = Math.round(totalS * FPS);
  const scenes = timing.map((t) => ({ id: t.id, from: Math.round(t.start_s * FPS), dur: Math.round(t.end_s * FPS) - Math.round(t.start_s * FPS) }));
  const words = narr.words.map((x) => ({ text: x.text, start: x.start, end: x.end, sentence: x.sentence }));

  // SOLSYS plate (owner's selected reference system for this channel): Earth's real orbit rendered frame by frame
  // with SOLSYS's own physics, then played under the Remotion motion graphics.
  let track = null;
  let extra = {};
  if (sample.solsys && sample.solsys.scene_frames) {
    // Apophis-style plate: JPL Horizons data drawn with SOLSYS, keyed to every measured scene start.
    const sol = join(tools.outDir, ".solsys");
    if (!existsSync(join(sol, "solsys"))) {
      execFileSync("git", ["clone", "-q", "--filter=blob:none", "--sparse", "--no-checkout", SOLSYS.repo, sol], { stdio: "inherit" });
      execFileSync("git", ["-C", sol, "sparse-checkout", "set", "--no-cone", "/solsys/", "/LICENSE*"], { stdio: "inherit" });
      execFileSync("git", ["-C", sol, "checkout", "-q", SOLSYS.commit], { stdio: "inherit" });
    }
    const plate = join(sub, ".plate");
    mkdirSync(plate, { recursive: true });
    const scenesFile = join(plate, "scenes.json");
    writeFileSync(scenesFile, JSON.stringify(scenes));
    execFileSync("python3", ["-I", join(here, "solsys", sample.solsys.script), sol, plate, String(frames), String(FPS), scenesFile], { stdio: "inherit" });
    mkdirSync(join(PUBLIC, "rsf"), { recursive: true });
    execFileSync("ffmpeg", ["-y", "-v", "error", "-framerate", String(FPS), "-i", join(plate, "frames", "%05d.png"), "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", join(PUBLIC, "rsf", sample.solsys.plate_file)]);
    copyFileSync(join(plate, "thumb-plate-h.png"), join(PUBLIC, "rsf", "apophis-thumb-plate.png"));
    copyFileSync(join(plate, "thumb-plate-v.png"), join(PUBLIC, "rsf", "apophis-thumb-plate-v.png"));
    const tr = JSON.parse(readFileSync(join(plate, "track.json"), "utf8"));
    w("plate-data.json", { repo: SOLSYS.repo, commit: SOLSYS.commit, licence: "MIT", data: "JPL Horizons (NASA/JPL)", script: `platform/channels/red-space-facts/solsys/${sample.solsys.script}`, summary: { ...tr, frames: undefined } });
    execFileSync("bash", ["-c", `mkdir -p "$1/horizons" && cp "$0"/horizons/*.txt "$1/horizons/"`, plate, sub]);
    extra.track = tr.frames.map((x) => [x.view, x.date, x.alt_km]);
    // Opening clip (NASA SVS), cut to the first scene and cropped to 9:16. A failed download leaves the plate on screen.
    extra.hasClip = false;
    if (sample.clip) {
      try {
        const raw = join(sub, ".clip-src.mp4");
        fetchTo(sample.clip.url, raw);
        const dur = (scenes[0].dur / FPS + 0.4).toFixed(2);
        const fx = sample.clip.crop_x ?? 0.5;
        execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", String(sample.clip.start_s || 0), "-i", raw, "-t", dur, "-an", "-vf", `crop=ih*9/16:ih:(iw-ih*9/16)*${fx}:0,scale=1080:1920:flags=lanczos,fps=${FPS}`, "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", join(PUBLIC, "rsf", "svs5651-sats.mp4")]);
        extra.hasClip = true;
      } catch (e) { console.log(`clip unavailable, plate stays on screen in s1: ${e.message}`); w("clip-error.txt", String(e.message)); }
    }
  } else if (sample.solsys) {
    const sol = join(tools.outDir, ".solsys");
    if (!existsSync(join(sol, "solsys"))) {
      execFileSync("git", ["clone", "-q", "--filter=blob:none", "--sparse", "--no-checkout", SOLSYS.repo, sol], { stdio: "inherit" });
      execFileSync("git", ["-C", sol, "sparse-checkout", "set", "--no-cone", "/solsys/", "/LICENSE*"], { stdio: "inherit" });
      execFileSync("git", ["-C", sol, "checkout", "-q", SOLSYS.commit], { stdio: "inherit" });
    }
    const plate = join(sub, ".plate");
    // Key frames from the measured voice: Earth holds near perihelion until the July scene starts, and reaches aphelion when it ends.
    const at = (id, edge) => Math.round(timing.find((t) => t.id === id)[edge] * FPS);
    const keyFrames = sample.solsys.hold_until && sample.solsys.aphelion_at ? [at(sample.solsys.hold_until, "start_s"), at(sample.solsys.aphelion_at, "end_s")] : [Math.round(frames * 0.5), Math.round(frames * 0.7)];
    execFileSync("python3", ["-I", join(here, "solsys", sample.solsys.script), sol, plate, String(frames), String(FPS), keyFrames.join(",")], { stdio: "inherit" });
    mkdirSync(join(PUBLIC, "rsf"), { recursive: true });
    execFileSync("ffmpeg", ["-y", "-v", "error", "-framerate", String(FPS), "-i", join(plate, "frames", "%05d.png"), "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", join(PUBLIC, "rsf", `solsys-${slug}.mp4`)]);
    track = JSON.parse(readFileSync(join(plate, "track.json"), "utf8"));
    w("solsys.json", { repo: SOLSYS.repo, commit: SOLSYS.commit, licence: "MIT", script: `platform/channels/red-space-facts/solsys/${sample.solsys.script}`, summary: { ...track, frames: undefined } });
  }

  const audio = join(sub, "voice.mp3");
  const loud = voiceOnly(narr.mp3, totalS, audio, !!sample.loudnorm);
  if (loud) w("loudnorm-pass1.json", loud);
  copyFileSync(audio, join(sub, "narration.mp3"));
  w("script.md", `# ${sample.title}\n\n${sample.style_basis}\n\nVoice: ${narr.engine}, natural pace ${narr.wpm} wpm, playback speed 1. Narration is PROVISIONAL (hand-written, not from the script engine).\n\n${sample.scenes.map((s) => `**${s.scene_id}** (${s.treatment}): ${s.narration}`).join("\n\n")}\n`);
  w("upload.json", { channel: "Red Space Facts", handle: "@RedFACTS.I", youtube_channel_id: "UCfqnJ0Ssp8XMbFbpxsSR-JA", title: sample.title, description: sample.description, privacy_when_uploaded_by_repo: "private", audio_credit: "none (voice only)" });
  w("claims.json", sample.claims);
  w("scene-plan.json", { slug, composition: sample.composition, scenes: sample.scenes.map((s, i) => ({ ...s, start_s: timing[i].start_s, end_s: timing[i].end_s })) });

  const video = tools.renderComposition({ id: sample.composition, props: { scenes, words, track: track ? track.frames.map((x) => [x.date, x.r_mkm, x.v_kms]) : null, ...extra }, output: `${slug}/${slug}.mp4`, audio, durationInFrames: frames });
  if (sample.loudnorm) {
    // platform-safe pixel format (Remotion writes yuvj420p); audio copied untouched
    const fixed = video.replace(/\.mp4$/, ".yuv.mp4");
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", video, "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-color_range", "tv", "-c:a", "copy", "-movflags", "+faststart", fixed]);
    renameSync(fixed, video);
  }
  if (statSync(video).size > 60e6) {
    const small = video.replace(/\.mp4$/, ".small.mp4");
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", video, "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-maxrate", "14M", "-bufsize", "28M", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", small]);
    renameSync(small, video);
  }
  // Thumbnails: their own compositions (one idea, drawn from the same Horizons data), not a frame of the video.
  for (const t of sample.thumbnails || []) {
    try {
      const tv = tools.renderComposition({ id: t.composition, props: {}, output: `${slug}/.${t.file}.mp4`, durationInFrames: 1 });
      execFileSync("ffmpeg", ["-y", "-v", "error", "-i", tv, "-frames:v", "1", "-q:v", "2", join(sub, t.file)]);
    } catch (e) { console.log(`thumbnail ${t.file} failed: ${e.message}`); w(`${t.file}.error.txt`, String(e.message)); }
  }
  await tools.contactSheet({ video, output: `${slug}/contact-sheet.jpg`, scenes: timing.map((t, i) => ({ id: t.id, start_s: t.start_s, end_s: t.end_s, treatment: sample.scenes[i].treatment, objective: sample.scenes[i].visual_objective })) });
  const qa = await runQa({ tools: sub_tools, video, timing, sample, rate: 0, maxRate: 0, maxSeconds: sample.max_seconds || MAX_S, expectedFrames: frames });
  if (sample.technical_gates) {
    const r = spawnSync("python3", [join(ROOT, "qc/technical_gates.py"), video, "--format", "shorts", "--report", join(sub, "technical-gates.json")], { stdio: "inherit" });
    console.log(`${slug}: technical gates exit ${r.status}`);
  }
  return { slug, title: sample.title, passed: qa.passed, failures: qa.failures, duration_s: qa.duration_s, voice: narr.engine };
}

export default async function batch2({ tools }) {
  const { order } = JSON.parse(readFileSync(join(here, "batch2", "batch.json"), "utf8"));
  tools.stage("research_complete", "ok", { shorts: order.length });
  // A Short drawn only from diagrams (sample.textures === false) needs no planet textures either.
  const needTextures = order.some((slug) => { const x = JSON.parse(readFileSync(join(here, "batch2", `${slug}.json`), "utf8")); return !x.solsys && x.textures !== false; });
  console.log(`batch2: ${order.join(", ")}; textures ${needTextures ? "needed" : "not needed"}`);
  const { drone } = prepareAssets(tools, needTextures);
  console.log("batch2: assets ready");
  tools.stage("script_complete", "ok");
  const results = [];
  for (const slug of order) {
    try { results.push(await one({ tools, slug, drone })); }
    catch (e) { console.error(e); results.push({ slug, passed: false, failures: [String(e.message).slice(0, 400)] }); }
    tools.write("batch-report.json", results);
  }
  tools.stage("render_complete", "ok");
  const bad = results.filter((r) => !r.passed);
  tools.stage(bad.length ? "blocked" : "qa_passed", bad.length ? "failed" : "ok", { results });
  if (bad.length) throw new Error(`QA failed: ${bad.map((r) => `${r.slug}: ${r.failures.join("; ")}`).join(" | ")}`);
  tools.stage("preview_ready", "ok", { shorts: results.map((r) => r.slug) });
}
