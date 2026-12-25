// Extract chosen files from the Sonniss GDC bundle parts by byte range (no full download), verify CRC32, write them to a folder
// on the runner. The folder must never be committed or uploaded unsealed (licence: no redistribution as sound effects).
//   node fetch-sonniss.mjs <index.json> <selection.json> <out-dir>
// selection.json: [{ "id": "...", "bundle": "2026", "path": "<exact zip path>" }, ...]  (manifest.json rows also work)
// Writes <out-dir>/<id>.<ext> and <out-dir>/fetched.json (id, path, bytes, crc32, sha256, bytes_downloaded).
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { range } from "./index-sonniss.mjs";

const [indexPath, selPath, out] = process.argv.slice(2);
const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
const sel = JSON.parse(fs.readFileSync(selPath, "utf8"));
const rows = Array.isArray(sel) ? sel : sel.sounds;
fs.mkdirSync(out, { recursive: true });

const crcTable = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return ((c ^ -1) >>> 0).toString(16).padStart(8, "0"); };

const done = []; let total = 0;
for (const r of rows) {
  let hit = null, part = null;
  for (const b of index.bundles[r.bundle] || []) { const f = (b.files || []).find((x) => x.path === r.path); if (f) { hit = f; part = b; break; } }
  if (!hit) throw new Error(`not in index: ${r.bundle} ${r.path}`);
  const lh = await range(part.url, hit.header_offset, hit.header_offset + 29);
  if (lh.readUInt32LE(0) !== 0x04034b50) throw new Error(`bad local header for ${r.path}`);
  const start = hit.header_offset + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28);
  const comp = await range(part.url, start, start + hit.compressed - 1);
  total += 30 + comp.length;
  const data = hit.method === 0 ? comp : hit.method === 8 ? zlib.inflateRawSync(comp) : null;
  if (!data) throw new Error(`unsupported zip method ${hit.method} for ${r.path}`);
  const c = crc32(data);
  if (c !== hit.crc32 || data.length !== hit.bytes) throw new Error(`CRC/size mismatch for ${r.path}: ${c} vs ${hit.crc32}`);
  const sha256 = crypto.createHash("sha256").update(data).digest("hex");
  if (r.sha256 && r.sha256 !== sha256) throw new Error(`sha256 changed for ${r.id}: ${sha256} vs manifest ${r.sha256}`);
  const file = `${r.id}${path.extname(r.path).toLowerCase() || ".wav"}`;
  fs.writeFileSync(path.join(out, file), data);
  done.push({ id: r.id, bundle: r.bundle, path: r.path, file, bytes: data.length, crc32: c, sha256, part: part.url.split("/").pop() });
  console.log(`fetched ${r.id}: ${(data.length / 1e6).toFixed(2)} MB from ${part.url.split("/").pop()}`);
}
fs.writeFileSync(path.join(out, "fetched.json"), JSON.stringify({ fetched_at: new Date().toISOString(), bytes_downloaded: total, files: done }, null, 1));
console.log(`${done.length} files, ${(total / 1e6).toFixed(1)} MB downloaded in total (only the chosen entries)`);
