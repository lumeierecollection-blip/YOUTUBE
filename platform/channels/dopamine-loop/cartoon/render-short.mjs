#!/usr/bin/env node
// Renders a Dopamine Loop cartoon Short (vertical 1080x1920, 30 fps, drawn on ones) from a story file in platform/longform/v2/episodes/.
//   node platform/channels/dopamine-loop/cartoon/render-short.mjs <slug> [--out dir] [--voice dir] [--preview] [--stills t1,t2,...]
// Timing comes from the narration: each beat lasts as long as its voice line plus a short gap; word cues in the story ({ w, o }) are resolved
// against the words.json that make-voice.mjs writes. --preview runs without voice (estimated word times) for quick visual checks.
// Writes: short.mp4 (with sound unless --preview), timeline.json, qa.json (brightness, dark pixels, foot slide, pose jumps, shot list),
// strips.json (start times of the key movement sequences for the review strips).
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const args = process.argv.slice(2), slug = args[0], opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const PREVIEW = args.includes("--preview"), STILLS = opt("--stills", null), FROM = Number(opt("--from", 0)), TO = Number(opt("--to", 999));
const OUT = resolve(opt("--out", join(ROOT, "output/cartoon", slug))), VOICE = resolve(opt("--voice", join(ROOT, "output/longform-prod", `dopamine-loop-${slug}`, "voice")));
mkdirSync(OUT, { recursive: true });
const FONTS = join(ROOT, "src/skills/remotion-render/public/fonts");
for (const f of readdirSync(FONTS)) { const m = f.match(/^(Nunito|JetBrainsMono)-(\d+)\.woff2$/); if (m) GlobalFonts.registerFromPath(join(FONTS, f), m[1] === "Nunito" ? "Nunito" : "JetBrains Mono"); }
const TOON = join(ROOT, "src/skills/remotion-render/channels/dopamine-loop/toon");
const { drawShot } = await import(pathToFileURL(join(TOON, "stage.js")).href);
const { W, H, FPS, clamp, smooth, easeOut } = await import(pathToFileURL(join(TOON, "core.js")).href);
const { evalActor, prepare } = await import(pathToFileURL(join(TOON, "motion.js")).href);
const { EPISODE: ep } = await import(pathToFileURL(join(ROOT, "platform/longform/v2/episodes", `dopamine-loop-${slug}.mjs`)).href);
const run = (c, a) => spawnSync(c, a, { encoding: "utf8", maxBuffer: 1 << 28 });
const dur = (f) => Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).stdout.trim());
const tok = (s) => (s.match(/\S+/g) || []);
const clean = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");

