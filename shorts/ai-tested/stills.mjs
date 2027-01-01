// Representative stills only; no video is rendered.
import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
import path from 'node:path';

const FRAMES = [12, 66, 100, 165, 215, 296, 322, 415, 450, 535, 640, 700, 800, 850, 930, 1000, 1025, 1095];
const serveUrl = await bundle({entryPoint: path.resolve('src/index.jsx'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: 'AITested'});
for (const [i, frame] of FRAMES.entries()) {
  await renderStill({composition, serveUrl, frame, output: `out/stills/${String(i + 1).padStart(2, '0')}_f${frame}.jpg`, imageFormat: 'jpeg', jpegQuality: 88, inputProps: composition.props});
  console.log('still', i + 1, frame);
}
