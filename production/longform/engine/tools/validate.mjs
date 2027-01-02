// Fail-closed checks on an episode: claims trace to sources, assets are licensed, scenes vary.
import path from 'node:path';
import {dirs, readJson} from './lib.mjs';
const key = process.argv[2], {d} = dirs(key);
const need = (f) => { const j = readJson(path.join(d, f)); if (!j) { console.error(`missing ${f}`); process.exit(1); } return j; };
const ep = need('episode.json'), sources = need('sources.json'), evidence = need('evidence.json'), assets = need('assets.json');
const errors = [], warns = [];
const S = new Map(sources.map((s) => [s.id, s])), C = new Map(evidence.map((c) => [c.claim_id, c])), A = new Set(assets.map((a) => a.id));
for (const s of sources) if (!/^https?:\/\//.test(s.url || '')) errors.push(`source ${s.id}: no url`);
for (const c of evidence) { if (!c.source_ids?.length) errors.push(`claim ${c.claim_id}: no source`); for (const i of c.source_ids || []) if (!S.has(i)) errors.push(`claim ${c.claim_id}: unknown source ${i}`); }
for (const a of assets) if (!a.licence || !(a.page_url || a.local)) errors.push(`asset ${a.id}: licence and page_url (or local) required`);
const ids = new Set();
let prev, run = 0, words = 0;
for (const s of ep.scenes) {
  if (ids.has(s.id)) errors.push(`duplicate scene id ${s.id}`); ids.add(s.id);
  for (const k of ['component', 'visual_objective']) if (!s[k]) errors.push(`${s.id}: missing ${k}`);
  for (const c of s.claims || []) if (!C.has(c)) errors.push(`${s.id}: unknown claim ${c}`);
  if (/\d/.test(s.narration || '') && !(s.claims || []).length) errors.push(`${s.id}: narration has a figure or date but no claim id`);
  for (const a of s.assets || []) if (!A.has(a)) errors.push(`${s.id}: unknown asset ${a}`);
  for (const x of s.sfx || []) if (!A.has(x.asset)) errors.push(`${s.id}: unknown sfx asset ${x.asset}`);
  if (s.camera?.keyframes?.length && !s.camera.purpose) errors.push(`${s.id}: camera movement without a purpose`);
  run = s.component === prev ? run + 1 : 1; prev = s.component;
  if (run === 3) warns.push(`${s.id}: third ${s.component} in a row`);
  words += (s.narration || '').split(/\s+/).filter(Boolean).length;
}
if (ep.music?.asset && !A.has(ep.music.asset)) errors.push(`unknown music asset ${ep.music.asset}`);
if (words < 1150) errors.push(`only ${words} words: under about 8 minutes`);
for (const w of warns) console.warn('warn:', w);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`ok: ${ep.scenes.length} scenes, ${words} words, ${evidence.length} claims, ${sources.length} sources, ${assets.length} assets`);