// align the script's words to the recogniser's words (they can differ: "one" vs "1"); unmatched words are interpolated
function align(words, wd) {
  const rec = wd.map((x) => ({ w: clean(String(x.word ?? x.text ?? "")), start: x.start, end: x.end })), out = []; let j = 0;
  for (const w of words) { const c = clean(w); let hit = -1; for (let k = j; k < Math.min(rec.length, j + 4); k++) if (rec[k].w === c) { hit = k; break; }
    if (hit >= 0) { out.push({ text: w, start: rec[hit].start, end: rec[hit].end }); j = hit + 1; } else out.push({ text: w, start: null, end: null }); }
  const total = rec.length ? rec[rec.length - 1].end : 1;
  for (let i = 0; i < out.length; i++) if (out[i].start == null) { let a = i - 1, b = i + 1; while (b < out.length && out[b].start == null) b++;
    const t0 = a >= 0 ? out[a].end : 0, t1 = b < out.length ? out[b].start : total, n = b - a - 1, k = i - a;
    out[i].start = t0 + ((t1 - t0) * (k - 1)) / n + 0.01; out[i].end = t0 + ((t1 - t0) * k) / n; }
  return out;
}
// ---------- 1. timing from the voice
const beats = ep.beats.map((b) => ({ ...b }));
let t = ep.lead ?? 0.15;
for (const [i, b] of beats.entries()) {
  const mp3 = join(VOICE, `${b.id}.mp3`), wj = join(VOICE, `${b.id}.words.json`), words = tok(b.vo);
  if (!PREVIEW && existsSync(mp3)) { b._voice = mp3; b._vdur = dur(mp3); const wd = existsSync(wj) ? JSON.parse(readFileSync(wj, "utf8")).words : null;
    b._words = wd && wd.length ? align(words, wd) : null;
    // trim the silence the take left before and after this line, so the pacing between lines is ours (gap), not the cut points'
    if (wd && wd.length && !STILLS) { const s0 = Math.max(0, wd[0].start - 0.08), s1 = Math.min(b._vdur, wd[wd.length - 1].end + 0.16);
      if (s0 > 0.05 || b._vdur - s1 > 0.05) { mkdirSync(join(OUT, "voice-trim"), { recursive: true }); const tf = join(OUT, "voice-trim", `${b.id}.wav`);
        const r = run("ffmpeg", ["-y", "-v", "error", "-i", mp3, "-af", `atrim=${s0.toFixed(3)}:${s1.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${Math.max(0, s1 - s0 - 0.05).toFixed(3)}:d=0.05`, "-ar", "48000", tf]);
        if (r.status === 0) { b._voice = tf; b._vdur = s1 - s0; b._words = b._words.map((w) => ({ ...w, start: Math.max(0, w.start - s0), end: Math.max(0.02, w.end - s0) })); b._trim = [+s0.toFixed(3), +s1.toFixed(3)]; } } } }
  if (!b._words) { // estimate: about 2.75 words a second, longer for punctuation
    let tt = 0.05; b._words = words.map((w) => { const len = 0.13 + w.replace(/[^a-z]/gi, "").length * 0.042; const o = { text: w, start: tt, end: tt + len }; tt += len + (/[.,!?]$/.test(w) ? 0.24 : 0.03); return o; });
    b._vdur = b._vdur ?? tt + 0.1; }
  if (b._words.length !== words.length) b._words = words.map((w, k) => ({ text: w, ...(b._words[Math.min(k, b._words.length - 1)]) , text: w }));
  b._start = t; b._len = b._vdur + (i === beats.length - 1 ? ep.tail ?? 0.9 : ep.gap ?? 0.2); t += b._len;
}
let total = t;
const timeline = { slug, total: +total.toFixed(3), beats: beats.map((b) => ({ id: b.id, start: +b._start.toFixed(3), len: +b._len.toFixed(3), voice: !!b._voice, voice_trim: b._trim || null })) };
// ---------- 2. resolve word cues and shots
const wordTime = (b, cue) => { const want = clean(cue.w); let n = cue.n ?? 0; for (const w of b._words) if (clean(w.text) === want) { if (n-- === 0) return w.start + (cue.o ?? 0); } throw new Error(`${b.id}: word cue "${cue.w}" not in "${b.vo}"`); };
const T = (b, v, shotFrom = 0) => (v == null ? v : typeof v === "number" ? v : v.w ? wordTime(b, v) - shotFrom : v.p != null ? v.p * b._len - shotFrom : 0);
const shots = [];
for (const b of beats) {
  b.shots.forEach((s, k) => {
    const from = T(b, s.from ?? 0), next = b.shots[k + 1], to = next ? T(b, next.from) : b._len;
    const shot = structuredClone({ ...s, from: undefined }); shot.id = `${b.id}${"abcdef"[k]}`;
    for (const a of shot.actors || []) { a.ev = (a.ev || []).map((e) => { const o = { ...e, t: e.w ? wordTime(b, e) - from : e.t ?? 0 }; delete o.w; delete o.o; return o; }); if (typeof a.look === "string" && !ep.cast[a.look]) throw new Error("no cast " + a.look); }
    for (const p of shot.props || []) { if (p.at) p.at = p.at.map((v) => T(b, v, from)); if (p.cross && typeof p.cross === "object") p.cross = T(b, p.cross, from); }
    if (shot.passer) shot.actors.push({ id: "passer", look: "passer", layer: "back", clip: [110, 300, 860, 820], x: 1050, y: 1210, s: 0.62, yaw: -0.7, arms: "relaxed", expr: "soft", gaze: "ahead", noShadow: true, ev: [{ t: 0.3, do: "walk", to: -60, speed: 230 }] });
    shots.push({ beat: b.id, shot, start: b._start + from, end: b._start + to });
  });
}
timeline.shots = shots.map((s) => ({ id: s.shot.id, set: s.shot.set, start: +s.start.toFixed(3), end: +s.end.toFixed(3) }));
// ---------- 3. captions: groups of up to 3 words (at most 18 characters), broken at punctuation
const caps = [];
for (const b of beats) { let g = [];
  const flush = () => { if (g.length) caps.push({ words: g.map((w) => ({ text: w.text, start: b._start + w.start, end: b._start + w.end })) }); g = []; };
  for (const w of b._words) { const len = g.map((x) => x.text).join(" ").length + w.text.length; if (g.length >= 3 || len > 18) flush(); g.push(w); if (/[.,!?]$/.test(w.text)) flush(); }
  flush(); }
