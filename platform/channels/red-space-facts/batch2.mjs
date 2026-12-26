// Red Space Facts, batch 2: renders every Short listed in batch2/batch.json in one preview run, on GitHub only.
// Same pipeline as the Saturn Short (preview.mjs): Gemini voice at natural pace (Edge fallback), scenes cut on the
// measured sentence starts, real 3D through @remotion/three, a contact sheet and the channel QA per Short.
// Each Short's files land in <run>/<slug>/. The run fails if any Short fails QA.
import { execFileSync } from "node:child_process";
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
// The daily run (daily/batch.json) takes precedence over the Dec 23 batch (batch2/batch.json) when both exist.
const BATCH = existsSync(join(here, "daily", "batch.json")) ? "daily" : "batch2";
const STYLE = "Gripping, curious and confident, like a top science Shorts narrator. A touch quicker than conversational, clear articulation, a small lift on the question and on each number.";

// Solar System Scope textures (CC BY 4.0, https://www.solarsystemscope.com/textures/), fetched per run so no binary
// lands in the repo without its licence being read. Earth and Sun already live in public/lf2/red-space-facts/.
const TEXTURES = ["2k_jupiter.jpg", "2k_venus_atmosphere.jpg", "2k_mars.jpg", "2k_neptune.jpg"];
// CC0 ambience already registered for this channel in config/longform-audio-library.json (slot AMB_SPACE_DRONE).
const DRONE = { url: "https://cdn.freesound.org/previews/20/20705_53896-hq.mp3", credit: "\"spacedrone3.wav\" by Elektrocell, CC0 1.0 (freesound 20705)" };

function fetchTo(url, file) {
  execFileSync("curl", ["-fsSL", "--retry", "4", "--retry-delay", "5", "-o", file, url], { stdio: "inherit" });
  if (!existsSync(file) || statSync(file).size < 10000) throw new Error(`download too small or missing: ${url}`);
}

/** Real pictures for RedSpaceStills: download the listed NASA file, crop to the given fractions, scale to `out`. */
function prepareImages(sample, outDir) {
  const dir = join(PUBLIC, "rsf", "daily");
  mkdirSync(dir, { recursive: true });
  const dims = {};
  for (const im of sample.images || []) {
    const raw = join(outDir, `.${im.id}.src`);
    fetchTo(im.url, raw);
    let crop, ow, oh;
    if (im.crop?.mode === "fit") {
      // keep the whole photo (no crop); RedSpaceStills shows it full width over a blurred copy
      const [sw, sh] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", raw]).toString().trim().split(",").map(Number);
      ow = Math.min(sw, 2160); oh = Math.round(sh * ow / sw);
      console.log(`${im.id}: source ${sw}x${sh}, kept whole at ${ow}x${oh}`);
      execFileSync("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", `scale=${ow}:${oh}:flags=lanczos`, "-q:v", "2", join(dir, `${im.id}.jpg`)]);
      dims[im.id] = { w: ow, h: oh, fit: true };
      continue;
    }
    if (Array.isArray(im.crop)) {
      const [x, y, w, h] = im.crop;
      [ow, oh] = im.out;
      crop = `crop=iw*${w}:ih*${h}:iw*${x}:ih*${y}`;
    } else {
      // {"focus":[fx,fy]}: the largest 9:16 window of the photo, centred on the focus point. Used when the
      // photo's size is not known ahead of time (the script writer can't download it outside CI).
      const [sw, sh] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", raw]).toString().trim().split(",").map(Number);
      const [fx, fy] = im.crop?.focus || [0.5, 0.5];
      let cw = sw, ch = Math.round(sw * 16 / 9);
      if (ch > sh) { ch = sh; cw = Math.round(sh * 9 / 16); }
      const cx = Math.round(Math.max(0, Math.min(sw - cw, fx * sw - cw / 2))), cy = Math.round(Math.max(0, Math.min(sh - ch, fy * sh - ch / 2)));
      crop = `crop=${cw}:${ch}:${cx}:${cy}`;
      oh = Math.min(2880, Math.max(1920, ch)); ow = Math.round(oh * 9 / 16);
      console.log(`${im.id}: source ${sw}x${sh}, window ${cw}x${ch} at ${cx},${cy}, out ${ow}x${oh}${ch < 1920 ? " (UPSCALED: check sharpness)" : ""}`);
    }
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", `${crop},scale=${ow}:${oh}:flags=lanczos`, "-q:v", "2", join(dir, `${im.id}.jpg`)]);
    dims[im.id] = { w: ow, h: oh };
  }
  return dims;
}

function prepareAssets(tools) {
  mkdirSync(join(PUBLIC, "rsf"), { recursive: true });
  for (const t of TEXTURES) {
    const f = join(PUBLIC, "rsf", t);
    if (!existsSync(f)) fetchTo(`https://www.solarsystemscope.com/textures/download/${t}`, f);
  }
  // Owner, 27 Dec 2026: no background sound on Red Space Facts Shorts; voice only.
  return { drone: null };
}

