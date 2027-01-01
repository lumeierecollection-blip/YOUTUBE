// Representative stills only; no video is rendered.
import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

// Hook shots, then two points in every scene.
const timing = JSON.parse(fs.readFileSync('public/timing.json'));
const FRAMES = [10, 48, 75, 110, ...timing.scenes.slice(1).flatMap(([, from, d]) => [from + Math.floor(d * 0.45), from + d - 5])];
const serveUrl = await bundle({entryPoint: path.resolve('src/index.jsx'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: 'AITested'});
for (const [i, frame] of FRAMES.entries()) {
  await renderStill({composition, serveUrl, frame, output: `out/stills/${String(i + 1).padStart(2, '0')}_f${frame}.jpg`, imageFormat: 'jpeg', jpegQuality: 88, inputProps: composition.props});
  console.log('still', i + 1, frame);
}
