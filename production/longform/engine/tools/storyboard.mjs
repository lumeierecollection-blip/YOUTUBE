// storyboard.md (with camera and asset credits) generated from episode.json and the timeline.
import fs from 'node:fs';
import path from 'node:path';
import {dirs, readJson} from './lib.mjs';
import {buildTimeline} from './timeline.mjs';
const key = process.argv[2], {d} = dirs(key), tl = buildTimeline(key), ep = readJson(path.join(d, 'episode.json')), assets = readJson(path.join(d, 'assets.json'));
const t = (f) => `${Math.floor(f / 30 / 60)}:${String(Math.floor(f / 30 % 60)).padStart(2, '0')}`;
let md = `# ${ep.title}\n\nStoryboard generated from episode.json. Times are ${tl.estimated ? 'ESTIMATED (no narration yet)' : 'from the narration'}. Total ${t(tl.frames)}.\n`;
let ch = '';
for (const s of tl.scenes) {
  if (s.chapter !== ch) { ch = s.chapter; md += `\n## ${ch}\n`; }
  const k = s.camera?.keyframes || [];
  md += `\n### ${s.id} · ${t(s.from)} · ${(s.frames / 30).toFixed(1)} s · ${s.component}\n` +
    `- Narration: ${s.narration}\n- Visual objective: ${s.visual_objective}\n- Assets: ${(s.assets || []).join(', ') || 'typeset graphic only'}\n` +
    `- Camera: ${k.length ? `${s.camera.purpose}. ${k.map((q) => `(${Math.round(q.x)},${Math.round(q.y)}) x${q.zoom}`).join(' to ')}` : 'locked; movement is inside the graphic'}\n` +
    `- Transition: ${s.transition?.type || 'cut'}\n- Graphics: ${Object.keys(s.props || {}).length ? JSON.stringify(s.props) : 'none'}\n- Sound: ${(s.sfx || []).map((x) => x.asset).join(', ') || 'narration and music bed'}\n- Sources: ${(s.sources || []).join(', ') || 'no factual claim'}\n`;
}
fs.writeFileSync(path.join(d, 'storyboard.md'), md);
fs.writeFileSync(path.join(d, 'credits.md'), '# Credits\n\n' + assets.map((a) => `- ${a.id}: ${a.credit} (${a.licence}) ${a.page_url}`).join('\n') + '\n');
