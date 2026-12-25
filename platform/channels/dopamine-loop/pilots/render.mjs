#!/usr/bin/env node
// Renders one animation pilot of the Dopamine Loop replay Short (vertical 1080x1920, 30 fps, every frame drawn).
//   node platform/channels/dopamine-loop/pilots/render.mjs <a|b> [--out dir] [--voice dir] [--preview] [--stills t1,t2] [--from s --to s] [--workers n] [--sheets]
// a = pilot A (cartoon-motion skill, code-drawn SVG rasterised by resvg), b = pilot B (2d-animation skill, Node canvas frame(ctx, t)).
// Both use the same story file, narration take, timeline (timeline.mjs) and sound mix (sound.mjs); only film.mjs differs.
// Writes: <out>/<mp4 name>, timeline.json, qa.json, strips.json, and with --sheets the character reference and pose sheets.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Worker } from "node:worker_threads";
import { createHash } from "node:crypto";
import { cpus } from "node:os";
import { buildTimeline, shotAt } from "./timeline.mjs";
import { mix } from "./sound.mjs";
import v8 from "node:v8";
import vm from "node:vm";
v8.setFlagsFromString("--expose_gc"); const gc = vm.runInNewContext("gc");

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, "../../../..");
const args = process.argv.slice(2), which = args[0], opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const PILOTS = { a: { dir: "a-cartoon-motion", mp4: "dopamine-loop-cartoon-motion-pilot.mp4" }, b: { dir: "b-2d-animation", mp4: "dopamine-loop-2d-animation-pilot.mp4" } };
if (!PILOTS[which]) { console.error("usage: render.mjs <a|b> ..."); process.exit(1); }
const P = PILOTS[which], FILM = join(HERE, P.dir, "film.mjs");
const PREVIEW = args.includes("--preview"), STILLS = opt("--stills", null), SHEETS = args.includes("--sheets");
const OUT = resolve(opt("--out", join(ROOT, "output/pilots", which))), VOICE = resolve(opt("--voice", join(ROOT, "output/longform-prod/dopamine-loop-pilot-replay/voice")));
const NW = Number(opt("--workers", Math.max(1, Math.min(8, cpus().length))));
mkdirSync(OUT, { recursive: true });
const { EPISODE: ep } = await import(pathToFileURL(join(ROOT, "platform/longform/v2/episodes/dopamine-loop-pilot-replay.mjs")).href);
const tl = buildTimeline(ep, { voiceDir: VOICE, preview: PREVIEW, trimDir: STILLS ? null : join(OUT, "voice-trim") });
const film = await import(pathToFileURL(FILM).href);
writeFileSync(join(OUT, "timeline.json"), JSON.stringify(tl, null, 1));
console.log(`pilot ${which} (${film.NAME}, renderer ${film.RENDERER}): ${tl.total.toFixed(2)} s, ${tl.shots.length} shots`);
const { W, H, FPS } = film;
if (SHEETS) { await film.init(tl); await film.sheets(OUT); console.log("sheets written"); if (!STILLS) process.exit(0); }
if (STILLS) {
  await film.init(tl);
  for (const ts of STILLS.split(",").map(Number)) { const sh = shotAt(tl, ts); const { rgba } = film.draw(sh, ts - sh.start, ts); writeFileSync(join(OUT, `still-${ts.toFixed(2)}.png`), await film.encodePng(rgba)); }
  console.log("stills done"); process.exit(0);
}
// ---------- draw every frame across workers, write in order
const N = Math.round(tl.total * FPS), f0 = Math.max(0, Math.round(Number(opt("--from", 0)) * FPS)), f1 = Math.min(N, Math.round(Number(opt("--to", 999)) * FPS));
const silent = join(OUT, "silent.mp4");
const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", silent], { stdio: ["pipe", "inherit", "inherit"] });
const write = (buf) => new Promise((ok) => { if (!ff.stdin.write(buf)) ff.stdin.once("drain", ok); else ok(); });
const qa = { luma: [], dark: [], footSlide: [], jumps: [] }, slideMax = {}, jumpMax = {}, steps = []; let prev = {}, prevStance = {};
const walkerOf = Object.fromEntries(tl.beats.map((b) => [b.id, b.sound?.footsteps || null]));
function stats(buf, f, actors) {
  let sum = 0, n = 0, dark = 0; for (let y = 8; y < H; y += 24) for (let x = 8; x < W; x += 24) { const i = (y * W + x) * 4, l = 0.2126 * buf[i] + 0.7152 * buf[i + 1] + 0.0722 * buf[i + 2]; sum += l; n++; if (l < 30) dark++; }
  qa.luma.push(+(sum / n).toFixed(1)); qa.dark.push(+((dark / n) * 100).toFixed(2));
  const time = f / FPS, sh = shotAt(tl, time), cur = {};
  for (const a of actors) {
    const key = sh.id + ":" + a.id, p = prev[key]; cur[key] = a;
    if (p) {
      for (const s of [0, 1]) if (a.stance?.[s] && p.stance?.[s]) { const d = Math.hypot(a.feet[s][0] - p.feet[s][0], a.feet[s][1] - p.feet[s][1]); slideMax[key] = Math.max(slideMax[key] || 0, d); if (d > 2) qa.footSlide.push({ f, actor: key, side: s, px: +d.toFixed(2) }); }
      const pts = ["head", "handL", "handR", "footL", "footR"].filter((k) => a[k] && p[k]);
      const m = Math.max(0, ...pts.map((k) => Math.hypot(a[k][0] - p[k][0], a[k][1] - p[k][1]))); jumpMax[key] = Math.max(jumpMax[key] || 0, m); if (m > 45) qa.jumps.push({ f, actor: key, px: +m.toFixed(1) });
    }
    if (walkerOf[sh.beat] === a.id && a.walking) for (const s of [0, 1]) if (a.stance?.[s] && prevStance[key] && !prevStance[key][s]) steps.push({ t: time, side: s });
    prevStance[key] = a.stance ? [...a.stance] : null;
  }
  prev = cur;
}
const workers = [], pending = new Map(); let next = f0, written = f0; const t0 = Date.now();
await new Promise((done, fail) => {
  const idle = []; const pump = (w) => { if (next < f1 && next < written + 6 * NW) w.postMessage({ f: next++ }); else if (next < f1) idle.push(w); };
  const flush = async () => { while (pending.has(written)) { const r = pending.get(written); pending.delete(written); stats(r.rgba, written, r.actors); await write(r.rgba); if (written % 150 === 0) console.log(`frame ${written}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); written++; if (written % 20 === 0) { gc(); if (process.env.MEMDBG) console.log("mem", written, next, pending.size, idle.length, Math.round(process.memoryUsage().rss / 1e6), Math.round(process.memoryUsage().external / 1e6), Math.round(process.memoryUsage().arrayBuffers / 1e6)); } while (idle.length && next < written + 6 * NW && next < f1) idle.shift().postMessage({ f: next++ }); } if (written >= f1) done(); };
  let chain = Promise.resolve();
  for (let i = 0; i < NW; i++) {
    const w = new Worker(join(HERE, "worker.mjs"), { workerData: { film: FILM, timeline: tl } }); workers.push(w);
    w.on("message", (m) => { if (m.ready) { pump(w); pump(w); return; } pending.set(m.f, { rgba: Buffer.from(m.rgba.buffer, m.rgba.byteOffset, m.rgba.byteLength), actors: m.actors }); pump(w); chain = chain.then(flush); });
    w.on("error", fail);
  }
});
for (const w of workers) w.postMessage({ stop: true });
ff.stdin.end(); if ((await new Promise((ok) => ff.on("close", ok))) !== 0) { console.error("ffmpeg failed"); process.exit(2); }
console.log(`drew ${f1 - f0} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s with ${NW} workers`);
// ---------- determinism check (2d-animation skill's verify step, applied to both): frames drawn out of order must match frames drawn in order
await film.init(tl);
const probeT = [0.5, tl.total * 0.37, tl.total * 0.71, 2.2], hashes = (ts) => ts.map((x) => { const sh = shotAt(tl, x); return createHash("sha1").update(film.draw(sh, x - sh.start, x).rgba).digest("hex"); });
const h1 = hashes(probeT), h2 = hashes([...probeT].reverse()).reverse();
// ---------- QA
const sorted = [...qa.luma].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)] ?? 0;
const perShot = tl.shots.map((s) => { const a = Math.round(s.start * FPS) - f0, b = Math.round(s.end * FPS) - f0, L = qa.luma.slice(Math.max(0, a), Math.max(0, b)).sort((x, y) => x - y); return { id: s.id, median_luma: L[Math.floor(L.length / 2)] ?? null, min_luma: L[0] ?? null }; });
const framing = tl.shots.map((s) => film.framing(s)), repeats = framing.filter((x, i) => framing.indexOf(x) !== i);
const summary = {
  pilot: which, name: film.NAME, renderer: film.RENDERER, skill: film.SKILL,
  duration_s: +tl.total.toFixed(2), duration_ok: tl.total <= 30.0,
  median_luma: med, min_luma: sorted[0], luma_ok: med >= 105 && sorted[0] >= 55, per_shot: perShot,
  max_dark_pixels_pct: Math.max(...qa.dark), dark_ok: Math.max(...qa.dark) < 4,
  foot_slide_max_px: Object.fromEntries(Object.entries(slideMax).map(([k, v]) => [k, +v.toFixed(2)])), foot_slide_ok: Object.values(slideMax).every((v) => v <= 2),
  pose_jump_max_px: Object.fromEntries(Object.entries(jumpMax).map(([k, v]) => [k, +v.toFixed(1)])), pose_jump_ok: qa.jumps.length === 0,
  framings: framing, repeated_framings: repeats, framing_ok: repeats.length === 0,
  deterministic: h1.every((h, i) => h === h2[i]), footsteps: steps.length,
};
summary.pass = ["duration_ok", "luma_ok", "dark_ok", "foot_slide_ok", "pose_jump_ok", "framing_ok", "deterministic"].every((k) => summary[k]);
writeFileSync(join(OUT, "strips.json"), JSON.stringify(film.strips(tl), null, 1));
writeFileSync(join(OUT, "qa.json"), JSON.stringify({ summary, footSlide: qa.footSlide.slice(0, 200), jumps: qa.jumps.slice(0, 200), luma: qa.luma }, null, 1));
console.log("QA", JSON.stringify(summary));
if (PREVIEW || f0 > 0 || f1 < N) process.exit(0);
mix(ROOT, tl, steps, silent, join(OUT, P.mp4), OUT);
console.log("DONE", join(OUT, P.mp4), summary.pass ? "QA pass" : "QA FAIL");