/** Voice only, padded to the video length (owner, 27 Dec 2026: no background sound on Red Space Facts). */
function voiceOnly(voice, seconds, out) {
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", voice, "-af", "aresample=44100,apad,alimiter=limit=0.95", "-t", seconds.toFixed(3), "-ar", "44100", "-b:a", "192k", out]);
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
  for (let take = 1; take <= 3; take++) {
    n = await narrate({ text, edgeVoice: channel.voice.tts_voice, outDir, name: "voice-track", style: STYLE });
    console.log(`${sample.slug} voice take ${take}: ${n.seconds.toFixed(2)}s, ${n.wpm} wpm, ${n.sentences.length} sentences`);
    if (n.sentences.length === ids.length && n.seconds + TAIL_S <= MAX_S - 0.3) break;
  }
  if (n.sentences.length !== ids.length) throw new Error(`${sample.slug}: voice produced ${n.sentences.length} sentences for ${ids.length} scenes`);
  if (n.seconds + TAIL_S > MAX_S - 0.3) throw new Error(`${sample.slug}: narration is ${n.seconds.toFixed(2)}s at natural speed; cut words, never speed the voice`);
  return n;
}

async function one({ tools, slug, drone }) {
  const sample = JSON.parse(readFileSync(join(here, BATCH, `${slug}.json`), "utf8"));
  const sub = join(tools.outDir, slug);
  mkdirSync(sub, { recursive: true });
  const w = (name, c) => tools.write(`${slug}/${name}`, c);
  const sub_tools = { ...tools, outDir: sub, write: w };

  const narr = await voice(sample, sub);
  const ids = sample.scenes.map((s) => s.scene_id);
  const totalS = Math.ceil((narr.seconds + TAIL_S) * FPS) / FPS;
  const timing = narr.sentences.map((s, i) => ({ id: ids[i], start_s: i === 0 ? 0 : s.start, end_s: i + 1 < ids.length ? narr.sentences[i + 1].start : totalS, voice_s: s.end - s.start, text: sample.scenes[i].narration }));
  const frames = Math.round(totalS * FPS);
  const scenes = timing.map((t) => ({ id: t.id, from: Math.round(t.start_s * FPS), dur: Math.round(t.end_s * FPS) - Math.round(t.start_s * FPS) }));
  const words = narr.words.map((x) => ({ text: x.text, start: x.start, end: x.end, sentence: x.sentence }));

  const audio = join(sub, "voice.mp3");
  voiceOnly(narr.mp3, totalS, audio);
  w("script.md", `# ${sample.title}\n\n${sample.style_basis}\n\nVoice: ${narr.engine}, natural pace ${narr.wpm} wpm, playback speed 1. Narration is PROVISIONAL (hand-written, not from the script engine).\n\n${sample.scenes.map((s) => `**${s.scene_id}** (${s.treatment}): ${s.narration}`).join("\n\n")}\n`);
  w("upload.json", { channel: "Red Space Facts", handle: "@RedFACTS.I", youtube_channel_id: "UCfqnJ0Ssp8XMbFbpxsSR-JA", title: sample.title, description: sample.description, privacy_when_uploaded_by_repo: "private", audio_credit: "none (voice only)", topic_research: sample.topic_research || null, review_of_last_posts: sample.review_of_last_posts || null });
  w("claims.json", sample.claims);
  w("scene-plan.json", { slug, composition: sample.composition, scenes: sample.scenes.map((s, i) => ({ ...s, start_s: timing[i].start_s, end_s: timing[i].end_s })) });

  const extra = sample.images ? { visuals: sample.scenes.map((s) => s.visual), images: prepareImages(sample, sub) } : {};
  const video = tools.renderComposition({ id: sample.composition, props: { scenes, words, ...extra }, output: `${slug}/${slug}.mp4`, audio, durationInFrames: frames });
  // A detailed still-photo Short came out of the renderer at 210 MB (run 51707184991), over GitHub's 100 MB file
  // limit, so it never reached the renders branch. Re-encode anything big to YouTube's recommended range first.
  if (statSync(video).size > 60e6) {
    const small = video.replace(/\.mp4$/, ".small.mp4");
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", video, "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-maxrate", "14M", "-bufsize", "28M", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", small]);
    renameSync(small, video);
    console.log(`${slug}: re-encoded to ${(statSync(video).size / 1e6).toFixed(1)} MB`);
  }
  await tools.contactSheet({ video, output: `${slug}/contact-sheet.jpg`, scenes: timing.map((t, i) => ({ id: t.id, start_s: t.start_s, end_s: t.end_s, treatment: sample.scenes[i].treatment, objective: sample.scenes[i].visual_objective })) });
  const qa = await runQa({ tools: sub_tools, video, timing, sample, rate: 0, maxRate: 0, maxSeconds: MAX_S, expectedFrames: frames });
  return { slug, title: sample.title, passed: qa.passed, failures: qa.failures, duration_s: qa.duration_s, voice: narr.engine };
}

export default async function batch2({ tools }) {
  const { order } = JSON.parse(readFileSync(join(here, BATCH, "batch.json"), "utf8"));
  tools.stage("research_complete", "ok", { shorts: order.length });
  const { drone } = prepareAssets(tools);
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
