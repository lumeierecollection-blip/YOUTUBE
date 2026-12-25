// Shared sound for both pilots (identical mix): the narration lines, an ambience per beat, effects on word cues,
// footsteps on the walker's foot contacts (reported by the film while drawing), and the channel's pad bed ducked under the voice. -14 LUFS.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { clean } from "./timeline.mjs";
const run = (c, a) => spawnSync(c, a, { encoding: "utf8", maxBuffer: 1 << 28 });
export function mix(ROOT, tl, steps, silent, out, work) {
  const DLA = join(ROOT, "platform/channels/dopamine-loop/charcoal/audio"), man = JSON.parse(readFileSync(join(DLA, "manifest.json"), "utf8"));
  const sfxFile = (id) => { const e = man.sfx.find((x) => x.id === id); if (!e) throw new Error("no sfx " + id); return join(DLA, e.file); };
  const wordTime = (b, cue) => { const want = clean(cue.w); let n = cue.n ?? 0; for (const w of b.words) if (clean(w.text) === want) { if (n-- === 0) return w.start + (cue.o ?? 0); } throw new Error("cue " + cue.w); };
  const ins = [], filt = [], labels = []; let n = 0; const total = tl.total;
  const add = (file, at, db, { len = null, loop = false, fade = 0.3 } = {}) => {
    const i = n++; ins.push(...(loop ? ["-stream_loop", "-1"] : []), "-i", file);
    const L = len ? `atrim=0:${len.toFixed(2)},` : "", fo = len ? `afade=t=in:d=${fade},afade=t=out:st=${Math.max(0, len - fade).toFixed(2)}:d=${fade},` : "";
    filt.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,${L}${fo}volume=${db}dB,adelay=${Math.round(at * 1000)}|${Math.round(at * 1000)}[x${i}]`); labels.push(`[x${i}]`);
  };
  const voiceIdx = [];
  for (const b of tl.beats) if (b.voice) { voiceIdx.push(n); add(b.voice, b.start, 0); }
  for (const b of tl.beats) { const S = b.sound || {};
    if (S.amb) add(sfxFile(S.amb), b.start, S.amb_db ?? -30, { len: b.len + 0.25, loop: true, fade: 0.25 });
    for (const s of S.sfx || []) add(sfxFile(s.id), b.start + (s.w ? wordTime(b, s) : s.t ?? 0), s.db ?? -22, s.len ? { len: s.len, loop: true } : {}); }
  for (const st of steps) add(sfxFile("snd.foley.footstep_wood"), st.t, st.side ? -29 : -28);
  const bedFile = join(DLA, "music", "bed_ambient_pad_loop8.mp3");
  let graph = filt.join(";");
  const voiceMix = voiceIdx.length ? `${voiceIdx.map((i) => `[x${i}]`).join("")}amix=inputs=${voiceIdx.length}:normalize=0:duration=longest,apad=whole_dur=${total.toFixed(2)},asplit=2[vo][vside]` : null;
  const others = labels.filter((_, k) => !voiceIdx.includes(k));
  const bi = n++; ins.push("-stream_loop", "-1", "-i", bedFile);
  graph += `;[${bi}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${total.toFixed(2)},volume=${tl.bed_rel_db}dB,afade=t=in:d=1.5,afade=t=out:st=${(total - 2).toFixed(2)}:d=2[bed0]`;
  if (voiceMix) graph += `;${voiceMix};[bed0][vside]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=400[bed1]`;
  graph += `;${voiceMix ? "[vo]" : ""}${others.join("")}${voiceMix ? "[bed1]" : "[bed0]"}amix=inputs=${(voiceMix ? 2 : 1) + others.length}:normalize=0:duration=longest,atrim=0:${total.toFixed(2)}[mx]`;
  const pre = join(work, "mix.wav");
  let r = run("ffmpeg", ["-y", "-v", "error", ...ins, "-filter_complex", graph, "-map", "[mx]", "-ar", "48000", "-t", total.toFixed(2), pre]);
  if (r.status !== 0) throw new Error(r.stderr.slice(-3000));
  const m = run("ffmpeg", ["-hide_banner", "-nostats", "-i", pre, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json", "-f", "null", "-"]).stderr;
  const J = JSON.parse(m.slice(m.lastIndexOf("{"), m.lastIndexOf("}") + 1)), master = join(work, "master.wav");
  r = run("ffmpeg", ["-y", "-v", "error", "-i", pre, "-af", `loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=${J.input_i}:measured_TP=${J.input_tp}:measured_LRA=${J.input_lra}:measured_thresh=${J.input_thresh}:offset=${J.target_offset}:linear=true`, "-ar", "48000", master]);
  if (r.status !== 0) throw new Error(r.stderr);
  r = run("ffmpeg", ["-y", "-v", "error", "-i", silent, "-i", master, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out]);
  if (r.status !== 0) throw new Error(r.stderr);
}