caps.forEach((c, i) => { c.start = c.words[0].start - 0.05; c.end = caps[i + 1] ? Math.min(caps[i + 1].words[0].start - 0.05, c.words.at(-1).end + 0.6) : c.words.at(-1).end + 0.8; });
function drawCaption(ctx, time) {
  const c = caps.find((x) => time >= x.start && time < x.end); if (!c) return;
  const k = easeOut(clamp((time - c.start) / 0.14)), y = 1470, size = 84;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `800 ${size}px Nunito`; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  const parts = c.words.map((w) => w.text.toUpperCase()), widths = parts.map((p) => ctx.measureText(p).width), gap = 22, tw = widths.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  ctx.translate(W / 2, y); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); ctx.globalAlpha = k;
  let x = -tw / 2;
  parts.forEach((p, i) => { const w = c.words[i], on = time >= w.start - 0.02;
    ctx.lineWidth = 16; ctx.strokeStyle = "#2b1f24"; ctx.strokeText(p, x, 0); ctx.fillStyle = on ? (time < w.end + 0.08 ? "#ffd54a" : "#ffffff") : "rgba(255,255,255,0.92)"; ctx.fillText(p, x, 0); x += widths[i] + gap; });
  ctx.restore();
}
// ---------- 4. draw
const env = { createCanvas }, canvas = createCanvas(W, H), ctx = canvas.getContext("2d");
const N = Math.round(total * FPS), qa = { frames: N, fps: FPS, luma: [], dark: [], footSlide: [], jumps: [], shots: timeline.shots };
const shotAt = (time) => shots.find((s) => time >= s.start && time < s.end) || shots[shots.length - 1];
let prev = null; const slideMax = {}, jumpMax = {};
function frameStats(buf, f) { // brightness and near-black pixels on a sparse grid
  let sum = 0, n = 0, dark = 0; for (let y = 8; y < H; y += 24) for (let x = 8; x < W; x += 24) { const i = (y * W + x) * 4, l = 0.2126 * buf[i] + 0.7152 * buf[i + 1] + 0.0722 * buf[i + 2]; sum += l; n++; if (l < 30) dark++; }
  qa.luma.push(+(sum / n).toFixed(1)); qa.dark.push(+((dark / n) * 100).toFixed(2));
}
function motionStats(info, sh, f) {
  for (const a of info) {
    const key = sh.shot.id + ":" + a.id, p = prev?.[key];
    if (p) {
      for (const side of [0, 1]) if (a.walk > 0.5 && a.stance[side ? "R" : "L"] && p.stance[side ? "R" : "L"]) { const d = Math.abs(a.feet[side][0] - p.feet[side][0]); slideMax[key] = Math.max(slideMax[key] || 0, d); if (d > 2) qa.footSlide.push({ f, actor: key, px: +d.toFixed(2) }); }
      const pts = [[a.head, p.head], [a.hands[0], p.hands[0]], [a.hands[1], p.hands[1]], [a.feet[0], p.feet[0]], [a.feet[1], p.feet[1]]];
      const m = Math.max(...pts.map(([q, r]) => Math.hypot(q[0] - r[0], q[1] - r[1]))); jumpMax[key] = Math.max(jumpMax[key] || 0, m); if (m > 45) qa.jumps.push({ f, actor: key, px: +m.toFixed(1) });
    }
  }
  const cur = {}; for (const a of info) cur[sh.shot.id + ":" + a.id] = a; prev = { ...(prev || {}), ...cur };
}
if (STILLS) {
  for (const ts of STILLS.split(",").map(Number)) { const sh = shotAt(ts); drawShot(ctx, env, sh.shot, ts - sh.start, Math.round(ts * FPS), ep.cast); drawCaption(ctx, ts); writeFileSync(join(OUT, `still-${ts.toFixed(2)}.jpg`), canvas.toBuffer("image/jpeg", 88)); }
  writeFileSync(join(OUT, "timeline.json"), JSON.stringify(timeline, null, 1)); console.log("stills done", timeline.total, "s"); process.exit(0);
}
const silent = join(OUT, "silent.mp4");
const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", silent], { stdio: ["pipe", "inherit", "inherit"] });
const write = (buf) => new Promise((ok) => { if (!ff.stdin.write(buf)) ff.stdin.once("drain", ok); else ok(); });
const t0 = Date.now(), f0 = Math.max(0, Math.round(FROM * FPS)), f1 = Math.min(N, Math.round(TO * FPS));
for (let f = f0; f < f1; f++) {
  const time = f / FPS, sh = shotAt(time), local = time - sh.start;
  const info = drawShot(ctx, env, sh.shot, local, f, ep.cast);
  drawCaption(ctx, time);
  const buf = Buffer.from(canvas.data()); frameStats(buf, f); motionStats(info.map((a) => ({ ...a, feet: a.feet, head: a.head, hands: a.hands })), sh, f);
  await write(buf);
  if (f % 150 === 0) console.log(`frame ${f}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
ff.stdin.end(); if ((await new Promise((ok) => ff.on("close", ok))) !== 0) { console.error("ffmpeg failed"); process.exit(2); }
console.log(`drew ${f1 - f0} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
// ---------- 5. QA summary
const sorted = [...qa.luma].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)] ?? 0;
const perShot = timeline.shots.map((s) => { const a = Math.round(s.start * FPS) - f0, b = Math.round(s.end * FPS) - f0, L = qa.luma.slice(Math.max(0, a), Math.max(0, b)).sort((x, y) => x - y); return { id: s.id, set: s.set, median_luma: L[Math.floor(L.length / 2)] ?? null, min_luma: L[0] ?? null }; });
const framing = shots.map((s) => { const c = s.shot.cam?.[0] || { z: s.shot.follow?.z ?? 1 }; return `${s.shot.set}@z${Math.round((c.z ?? 1) * 5) / 5}`; });
const repeats = framing.filter((x, i) => framing.indexOf(x) !== i);
qa.summary = {
  duration_s: +total.toFixed(2), duration_ok: total <= 30.0,
  median_luma: med, min_luma: sorted[0], luma_ok: med >= 140 && sorted[0] >= 70, per_shot: perShot,
  max_dark_pixels_pct: Math.max(...qa.dark), dark_ok: Math.max(...qa.dark) < 3,
  foot_slide_max_px: Object.fromEntries(Object.entries(slideMax).map(([k, v]) => [k, +v.toFixed(2)])), foot_slide_ok: Object.values(slideMax).every((v) => v <= 2),
  pose_jump_max_px: Object.fromEntries(Object.entries(jumpMax).map(([k, v]) => [k, +v.toFixed(1)])), pose_jump_ok: qa.jumps.length === 0,
  framings: framing, repeated_framings: repeats, framing_ok: repeats.length === 0,
};
qa.summary.pass = ["duration_ok", "luma_ok", "dark_ok", "foot_slide_ok", "pose_jump_ok", "framing_ok"].every((k) => qa.summary[k]);
// key movement sequences for the review strips: walks, sits, sit-ups, turns, gestures with big moves
const strips = [];
for (const s of shots) for (const a of s.shot.actors || []) for (const e of a.ev || []) {
  const name = e.do === "walk" ? "walk" : e.do === "sitUp" ? "sit-up" : e.do === "sit" ? "sit-down" : e.do === "turn" ? "turn" : e.do === "gesture" && ["laugh", "laughLean", "rubFace", "startle", "pickUp", "wave", "explain"].includes(e.g) ? e.g : null;
  if (!name || a.layer === "back") continue; const at = s.start + e.t + (e.do === "walk" ? 0.8 : 0); if (at < s.end - 0.3) strips.push({ name: `${s.shot.id}-${a.id}-${name}`, t: +at.toFixed(3) });
}
writeFileSync(join(OUT, "strips.json"), JSON.stringify(strips, null, 1));
writeFileSync(join(OUT, "timeline.json"), JSON.stringify({ ...timeline, captions: caps }, null, 1));
writeFileSync(join(OUT, "qa.json"), JSON.stringify({ summary: qa.summary, footSlide: qa.footSlide.slice(0, 200), jumps: qa.jumps.slice(0, 200), luma: qa.luma }, null, 1));
console.log("QA", JSON.stringify(qa.summary));
if (PREVIEW) process.exit(0);
// ---------- 6. sound: voice lines, ambience per beat, effects on word cues, footsteps on foot contacts, music bed ducked under the voice
const DLA = join(ROOT, "platform/channels/dopamine-loop/charcoal/audio"), man = JSON.parse(readFileSync(join(DLA, "manifest.json"), "utf8"));
const sfxFile = (id) => { const e = man.sfx.find((x) => x.id === id); if (!e) throw new Error("no sfx " + id); return join(DLA, e.file); };
const ins = [], filt = [], labels = []; let n = 0;
const add = (file, at, db, { len = null, loop = false, fade = 0.3 } = {}) => {
  const i = n++; ins.push(...(loop ? ["-stream_loop", "-1"] : []), "-i", file);
  const L = len ? `atrim=0:${len.toFixed(2)},` : ""; const fo = len ? `afade=t=in:d=${fade},afade=t=out:st=${Math.max(0, len - fade).toFixed(2)}:d=${fade},` : "";
  filt.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,${L}${fo}volume=${db}dB,adelay=${Math.round(at * 1000)}|${Math.round(at * 1000)}[x${i}]`); labels.push(`[x${i}]`);
};
const voiceIdx = [];
for (const b of beats) if (b._voice) { voiceIdx.push(n); add(b._voice, b._start, 0); }
for (const b of beats) {
  const S = b.sound || {}; if (S.amb) add(sfxFile(S.amb), b._start, S.amb_db ?? -30, { len: b._len + 0.25, loop: true, fade: 0.25 });
  for (const s of S.sfx || []) { const at = b._start + (s.w ? wordTime(b, s) : s.t ?? 0); add(sfxFile(s.id), at, s.db ?? -22, s.len ? { len: s.len, loop: true } : {}); }
}
// footsteps: one per foot contact of the named walker in this beat's shots
for (const b of beats) { const who = b.sound?.footsteps; if (!who) continue;
  for (const s of shots.filter((x) => x.beat === b.id)) { const a = (s.shot.actors || []).find((q) => q.id === who && q.layer !== "back"); if (!a) continue; let last = null;
    for (let f = Math.round(s.start * FPS); f < Math.round(s.end * FPS); f++) { const st = evalActor(a, f / FPS - s.start); const k = `${st.stance.L}${st.stance.R}`; if (last && st.walkW > 0.6) { if (st.stance.L && !last.L) add(sfxFile("snd.foley.footstep_wood"), f / FPS, -27); if (st.stance.R && !last.R) add(sfxFile("snd.foley.footstep_wood"), f / FPS, -28); } last = st.stance; } } }
const bedFile = join(DLA, "music", "bed_ambient_pad_loop8.mp3");
let graph = filt.join(";");
const voiceMix = voiceIdx.length ? `${voiceIdx.map((i) => `[x${i}]`).join("")}amix=inputs=${voiceIdx.length}:normalize=0:duration=longest,apad=whole_dur=${total.toFixed(2)},asplit=2[vo][vside]` : null;
const others = labels.filter((_, k) => !voiceIdx.includes(k));
const bi = n++; ins.push("-stream_loop", "-1", "-i", bedFile);
graph += `;[${bi}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${total.toFixed(2)},volume=${ep.sound?.bed_rel_db ?? -24}dB,afade=t=in:d=1.5,afade=t=out:st=${(total - 2).toFixed(2)}:d=2[bed0]`;
if (voiceMix) graph += `;${voiceMix};[bed0][vside]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=400[bed1]`;
graph += `;${voiceMix ? "[vo]" : ""}${others.join("")}${voiceMix ? "[bed1]" : "[bed0]"}amix=inputs=${(voiceMix ? 2 : 1) + others.length}:normalize=0:duration=longest,atrim=0:${total.toFixed(2)}[mx]`;
const pre = join(OUT, "mix.wav");
let r = run("ffmpeg", ["-y", "-v", "error", ...ins, "-filter_complex", graph, "-map", "[mx]", "-ar", "48000", "-t", total.toFixed(2), pre]);
if (r.status !== 0) { console.error(r.stderr.slice(-3000)); process.exit(4); }
const m = run("ffmpeg", ["-hide_banner", "-nostats", "-i", pre, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json", "-f", "null", "-"]).stderr;
const J = JSON.parse(m.slice(m.lastIndexOf("{"), m.lastIndexOf("}") + 1)), master = join(OUT, "master.wav");
r = run("ffmpeg", ["-y", "-v", "error", "-i", pre, "-af", `loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=${J.input_i}:measured_TP=${J.input_tp}:measured_LRA=${J.input_lra}:measured_thresh=${J.input_thresh}:offset=${J.target_offset}:linear=true`, "-ar", "48000", master]);
if (r.status !== 0) { console.error(r.stderr); process.exit(4); }
r = run("ffmpeg", ["-y", "-v", "error", "-i", silent, "-i", master, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", join(OUT, "short.mp4")]);
if (r.status !== 0) { console.error(r.stderr); process.exit(5); }
console.log("DONE", join(OUT, "short.mp4"), total.toFixed(2), "s", qa.summary.pass ? "QA pass" : "QA FAIL");
