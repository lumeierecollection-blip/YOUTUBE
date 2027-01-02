// Downloads assets.json into .cache/public and records size and sha256. Fails on any miss: no placeholders.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dirs, readJson} from './lib.mjs';
const key = process.argv[2], {d, cache, pub} = dirs(key);
const list = readJson(path.join(d, 'assets.json'), []);
const resolved = readJson(path.join(cache, 'assets.resolved.json'), {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const failed = [];
for (const a of list) {
  for (const k of ['id', 'type', 'file', 'licence', 'credit']) if (!a[k]) failed.push(`${a.id}: missing ${k}`);
  const dest = path.join(pub, a.file);
  fs.mkdirSync(path.dirname(dest), {recursive: true});
  if (a.local) fs.copyFileSync(path.join(d, a.local), dest); // small generated or committed files
  else if (!fs.existsSync(dest)) {
    let err;
    for (let i = 0; i < 5; i++) {
      try {
        const r = await fetch(a.url, {headers: {'user-agent': 'documentary-asset-fetch/1.0'}, signal: AbortSignal.timeout(180000)});
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        if ((r.headers.get('content-type') || '').startsWith('text/html')) throw new Error('got an HTML page, not a file');
        fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer())); err = null; break;
      } catch (e) { err = e; await sleep(4000 * (i + 1)); }
    }
    if (err) { failed.push(`${a.id}: ${a.url} ${err.message}`); continue; }
    await sleep(700);
  }
  const buf = fs.readFileSync(dest);
  const kind = /\.(mp4|webm|mov|ogv)$/i.test(a.file) ? 'video' : /\.(mp3|wav|ogg|flac|m4a)$/i.test(a.file) ? 'audio' : /\.(jpe?g|png|webp|gif|svg)$/i.test(a.file) ? 'image' : 'data';
  let w = 0, h = 0, seconds = 0;
  if (['image', 'video', 'audio'].includes(kind) && !a.file.endsWith('.svg')) {
    const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', dest]).toString());
    w = j.streams?.find((s) => s.width)?.width || 0; h = j.streams?.find((s) => s.height)?.height || 0; seconds = +j.format?.duration || 0;
  }
  resolved[a.id] = {file: a.file, kind, w, h, seconds, credit: a.credit, licence: a.licence, sha256: crypto.createHash('sha256').update(buf).digest('hex')};
}
fs.writeFileSync(path.join(cache, 'assets.resolved.json'), JSON.stringify(resolved, null, 1));
console.log(`${Object.keys(resolved).length}/${list.length} assets ready`);
if (failed.length) { console.error(failed.join('\n')); process.exit(1); }
