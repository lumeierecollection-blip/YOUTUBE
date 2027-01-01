// voice + music bed (CC BY 3.0) + CC0 cues -> public/mix.wav and public/timing.json (all timing comes from the spoken words)
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';

const lib = process.argv[2] + '/platform/longform/v2/audio';
const segs = JSON.parse(fs.readFileSync('segments.json'));
const raw = JSON.parse(fs.readFileSync('build/words.json')).words;
const count = s => s.trim().split(/\s+/).length;
const expected = segs.reduce((n, s) => n + count(s.say), 0);
if (raw.length !== expected) throw new Error(`voice has ${raw.length} words, script has ${expected}`);
for (const s of segs) {
  const n = s.caps.reduce((a, c) => a + c[1], 0);
  if (n !== count(s.say)) throw new Error(`captions of ${s.scene}: ${n} words, ${count(s.say)} spoken`);
}
const LEAD = Math.max(0, raw[0].start - 0.08);
const TEMPO = Math.min(1.15, Math.max(1, (raw.at(-1).end - LEAD) / (raw.length / 3.0)));
const words = raw.map(w => ({...w, start: (w.start - LEAD) / TEMPO, end: (w.end - LEAD) / TEMPO}));
const FPS = 30, seconds = words.at(-1).end + 0.45, frames = Math.ceil(seconds * FPS);

const starts = [], caps = [];
let i = 0;
for (const s of segs) {
  starts.push(Math.max(0, Math.round(words[i].start * FPS) - 4));
  let j = i;
  for (const [text, n] of s.caps) { caps.push([Math.max(0, Math.round(words[j].start * FPS) - 1), text]); j += n; }
  i += count(s.say);
}
starts[0] = 0;
const scenes = segs.map((s, k) => [s.scene, starts[k], (starts[k + 1] ?? frames) - starts[k]]);
const wordFrame = w => Math.round((words.find(x => x.text.toLowerCase().startsWith(w))?.start ?? 0) * FPS);
const timing = {frames, caps, scenes, guess: wordFrame('i'), words: words.length, wps: +(words.length / seconds).toFixed(2)};
fs.writeFileSync('public/timing.json', JSON.stringify(timing));

const inputs = ['-i', 'build/voice.mp3', '-stream_loop', '-1', '-i', `${lib}/music/MUSIC_MYSTERY.mp3`];
const chains = [
  `[0:a]atrim=start=${LEAD},asetpts=PTS-STARTPTS,atempo=${TEMPO},highpass=f=70,acompressor=threshold=-22dB:ratio=6:attack=4:release=160:makeup=4,loudnorm=I=-16:TP=-2,aresample=48000[v]`,
  `[1:a]atrim=0:${seconds},loudnorm=I=-27:TP=-8,aresample=48000,volume='if(lt(t,3),1.9,1)':eval=frame,afade=t=out:st=${seconds - 0.6}:d=0.6[m]`,
];
const mix = ['[v]', '[m]'];
const at = name => scenes.find(s => s[0] === name)[1] / FPS;
const cues = [['SFX_IMPACT', 0, 0.35], ['SFX_WHOOSH', 1.2, 0.3], ['SFX_WHOOSH', 2.0, 0.3], ['SFX_WHOOSH', 3.07, 0.3],
  ...scenes.slice(1).map(s => ['SFX_WHOOSH', s[1] / FPS, 0.22]),
  ...[0, 1, 2, 3].map(k => ['SFX_MOUSE_CLICK', at('four') + k * (scenes[1][2] / FPS) / 4.4, 0.5]),
  ['SFX_RISER', at('wall'), 0.14], ['SFX_IMPACT', at('raffle'), 0.25]];
cues.forEach(([name, t, vol], k) => {
  inputs.push('-i', `${lib}/sfx/${name}.mp3`);
  chains.push(`[${k + 2}:a]aresample=48000,atrim=0:1.2,afade=t=out:st=0.8:d=0.4,volume=${vol},adelay=${Math.max(0, Math.round((t - 0.08) * 1000))}:all=1[s${k}]`);
  mix.push(`[s${k}]`);
});
chains.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=longest,alimiter=limit=0.85:level=false,atrim=0:${seconds}[a]`);
execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', chains.join(';'), '-map', '[a]', 'public/mix.wav'], {stdio: 'inherit'});
console.log('seconds', seconds.toFixed(2), 'words', words.length, 'wps', timing.wps, JSON.stringify(scenes));
