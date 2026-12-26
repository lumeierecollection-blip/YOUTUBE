// Shared timing for both animation pilots: beat and shot times come from the narration take (make-voice.mjs writes <beat>.mp3 and
// <beat>.words.json). Each beat lasts as long as its line (the take's silence trimmed off) plus a short gap; shots start at word cues and
// carry named cues in seconds from the shot's start. Both pilots draw from this one timeline, so their timing is identical.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const run = (c, a) => spawnSync(c, a, { encoding: "utf8", maxBuffer: 1 << 28 });
const dur = (f) => Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).stdout.trim());
const tok = (s) => s.match(/\S+/g) || [];
export const clean = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");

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

export function buildTimeline(ep, { voiceDir, preview = false, trimDir = null }) {
  if (ep.continuous && !preview) return continuousTimeline(ep, voiceDir);
  const beats = ep.beats.map((b) => ({ ...b }));
  // pass 1: the take's words and the silence to trim off each line
  for (const b of beats) {
    const mp3 = join(voiceDir, `${b.id}.mp3`), wj = join(voiceDir, `${b.id}.words.json`), words = tok(b.vo);
    if (!preview && existsSync(mp3)) { b._voice = mp3; b._vdur = dur(mp3); const wd = existsSync(wj) ? JSON.parse(readFileSync(wj, "utf8")).words : null;
      b._words = wd && wd.length ? align(words, wd) : null;
      if (wd && wd.length) { b._s0 = Math.max(0, wd[0].start - 0.08); b._s1 = Math.min(b._vdur, wd[wd.length - 1].end + 0.16); } }
    if (!b._words) { let tt = 0.05; b._words = words.map((w) => { const len = 0.13 + w.replace(/[^a-z]/gi, "").length * 0.045; const o = { text: w, start: tt, end: tt + len }; tt += len + (/[.,!?]$/.test(w) ? 0.26 : 0.03); return o; }); b._vdur = tt + 0.1; }
  }
  // if the lines run past the length limit, play the take a touch faster (at most 6 %, which does not change the voice's character)
  const overhead = (ep.lead ?? 0.15) + (ep.gap ?? 0.2) * (beats.length - 1) + (ep.tail ?? 0.9), speech = beats.reduce((a, b) => a + (b._s1 != null ? b._s1 - b._s0 : b._vdur), 0);
  const tempo = Math.min(1.06, Math.max(1, speech / Math.max(1, (ep.max_s ?? 29.7) - overhead)));
  for (const b of beats) {
    if (b._s1 != null && trimDir) { const s0 = b._s0, s1 = b._s1; mkdirSync(trimDir, { recursive: true }); const tf = join(trimDir, `${b.id}.wav`);
      const r = run("ffmpeg", ["-y", "-v", "error", "-i", b._voice, "-af", `atrim=${s0.toFixed(3)}:${s1.toFixed(3)},asetpts=PTS-STARTPTS${tempo > 1.001 ? `,atempo=${tempo.toFixed(4)}` : ""},afade=t=in:d=0.02,areverse,afade=t=in:d=0.05,areverse`, "-ar", "48000", tf]);
      if (r.status === 0) { b._voice = tf; b._vdur = (s1 - s0) / tempo; b._words = b._words.map((w) => ({ ...w, start: Math.max(0, (w.start - s0) / tempo), end: Math.max(0.02, (w.end - s0) / tempo) })); b._trim = [+s0.toFixed(3), +s1.toFixed(3)]; } }
    else if (b._s1 != null) { b._vdur = (b._s1 - b._s0) / tempo; b._words = b._words.map((w) => ({ ...w, start: Math.max(0, (w.start - b._s0) / tempo), end: Math.max(0.02, (w.end - b._s0) / tempo) })); }
  }
  let t = ep.lead ?? 0.15;
  for (const [i, b] of beats.entries()) { b._start = t; b._len = b._vdur + (i === beats.length - 1 ? ep.tail ?? 0.9 : ep.gap ?? 0.2); t += b._len; }
  const total = t;
  const wordTime = (b, cue) => { const want = clean(cue.w); let n = cue.n ?? 0; for (const w of b._words) if (clean(w.text) === want) { if (n-- === 0) return w.start + (cue.o ?? 0); } throw new Error(`${b.id}: word cue "${cue.w}" not in "${b.vo}"`); };
  const at = (b, v) => (v == null ? 0 : typeof v === "number" ? v : wordTime(b, v));
  const shots = [];
  for (const b of beats) b.shots.forEach((s, k) => {
    const from = at(b, s.from), next = b.shots[k + 1], to = next ? at(b, next.from) : b._len;
    const cues = Object.fromEntries(Object.entries(s.cues || {}).map(([name, c]) => [name, +(at(b, c) - from).toFixed(3)]));
    shots.push({ id: s.id, beat: b.id, set: s.set, start: +(b._start + from).toFixed(4), end: +(b._start + to).toFixed(4), len: +(to - from).toFixed(4), cues,
      words: b._words.map((w) => ({ text: w.text, start: +(w.start - from).toFixed(3), end: +(w.end - from).toFixed(3) })) });
  });
  return { total: +total.toFixed(4), shots, beats: beats.map((b) => ({ id: b.id, vo: b.vo, start: +b._start.toFixed(4), len: +b._len.toFixed(4), voice: b._voice || null, voice_trim: b._trim || null, sound: b.sound || null, words: b._words })), bed_rel_db: ep.sound?.bed_rel_db ?? -24, tempo: +tempo.toFixed(4) };
}
export const shotAt = (tl, time) => tl.shots.find((s) => time >= s.start && time < s.end) || tl.shots[tl.shots.length - 1];

