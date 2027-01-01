// trims and paces the voice, times the scene cuts to the spoken words, mixes bed + cuts, writes props.json
import fs from "fs";
import { execFileSync } from "child_process";
const [channel, lib] = process.argv.slice(2), cfg = JSON.parse(fs.readFileSync("channels.json"))[channel];
const raw = JSON.parse(fs.readFileSync("build/words.json")).words;
const LEAD = Math.max(0, raw[0].start - 0.1), TEMPO = Math.min(1.16, Math.max(1, (raw.at(-1).end - LEAD) / (raw.length / 3.05)));
const words = raw.map((w) => ({ ...w, start: (w.start - LEAD) / TEMPO, end: (w.end - LEAD) / TEMPO }));
const seconds = words.at(-1).end + 0.6;
const n = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const heard = words.map((w) => n(w.text)), script = cfg.text.split(/\s+/).map(n);
const find = (list, p) => { for (let i = 0; i <= list.length - p.length; i++) if (p.every((q, j) => list[i + j] === q)) return i; return -1; };
const cuts = [0];
for (const phrase of cfg.cuts) {
  const p = phrase.split(" ").map(n);
  let i = find(heard, p);
  if (i < 0) { const j = find(script, p); if (j < 0) throw new Error("cue not in script: " + phrase); i = Math.min(words.length - 1, Math.round((j / script.length) * words.length)); console.log("cue estimated:", phrase); }
  cuts.push(Math.max(cuts.at(-1) + 0.8, words[i].start - 0.12));
}
// the opening must cut early: if the first cue is later than cfg.first, pull it forward
if (cfg.first && cuts[1] > cfg.first + 0.6) cuts[1] = cfg.first;
const A = lib + "/platform/longform/v2/audio";
const inputs = ["-i", "build/voice.mp3"], chains = [`[0:a]atrim=start=${LEAD},asetpts=PTS-STARTPTS,atempo=${TEMPO},${cfg.squash ? "acompressor=threshold=-24dB:ratio=6:attack=4:release=160:makeup=4," : ""}loudnorm=I=-14:TP=-1.5,aresample=48000[v]`], mix = ["[v]"];
let idx = 1;
const add = (file, filter, loop) => { if (loop) inputs.push("-stream_loop", "-1"); inputs.push("-i", file); chains.push(`[${idx}:a]aresample=48000,${filter}[a${idx}]`); mix.push(`[a${idx}]`); idx++; };
if (cfg.music) add(`${A}/music/${cfg.music}`, `atrim=0:${seconds},loudnorm=I=-25:TP=-6,aresample=48000,afade=t=out:st=${seconds - 1}:d=1`, true);
add(`${A}/sfx/SFX_IMPACT.mp3`, "atrim=0:1.4,afade=t=out:st=0.9:d=0.5,volume=0.55");
if (cfg.sfx) add(`${A}/sfx/${cfg.sfx}.mp3`, "atrim=0:2.5,afade=t=out:st=1.5:d=1,volume=0.3");
(cfg.hits ?? []).forEach((t) => add(`${A}/sfx/SFX_IMPACT.mp3`, `atrim=0:0.6,afade=t=out:st=0.35:d=0.25,volume=0.3,adelay=${Math.round(t * 1000)}:all=1`));
cuts.slice(1).forEach((c) => add(`${A}/sfx/SFX_WHOOSH.mp3`, `atrim=0:0.8,afade=t=out:st=0.5:d=0.3,volume=0.28,adelay=${Math.max(0, Math.round((c - 0.15) * 1000))}:all=1`));
chains.push(`${mix.join("")}amix=inputs=${mix.length}:normalize=0:duration=longest,${cfg.squash ? "volume='if(lt(t,3),1.35,1)':eval=frame," : ""}alimiter=limit=0.89,atrim=0:${seconds}[out]`);
execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", chains.join(";"), "-map", "[out]", "public/mix.wav"], { stdio: "inherit" });
fs.writeFileSync("props.json", JSON.stringify({ channel, words, cuts, seconds, data: JSON.parse(fs.readFileSync("build/data.json")) }));
console.log("seconds", seconds.toFixed(1), "tempo", TEMPO.toFixed(2), "cuts", cuts.map((c) => c.toFixed(1)).join(" "));
