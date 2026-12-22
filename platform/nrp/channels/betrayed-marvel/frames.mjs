// Single frames of a staged Short, for a look before the long render (MODE "frames"). It takes the narration times and the
// pictures of an earlier render, so it needs no voice and no downloads and takes a few minutes instead of twenty.
// FRAMES: line 1 the Short, line 2 its earlier render folder on the renders branch, line 3 the graphics back ends to try
// ("default" or one of Remotion's names), line 4 the times in seconds.
// The script is copied into the engine clone, next to node_modules. Usage: node frames.mjs FRAMES PUBLIC_DIR OUTDIR
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const [list, publicDir, out] = process.argv.slice(2);
const [, , gls, times] = fs.readFileSync(list, 'utf8').trim().split('\n').map((l) => l.trim());
const n = Math.round(JSON.parse(fs.readFileSync('src/nrp/data.json', 'utf8')).duration * 30);
fs.writeFileSync('src/nrp/index.tsx', `import React from 'react'; import {Composition, registerRoot} from 'remotion'; import {Short as S} from './Short';
const F = S as React.FC<{check?: boolean}>; registerRoot(() => <Composition id="NrpShort" component={F} width={1080} height={1920} fps={30} durationInFrames={${n}} defaultProps={{check: false}} />);`);
const exe = process.env.CHROME_PATH, serveUrl = await bundle({entryPoint: path.resolve('src/nrp/index.tsx'), publicDir: path.resolve(publicDir)});
for (const gl of gls.split(/\s+/)) {
  const chromiumOptions = gl === 'default' ? {} : {gl}, o = {serveUrl, id: 'NrpShort', browserExecutable: exe, chromeMode: 'chrome-for-testing', chromiumOptions, inputProps: {check: true}};
  const dir = path.join(out, gl); fs.mkdirSync(dir, {recursive: true});
  try {
    const puppeteerInstance = await openBrowser('chrome', {browserExecutable: exe, chromeMode: 'chrome-for-testing', chromiumOptions});
    const composition = await selectComposition({...o, puppeteerInstance});
    for (const t of times.split(/\s+/)) {
      const a = Date.now(), frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * 30));
      await renderStill({...o, puppeteerInstance, composition, frame, imageFormat: 'jpeg', jpegQuality: 86, scale: 0.5, output: path.resolve(dir, t.padStart(5, '0') + '.jpg'), timeoutInMilliseconds: 120000,
        onBrowserLog: ({text}) => { const i = text.indexOf('OVERLAP_CHECK '); if (i >= 0) { const r = JSON.parse(text.slice(i + 14)); if (r.hits.length || r.cut.length) console.log(gl, t, r.shot, 'on a picture', JSON.stringify(r.hits), 'cut', r.cut.join(' ')); } else if (/error/i.test(text)) console.log(text.slice(0, 300)); }});
      console.log(gl, t, ((Date.now() - a) / 1000).toFixed(1) + ' s');
    }
    await puppeteerInstance.close({silent: true});
  } catch (e) { console.log(gl, 'FAILED', String(e.stack || e).slice(0, 900)); }
}
