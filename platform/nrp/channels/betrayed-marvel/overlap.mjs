// Does any added word touch a picture? Renders every n-th frame small with the composition's own probe switched on (it measures
// the drawn elements in the browser) and collects its console lines. The idea is the layout checker of
// manoletre/explainer-video (MIT, cea06747); the code is our own (platform/nrp/five/remotion on claude/court-spotlight-five).
// Bounding boxes are used, so a turned object can only be reported too early, never too late. The script is copied into the
// engine clone, next to node_modules, and ends with code 3 when a word is on a picture or a frame was not measured.
// Usage: node overlap.mjs ENTRY COMPOSITION PUBLIC_DIR OUT.json [everyNthFrame]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';

const [entry, id, publicDir, out, nth = '4'] = process.argv.slice(2);
const inputProps = {check: true};
const browserExecutable = process.env.CHROME_PATH || null;
const serveUrl = await bundle({entryPoint: path.resolve(entry), publicDir: path.resolve(publicDir)});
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
const expected = Math.ceil(composition.durationInFrames / Number(nth));
fs.writeFileSync(out, JSON.stringify({
  composition: id, every_nth_frame: Number(nth), frames_expected: expected, frames_checked: rows.length,
  frames_with_words_on_a_photo: bad.length, frames_with_cut_words: cut.length, problems: bad,
  cut: cut.map((r) => ({frame: r.frame, t: r.t, shot: r.shot, cut: r.cut})), seen: [...new Set(rows.flatMap((r) => r.words))],
  // how many checked frames each picture was measured on: zero for one that is in the film would mean the check is blind to it
  photo_frames: Object.fromEntries([...new Set(rows.flatMap((r) => r.photos))].map((k) => [k, rows.filter((r) => r.photos.includes(k)).length])),
}, null, 1));
console.log(`overlap: ${rows.length} of ${expected} frames, ${bad.length} with words on a picture, ${cut.length} with cut words`);
if (bad.length || rows.length < expected) process.exit(3);
