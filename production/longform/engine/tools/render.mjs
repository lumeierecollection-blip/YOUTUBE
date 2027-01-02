// render.mjs <key> stills [sceneIds|all]  | thumbnail | chunk <i> <n> | plan
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill, renderMedia, openBrowser} from '@remotion/renderer';
import {dirs} from './lib.mjs';
import {buildTimeline} from './timeline.mjs';
const [key, mode, x, y] = process.argv.slice(2);
const {d, pub, out} = dirs(key);
const timeline = buildTimeline(key);
// registerRoot lives in the shared engine, which each entry calls through registerChannel
const serveUrl = await bundle({entryPoint: path.join(d, 'src/entry.jsx'), publicDir: pub, ignoreRegisterRootWarning: true});
const inputProps = {timeline};
const browserExecutable = process.env.BROWSER_EXECUTABLE || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const chromiumOptions = {gl: 'swangle'};
const common = {serveUrl, inputProps, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000};
const comp = await selectComposition({...common, id: mode === 'thumbnail' ? 'Thumbnail' : 'LongForm'});
if (mode === 'thumbnail') {
  await renderStill({...common, composition: comp, output: path.join(out, 'thumbnail.png')});
} else if (mode === 'stills') {
  const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
  const want = !x || x === 'all' ? null : new Set(x.split(','));
  fs.mkdirSync(path.join(out, 'stills'), {recursive: true});
  for (const s of timeline.scenes) {
    if (want && !want.has(s.id)) continue;
    for (const [tag, q] of [['a', 0.15], ['b', 0.6], ['c', 0.95]]) {
      await renderStill({...common, puppeteerInstance: browser, composition: comp, frame: Math.min(comp.durationInFrames - 1, s.from + Math.floor(s.frames * q)), output: path.join(out, 'stills', `${s.id}-${tag}.jpg`), imageFormat: 'jpeg', scale: 0.5});
    }
    console.log('still', s.id);
  }
  await browser.close({silent: true});
} else if (mode === 'chunk') {
  const i = +x, n = +y, size = Math.ceil(comp.durationInFrames / n), a = i * size, b = Math.min(comp.durationInFrames, a + size) - 1;
  if (a > b) process.exit(0);
  await renderMedia({...common, composition: comp, codec: 'h264', crf: 19, muted: true, frameRange: [a, b], outputLocation: path.join(out, `chunk-${String(i).padStart(3, '0')}.mp4`), concurrency: 4, imageFormat: 'jpeg', jpegQuality: 92});
} else throw new Error('mode: stills | thumbnail | chunk');
