import fs from 'node:fs';
import path from 'node:path';
import {dirs, readJson} from './lib.mjs';
const {d, cache, out} = dirs(process.argv[2]);
const tl = readJson(path.join(out, 'timeline.json')), timing = readJson(path.join(cache, 'timing.json'));
const ts = (x) => new Date(x * 1000).toISOString().slice(11, 23).replace('.', ',');
let n = 0, srt = '';
for (const s of tl.scenes) {
  const t = timing[s.id]; if (!t) continue;
  const base = s.from / 30 + (s.lead ?? 0.25);
  // captions use the script's own words (the engine's tokens drop punctuation); timing is proportional per 9-word block
  const words = s.narration.split(/\s+/).filter(Boolean), per = t.seconds / words.length;
  for (let i = 0; i < words.length; i += 9) srt += `${++n}\n${ts(base + i * per)} --> ${ts(base + Math.min(words.length, i + 9) * per)}\n${words.slice(i, i + 9).join(' ')}\n\n`;
}
fs.writeFileSync(path.join(out, 'captions.srt'), srt);
fs.writeFileSync(path.join(out, 'narration.txt'), tl.scenes.map((s) => s.narration).filter(Boolean).join('\n\n'));
