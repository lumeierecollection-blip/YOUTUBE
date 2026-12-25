// List every file in the Sonniss GDC bundle parts without downloading them: read each zip's central directory with HTTP Range requests.
//   node index-sonniss.mjs <out.json> [bundle ...]       bundles: 2026 2024 2023 (default 2026 2024)
// Writes file names, sizes and byte offsets only (no audio). The official parts are listed on gdc.sonniss.com and sonniss.com/gameaudiogdc.
// Licence (sonniss.com/gdc-bundle-license/ v2.0): the files may not be redistributed as sound effects, so this repository (public) never holds them.
import fs from "node:fs";

export const BUNDLES = {
  2026: Array.from({ length: 5 }, (_, i) => `https://downloads.sonniss.com/Sonniss.com-GDC2026-GameAudioBundle${i + 1}of5.zip`),
  2024: Array.from({ length: 9 }, (_, i) => `https://downloads.sonniss.com/Sonniss.com-GDC2024-GameAudioBundle${i + 1}of9.zip`),
  2023: Array.from({ length: 14 }, (_, i) => `https://downloads.sonniss.com/Sonniss.com-GDC2023-GameAudioBundle${i + 1}of14.zip`),
};
const UA = { "User-Agent": "Mozilla/5.0 (rival-lines-audio indexer)" };

export async function range(url, a, b, tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { ...UA, Range: `bytes=${a}-${b}` }, signal: AbortSignal.timeout(120000) });
      if (r.status !== 206) throw new Error(`${url}: HTTP ${r.status} for a range request`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { last = e; await new Promise((s) => setTimeout(s, 2000 * (i + 1))); }
  }
  throw last;
}
export async function size(url) {
  const r = await fetch(url, { method: "HEAD", headers: UA, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return { bytes: Number(r.headers.get("content-length")), ranges: r.headers.get("accept-ranges"), modified: r.headers.get("last-modified") };
}

export async function centralDirectory(url) {
  const { bytes: total, ranges, modified } = await size(url);
  const tailLen = Math.min(total, 65536 + 22 + 20 + 56);
  const tail = await range(url, total - tailLen, total - 1);
  const e = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (e < 0) throw new Error(`${url}: no end-of-central-directory record`);
  let disk = tail.readUInt16LE(e + 4), cdDisk = tail.readUInt16LE(e + 6), count = tail.readUInt16LE(e + 10), cdSize = tail.readUInt32LE(e + 12), cdOff = tail.readUInt32LE(e + 16);
  const loc = e - 20;
  if (loc >= 0 && tail.readUInt32LE(loc) === 0x07064b50) { // ZIP64
    const z64 = Number(tail.readBigUInt64LE(loc + 8));
    const rec = await range(url, z64, z64 + 55);
    count = Number(rec.readBigUInt64LE(32)); cdSize = Number(rec.readBigUInt64LE(40)); cdOff = Number(rec.readBigUInt64LE(48));
    disk = rec.readUInt32LE(16); cdDisk = rec.readUInt32LE(20);
  }
  if (disk !== 0 || cdDisk !== 0) throw new Error(`${url}: spanned archive (disk ${disk}, cd disk ${cdDisk}); not supported`);
  const cd = await range(url, cdOff, cdOff + cdSize - 1);
  const files = [];
  for (let o = 0, n = 0; n < count; n++) {
    if (cd.readUInt32LE(o) !== 0x02014b50) throw new Error(`${url}: bad central header at ${o}`);
    const method = cd.readUInt16LE(o + 10), crc = cd.readUInt32LE(o + 16);
    let csize = cd.readUInt32LE(o + 20), usize = cd.readUInt32LE(o + 24);
    const nl = cd.readUInt16LE(o + 28), xl = cd.readUInt16LE(o + 30), kl = cd.readUInt16LE(o + 32);
    let off = cd.readUInt32LE(o + 42);
    const name = cd.toString("utf8", o + 46, o + 46 + nl);
    let x = o + 46 + nl; const xe = x + xl;
    while (x + 4 <= xe) { // ZIP64 extra field
      const id = cd.readUInt16LE(x), l = cd.readUInt16LE(x + 2); let p = x + 4;
      if (id === 1) {
        if (usize === 0xffffffff) { usize = Number(cd.readBigUInt64LE(p)); p += 8; }
        if (csize === 0xffffffff) { csize = Number(cd.readBigUInt64LE(p)); p += 8; }
        if (off === 0xffffffff) { off = Number(cd.readBigUInt64LE(p)); p += 8; }
      }
      x += 4 + l;
    }
    if (!name.endsWith("/")) files.push({ path: name, method, crc32: crc.toString(16).padStart(8, "0"), compressed: csize, bytes: usize, header_offset: off });
    o = xe + kl;
  }
  return { url, bytes: total, accept_ranges: ranges, last_modified: modified, entries: files.length, files };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [out, ...years] = process.argv.slice(2);
  const want = years.length ? years : ["2026", "2024"];
  const result = { generated_at: new Date().toISOString(), licence: "https://sonniss.com/gdc-bundle-license/", note: "file names and byte offsets only; no audio", bundles: {} };
  let fetched = 0;
  for (const y of want) {
    result.bundles[y] = [];
    for (const url of BUNDLES[y]) {
      try {
        const cd = await centralDirectory(url);
        result.bundles[y].push(cd);
        console.log(`${y} ${url.split("/").pop()}: ${cd.entries} files, ${(cd.bytes / 1e9).toFixed(2)} GB, ranges=${cd.accept_ranges}`);
      } catch (e) { console.log(`${y} ${url}: FAILED ${e.message}`); result.bundles[y].push({ url, error: e.message }); }
    }
  }
  fs.writeFileSync(out, JSON.stringify(result));
  const all = Object.values(result.bundles).flat().reduce((n, b) => n + (b.entries || 0), 0);
  console.log(`index: ${all} files`);
}
