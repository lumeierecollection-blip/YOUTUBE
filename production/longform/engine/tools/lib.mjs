import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const KEYS = ['ai-tested', 'hidden-past', 'last-clause', 'dopamine-loop', 'gray-matter', 'red-space-facts'];
export const dirs = (key) => {
  if (!KEYS.includes(key)) throw new Error(`channel key must be one of ${KEYS.join(', ')}`);
  const d = path.join(ROOT, key), cache = path.join(d, '.cache'), pub = path.join(cache, 'public'), outp = path.join(cache, 'out');
  fs.mkdirSync(pub, {recursive: true}); fs.mkdirSync(outp, {recursive: true});
  return {d, cache, pub, out: outp};
};
export const readJson = (f, fallback) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : fallback);
export const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
