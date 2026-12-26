/**
 * Gray Matter story Shorts (sample modules with kind "story"). Same rules as preview.mjs: claims copied from
 * fetched sources and checked before anything renders, natural-pace voice that is never sped up, 30 s limit,
 * white explanatory scenes, QA by qa.mjs. Different pictures: each story names its own treatments from
 * src/skills/remotion-render/channels/gray-matter/stories/compositions.jsx, so the videos do not share a template.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runQa } from "./qa.mjs";
import { narrate } from "../../production/index.mjs";
import { fetchAnima, validators } from "./preview.mjs";
import { buildFigures } from "./figures.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const require = createRequire(join(ROOT, "package.json"));
const sharp = require("sharp");
const channel = JSON.parse(readFileSync(join(HERE, "channel.json"), "utf8"));
const LIMIT = channel.format.max_seconds, FPS = channel.format.fps, TAIL_S = 0.45;

const norm = (x) => x.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\"/g, '"').replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

function verifyExcerpts(S) {
  const missing = [];
  for (const c of S.claims) {
    const file = S.sourceFiles[c.source_id];
    if (!file || !existsSync(join(HERE, file))) { missing.push(`${c.claim_id}: no fetched file for ${c.source_id}`); continue; }
    if (!norm(readFileSync(join(HERE, file), "utf8")).includes(norm(c.excerpt))) missing.push(`${c.claim_id}: excerpt not found in ${file}`);
  }
  if (missing.length) throw new Error(`claim excerpts are not in the fetched sources: ${missing.join("; ")}`);
  return { checked: S.claims.length, files: S.sourceFiles };
}

/** Plates as data URIs with their own pixel size; a plate with mask "cyan" also gets the mask of its cyan colouring (Gray739). */
async function loadPlates(S) {
  const out = {};
  for (const p of S.plates) {
    const file = join(HERE, p.file);
    const meta = await sharp(file).metadata();
    const img = await sharp(file).flatten({ background: "#FFFFFF" }).resize(Math.max(1400, meta.width), null, { kernel: "lanczos3" }).png().toBuffer();
    const entry = { uri: `data:image/png;base64,${img.toString("base64")}`, w: meta.width, h: meta.height };
    if (p.mask === "cyan") {
      const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const mask = Buffer.alloc(info.width * info.height * 4);
      let area = 0;
      for (let i = 0; i < info.width * info.height; i++) {
        const r = data[i * info.channels], g = data[i * info.channels + 1], b = data[i * info.channels + 2];
        const hit = r < 150 && g > 150 && b > 150 && g - r > 50;
        mask[i * 4] = mask[i * 4 + 1] = mask[i * 4 + 2] = 255; mask[i * 4 + 3] = hit ? 255 : 0;
        if (hit) area++;
      }
      if (area < 1500) throw new Error(`${p.id}: cyan mask only has ${area} pixels`);
      const up = await sharp(mask, { raw: { width: info.width, height: info.height, channels: 4 } }).resize(info.width * 2, info.height * 2, { kernel: "cubic" }).blur(1.1).png().toBuffer();
      entry.mask = `data:image/png;base64,${up.toString("base64")}`;
      entry.mask_area_px = area;
    }
    out[p.id] = entry;
  }
  return out;
}

async function synthesise(S, outDir) {
  let narration = null;
  for (let take = 1; take <= 3; take++) {
    narration = await narrate({ text: S.sentences.map((s) => s.text).join(" "), edgeVoice: channel.voice.tts_voice, outDir, name: "voice-track" });
    console.log(`voice take ${take}: ${narration.seconds.toFixed(2)}s, ${narration.wpm} wpm`);
    if (narration.seconds + TAIL_S <= LIMIT - 0.2) break;
  }
  if (narration.sentences.length !== S.sentences.length) throw new Error(`voice produced ${narration.sentences.length} sentences for ${S.sentences.length} script sentences`);
  if (narration.seconds + TAIL_S > LIMIT - 0.2) throw new Error(`narration is ${narration.seconds.toFixed(2)}s at natural speed, over the ${LIMIT}s limit; shorten the script, the voice is never sped up`);
  const timed = narration.sentences.map((s, i) => ({ index: i, start: s.start, end: s.end, duration: s.end - s.start }));
  return { timed, narration, total: narration.seconds };
}

