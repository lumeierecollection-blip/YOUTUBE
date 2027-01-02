// episode.json + narration timing -> .cache/out/timeline.json (the props the renderer uses).
// Without narration (storyboard stills) durations are estimated at 150 wpm and flagged as estimated.
import fs from 'node:fs';
import path from 'node:path';
import {dirs, readJson, norm} from './lib.mjs';
export function buildTimeline(key) {
  const {d, cache, out} = dirs(key), fps = 30;
  const ep = readJson(path.join(d, 'episode.json'));
  const timing = readJson(path.join(cache, 'timing.json'), {});
  const assets = readJson(path.join(cache, 'assets.resolved.json'), {});
  let from = 0, estimated = 0;
  const problems = [];
  const scenes = ep.scenes.map((s) => {
    const t = timing[s.id];
    const words = (s.narration || '').split(/\s+/).filter(Boolean);
    if (words.length && !t) estimated++;
    const speech = t ? t.seconds : words.length / 2.5;
    const lead = s.lead ?? 0.25, tail = s.tail ?? 0.45;
    const frames = Math.round((words.length ? lead + speech + tail : s.seconds || 3) * fps);
    const spoken = t ? t.words.map((w) => ({n: norm(w.w), at: lead + w.s})) : words.map((w, i) => ({n: norm(w), at: lead + i / 2.5}));
    const joined = spoken.map((w) => w.n);
    const find = (phrase) => {
      const p = norm(phrase).split(' ');
      const i = joined.findIndex((_, j) => p.every((q, k) => (joined[j + k] || '').startsWith(q)));
      if (i < 0) { problems.push(`${s.id}: cue "${phrase}" not found in narration`); return 0; }
      return Math.round(spoken[i].at * fps);
    };
    const cueFrames = Object.fromEntries(Object.entries(s.cues || {}).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * frames) : find(v)]));
    // offset (seconds) shifts a cue-anchored keyframe, e.g. to hold a framing until just before a phrase
    const keyframes = (s.camera?.keyframes || []).map((k) => (k.cue ? {...k, at: Math.min(1, Math.max(0, (find(k.cue) + (k.offset || 0) * fps) / frames))} : k));
    const transitionFrames = Math.round((s.transition?.type && s.transition.type !== 'cut' ? s.transition.seconds ?? 0.6 : 0) * fps);
    const r = {...s, from, frames, transitionFrames, cueFrames, camera: {...s.camera, keyframes}};
    from += frames;
    return r;
  });
  if (problems.length) console.warn(problems.join('\n'));
  const tl = {key, fps, frames: from, estimated: estimated > 0, theme: ep.theme, assets, scenes};
  fs.writeFileSync(path.join(out, 'timeline.json'), JSON.stringify(tl));
  return tl;
}
if (process.argv[1].endsWith('timeline.mjs')) {
  const tl = buildTimeline(process.argv[2]);
  console.log(`${tl.scenes.length} scenes, ${(tl.frames / 30 / 60).toFixed(2)} min${tl.estimated ? ' (ESTIMATED: no narration yet)' : ''}`);
}
