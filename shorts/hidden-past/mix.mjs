// voice + quiet bed + paper cues tied to the spoken words -> public/mix.wav and props.json
import fs from "fs";
import { execFileSync } from "child_process";
const lib = process.argv[2] + "/platform/longform/v2/audio";
const raw = JSON.parse(fs.readFileSync("build/words.json")).words;
// speech must start inside 0.5 s and run near 3 words a second: cut the lead-in, then speed the voice (pitch unchanged)
const LEAD = Math.max(0, raw[0].start - 0.15), TEMPO = Math.min(1.15, Math.max(1, (raw.at(-1).end - LEAD) / (raw.length / 3.05)));
const words = raw.map((w) => ({ ...w, start: (w.start - LEAD) / TEMPO, end: (w.end - LEAD) / TEMPO }));
const seconds = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "build/voice.mp3"]).toString() / TEMPO - LEAD / TEMPO + 0.2;
const n = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const when = (w) => words.find((x) => n(x.text) === w)?.start;
const cues = [["SFX_PAPER", 0, 0.5], ["SFX_PAPER", when("doctors"), 0.3], ["SFX_IMPACT", when("backdated"), 0.2], ...["by", "protests", "then"].map((w) => ["SFX_PAPER", when(w), 0.25]), ["SFX_PAPER", when("started"), 0.4]].filter((c) => c[1] !== undefined);
const inputs = ["-i", "build/voice.mp3", "-stream_loop", "-1", "-i", `${lib}/music/MUSIC_HISTORY_DOC.mp3`];
const chains = [`[0:a]atrim=start=${LEAD},asetpts=PTS-STARTPTS,atempo=${TEMPO},loudnorm=I=-15:TP=-2,aresample=48000[v]`, `[1:a]atrim=0:${seconds},loudnorm=I=-28:TP=-8,aresample=48000,afade=t=out:st=${seconds - 1}:d=1[m]`], mix = ["[v]", "[m]"];
cues.forEach(([name, at, vol], i) => {
  inputs.push("-i", `${lib}/sfx/${name}.mp3`);
  chains.push(`[${i + 2}:a]aresample=48000,atrim=0:1,afade=t=out:st=0.6:d=0.4,volume=${vol},adelay=${Math.max(0, Math.round((at - 0.2) * 1000))}:all=1[s${i}]`);
  mix.push(`[s${i}]`);
});
chains.push(`${mix.join("")}amix=inputs=${mix.length}:normalize=0:duration=longest,alimiter=limit=0.89,atrim=0:${seconds}[a]`);
execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", chains.join(";"), "-map", "[a]", "public/mix.wav"], { stdio: "inherit" });
fs.writeFileSync("props.json", JSON.stringify({ words, seconds, map: JSON.parse(fs.readFileSync("public/map.json")) }));
console.log("seconds", seconds.toFixed(2), "words", words.length, "wps", (words.length / seconds).toFixed(2));