function captionChunks(S, timed) {
  return timed.flatMap((p) => {
    const words = S.sentences[p.index].text.split(" "), chunks = [];
    let line = "";
    for (const w of words) { if (`${line} ${w}`.trim().length > 34) { chunks.push(line); line = w; } else line = `${line} ${w}`.trim(); }
    if (line) chunks.push(line);
    const chars = chunks.reduce((s, c) => s + c.length, 0);
    let t = p.start;
    return chunks.map((text) => { const from = t; t += (text.length / chars) * p.duration; return { text, from: Math.round(from * FPS), to: Math.round(t * FPS) }; });
  });
}

export default async function storyPreview({ key, runId, outDir, tools, SAMPLE: S }) {
  const v = validators();
  tools.write("excerpt-check.json", verifyExcerpts(S));
  if (S.seo) tools.write("seo.json", S.seo);
  const pkg0 = S.scriptPackage;
  tools.write("story-outline.md", ["# Gray Matter story: outline", "", `Topic: ${pkg0.topic}`, `Status: ${pkg0.provisional}`, "", `Question: ${pkg0.blueprint.central_question}`, "", `Thesis: ${pkg0.blueprint.thesis}`, "", ...pkg0.blueprint.beats.map((b) => `- ${b.beat_id} (${b.role}): ${b.purpose} [${b.claim_ids.join(", ")}]`), ""].join("\n"));
  tools.write("script-draft.md", ["# Script draft. PROVISIONAL: hand-planned sample, not from the script engine", "", ...S.sentences.map((s) => `${s.sentence_id}. ${s.text}  \n   claims: ${s.claim_ids.join(", ")}`), "", "## Sources", ...pkg0.sources.map((s) => `- ${s.source_id}: ${s.title}. ${s.journal}. doi:${s.doi}. Fetched from ${s.url}`), ""].join("\n"));
  tools.write("claims.json", S.claims);
  tools.stage("research_complete", "running", { note: "claim records copied from fetched sources, see claims.json and excerpt-check.json" });
  tools.stage("blueprint_complete", "running");
  tools.stage("script_complete", "running", { provisional: pkg0.provisional });

  const plates = await loadPlates(S);
  // Samples that set `anima` get the Anima-kit neuron and synapse (owner's chosen system for this channel), audited by Anima's bio-audit.
  let figures = null;
  if (S.anima) {
    const fig = await buildFigures(fetchAnima(), channel.palette);
    figures = { css: fig.css, neuron: fig.neuron, synapse: fig.synapse };
    tools.write("anima.json", { repository: channel.anima.repository, commit: channel.anima.commit, licence: channel.anima.licence, bio_audit: fig.audit });
  }
  tools.stage("visual_complete", "running");

  const { timed, narration, total } = await synthesise(S, outDir);
  copyFileSync(narration.mp3, join(outDir, "voice-preview.mp3"));
  const rate = `natural, ${narration.engine}, ${narration.wpm} wpm, playback speed ${narration.playback_speed}`;
  tools.write("narration.json", { engine: narration.engine, seconds: narration.seconds, wpm: narration.wpm, playback_speed: narration.playback_speed, notes: narration.notes });
  tools.stage("voice_complete", "running", { rate });

  const frames = (s) => Math.round(s * FPS);
  const totalFrames = Math.ceil((total + TAIL_S) * FPS);
  const bounds = S.scenePlan.map((_, i) => ({ from: i === 0 ? 0 : frames(timed[i].start), to: i === S.scenePlan.length - 1 ? totalFrames : frames(timed[i + 1].start) }));
  const scenes = S.scenePlan.map((sc, i) => ({ treatment: sc.treatment, from: bounds[i].from, duration: bounds[i].to - bounds[i].from, ...sc.data }));
  const plan = {
    channel: key, production_run: runId, format: "short",
    scenes: S.scenePlan.map((sc, i) => {
      const s = S.sentences.find((x) => x.sentence_id === sc.sentence);
      return { scene_id: `sc${i + 1}`, narration: s.text, main_point: sc.main_point, visual_objective: sc.visual_objective, treatment: sc.treatment, background: "white", skill: "remotion story composition (GrayMatterStory)", assets: sc.assets, animation: sc.animation || sc.treatment, on_screen_text: sc.on_screen_text, claim_ids: s.claim_ids, data_sources: [...new Set(s.claim_ids.map((id) => S.claims.find((c) => c.claim_id === id).source_url))], transition: sc.transition, start_s: bounds[i].from / FPS, end_s: bounds[i].to / FPS };
    }),
  };
  v.plan(plan);
  tools.write("scene-plan.json", plan);
  const pkg = { ...pkg0, duration_estimate_s: total };
  v.script(pkg);
  tools.write("script-package.json", pkg);

  const silent = tools.renderComposition({ id: "GrayMatterStory", output: "silent.mp4", durationInFrames: totalFrames, props: { scenes, captions: captionChunks(S, timed), plates, figures, palette: channel.palette, type: channel.type, statusLabels: channel.status_labels } });
  const video = join(outDir, "preview.mp4");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", silent, "-i", narration.mp3, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-af", "apad", "-t", String(totalFrames / FPS), "-movflags", "+faststart", video]);
  rmSync(silent, { force: true });
  tools.stage("render_complete", "running");

  const beats = plan.scenes.flatMap((s) => [0.35, 0.9].map((fr, n) => {
    const at = s.start_s + (s.end_s - s.start_s) * fr;
    return { id: `${s.scene_id}${n ? "b" : "a"}`, start_s: s.start_s, end_s: s.start_s + (at - s.start_s) / 0.72, treatment: s.treatment, objective: s.visual_objective, at };
  }));
  await tools.contactSheet({ video, scenes: beats });
  mkdirSync(join(outDir, "frames"), { recursive: true });
  const grab = (at, file) => execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", at.toFixed(3), "-i", video, "-frames:v", "1", "-q:v", "3", file]);
  for (const b of beats) grab(b.at, join(outDir, "frames", `${b.id}.jpg`));
  plan.scenes.forEach((sc, i) => grab(sc.start_s + (sc.end_s - sc.start_s) * 0.9, join(outDir, `scene-${i + 1}.jpg`)));

  const st = channel.status_labels;
  tools.write("label-manifest.json", { note: "Labels each scene must show, from the scene data the composition renders.", scenes: plan.scenes.map((sc, i) => { const d = S.scenePlan[i].data; const status = d.tiles ? d.tiles.map((r) => `${st[r.status]}: ${r.head}`).join(" | ") : `${st[d.status]}: ${d.statusDetail}`; return { scene_id: sc.scene_id, treatment: sc.treatment, labels: { ...d.labels, evidence_status: status } }; }) });

  const duration = tools.durationOf(video);
  const unsupported = S.sentences.filter((s) => !s.claim_ids.length || s.claim_ids.some((id) => !S.claims.some((c) => c.claim_id === id))).map((s) => s.sentence_id);
  const qa = await runQa(outDir, { voice_rate: rate, voice_total_s: total, sentences_without_valid_claims: unsupported, story: pkg0.topic });
  tools.stage("qa_passed", qa.ok ? "ok" : "failed");
  if (!qa.ok) throw new Error(`QA failed: ${qa.checks.filter((c) => !c.ok).map((c) => `${c.id}: ${c.detail}`).join("; ")}`);
  tools.stage("preview_ready", "ok", { duration_s: duration });
}
