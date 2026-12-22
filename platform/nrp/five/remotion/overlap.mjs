// Does any word touch a photograph? Renders every n-th frame small with the composition's own probe switched on (it measures
// the drawn elements in the browser) and collects its console lines. The idea is the layout checker of
// manoletre/explainer-video (MIT, cea06747); the code is our own. Bounding boxes are used, so a turned object can only be
// reported too early, never too late.
// Usage: node overlap.mjs COMPOSITION PROPS.json OUT.json [everyNthFrame]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';

const [id, propsFile, out, nth = '5'] = process.argv.slice(2);
const inputProps = {...JSON.parse(fs.readFileSync(propsFile, 'utf8')), check: true};
const browserExecutable = process.env.CHROME_PATH || null;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable});
const seen = new Map();
await renderFrames({
  composition, serveUrl, inputProps, browserExecutable, imageFormat: 'jpeg', scale: 0.3, everyNthFrame: Number(nth), concurrency: 2, muted: true,
  outputDir: fs.mkdtempSync(path.join(os.tmpdir(), 'overlap-')), onStart: () => undefined, onFrameUpdate: () => undefined,
  onBrowserLog: ({text}) => {
    const i = text.indexOf('OVERLAP_CHECK ');
    if (i >= 0) { const r = JSON.parse(text.slice(i + 14)); seen.set(r.frame, r); }
  },
});
const rows = [...seen.values()].sort((a, b) => a.frame - b.frame), bad = rows.filter((r) => r.hits.length), cut = rows.filter((r) => r.cut.length);
fs.writeFileSync(out, JSON.stringify({
  composition: id, every_nth_frame: Number(nth), frames_expected: Math.ceil(composition.durationInFrames / Number(nth)), frames_checked: rows.length,
  frames_with_words_on_a_photo: bad.length, frames_with_cut_words: cut.length, problems: bad,
  cut: cut.map((r) => ({frame: r.frame, t: r.t, shot: r.shot, cut: r.cut})), seen: [...new Set(rows.flatMap((r) => r.words))],
  // how many checked frames each photograph was measured on: zero for one that is in the film would mean the check is blind to it
  photo_frames: Object.fromEntries([...new Set(rows.flatMap((r) => r.photos))].map((k) => [k, rows.filter((r) => r.photos.includes(k)).length])),
}, null, 1));
console.log(`overlap: ${rows.length} frames, ${bad.length} with words on a photo, ${cut.length} with cut words`);