// One continuous take, played exactly as it was read (owner's rule, 26 Dec 2026: "one run, one whole thing read properly and not
// multiple patched up sentences"): no trimming, no added gaps, no speed change. Beats and shots start where each line starts inside the
// take; only silence before the first word (lead) and after the last (tail, long enough for the Short's minimum length) is added.
function continuousTimeline(ep, voiceDir) {
  const tj = join(voiceDir, "section0.take.json");
  if (!existsSync(tj)) throw new Error("continuous episode needs section0.take.json (a take recorded by make-voice with the uncut file)");
  const take = JSON.parse(readFileSync(tj, "utf8"));
  if (take.beats.length !== ep.beats.length) throw new Error(`the take covers ${take.beats.length} of ${ep.beats.length} lines; a continuous episode must be read in one take`);
  const lead = ep.lead ?? 0.4, tail = Math.max(ep.tail ?? 1.5, (ep.min_s ?? 0) - lead - take.seconds), total = lead + take.seconds + tail;
  if (total > (ep.max_s ?? 30) + 0.01) throw new Error(`the take runs ${take.seconds.toFixed(2)} s, past the ${ep.max_s ?? 30} s limit; re-record or shorten the script (the take is never sped up)`);
  const beats = ep.beats.map((b, i) => { const tb = take.beats[i], wd = JSON.parse(readFileSync(join(voiceDir, `${b.id}.words.json`), "utf8")).words;
    const words = align(tok(b.vo), wd); return { ...b, _start: lead + tb.t0, _len: (tb.t1 - tb.t0) + (i === ep.beats.length - 1 ? tail : 0), _words: words }; });
  const wordTime = (b, cue) => { const want = clean(cue.w); let n = cue.n ?? 0; for (const w of b._words) if (clean(w.text) === want) { if (n-- === 0) return w.start + (cue.o ?? 0); } throw new Error(`${b.id}: word cue "${cue.w}" not in "${b.vo}"`); };
  const at = (b, v) => (v == null ? 0 : typeof v === "number" ? v : wordTime(b, v));
  const shots = [];
  for (const b of beats) b.shots.forEach((s, k) => {
    const from = at(b, s.from), next = b.shots[k + 1], to = next ? at(b, next.from) : b._len;
    const cues = Object.fromEntries(Object.entries(s.cues || {}).map(([name, c]) => [name, +(at(b, c) - from).toFixed(3)]));
    shots.push({ id: s.id, beat: b.id, set: s.set, start: +(b._start + from).toFixed(4), end: +(b._start + to).toFixed(4), len: +(to - from).toFixed(4), cues,
      words: b._words.map((w) => ({ text: w.text, start: +(w.start - from).toFixed(3), end: +(w.end - from).toFixed(3) })) });
  });
  return { total: +total.toFixed(4), continuous: true, take: take.file, shots,
    beats: beats.map((b, i) => ({ id: b.id, vo: b.vo, start: +b._start.toFixed(4), len: +b._len.toFixed(4), voice: i === 0 ? join(voiceDir, take.file) : null, voice_trim: null, sound: b.sound || null, words: b._words })),
    bed_rel_db: ep.sound?.bed_rel_db ?? -24, tempo: 1 };
}
