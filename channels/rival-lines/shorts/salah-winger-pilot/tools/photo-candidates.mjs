// Rival Lines Salah pilot: list licence-eligible Wikimedia Commons photos per player, from the player's Commons category and its
// direct subcategories (one batched API call per category, so Commons does not throttle the runner). Writes numbered contact sheets
// for a person to choose from. Only public domain, CC0, CC BY and CC BY-SA files are kept; everything else is dropped and counted.
//   node photo-candidates.mjs <out-dir>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const OUT = path.resolve(process.argv[2] || "photos-out");
fs.mkdirSync(OUT, { recursive: true });
const UA = "RivalLinesResearch/1.0 (GitHub Actions; licence-checked photo selection)";
const API = "https://commons.wikimedia.org/w/api.php?format=json&formatversion=2";
const OK = /^(public domain|pd\b|cc0|cc[- ]by(-sa)?[- ]?\d(\.\d)?|cc by(-sa)? \d\.\d)/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function j(url) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    const t = await r.text();
    try { return JSON.parse(t); } catch { await sleep(5000 * (i + 1)); }
  }
  return {};
}
const strip = (v) => (v || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const PLAYERS = process.env.PHOTO_PLAYERS ? JSON.parse(process.env.PHOTO_PLAYERS) : {
  "Mohamed Salah": ["Category:Mohamed Salah"],
  "Ryan Giggs": ["Category:Ryan Giggs"],
  "Cristiano Ronaldo": ["Category:Cristiano Ronaldo with Manchester United", "Category:Cristiano Ronaldo"],
  "Thierry Henry": ["Category:Thierry Henry"],
};
const summary = {};
for (const [player, roots] of Object.entries(PLAYERS)) {
  const cats = new Set(roots);
  for (const root of roots) {
    await sleep(1200);
    const d = await j(`${API}&action=query&list=categorymembers&cmtype=subcat&cmlimit=100&cmtitle=${encodeURIComponent(root)}`);
    for (const m of d.query?.categorymembers || []) if (/manchester united|liverpool|chelsea|arsenal|200[3-9]|portrait/i.test(m.title)) cats.add(m.title);
  }
  const files = new Map();
  let dropped = 0;
  for (const cat of [...cats].slice(0, 25)) {
    let cont = "";
    for (let page = 0; page < 4; page++) {
      await sleep(1200);
      const d = await j(`${API}&action=query&generator=categorymembers&gcmtype=file&gcmlimit=50&gcmtitle=${encodeURIComponent(cat)}&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=500${cont}`);
      for (const pg of d.query?.pages || []) {
        const ii = pg.imageinfo?.[0]; if (!ii || files.has(pg.title)) continue;
        const m = ii.extmetadata || {};
        const lic = strip(m.LicenseShortName?.value);
        if (!/jpe?g|png/.test(ii.mime) || Math.min(ii.width, ii.height) < 700) continue;
        if (!OK.test(lic)) { dropped++; continue; }
        files.set(pg.title, { title: pg.title, category: cat, page: ii.descriptionurl, width: ii.width, height: ii.height, full: ii.url, thumb: ii.thumburl,
          licence: lic, licence_url: strip(m.LicenseUrl?.value), artist: strip(m.Artist?.value), credit: strip(m.Credit?.value),
          date: strip(m.DateTimeOriginal?.value), description: strip(m.ImageDescription?.value).slice(0, 240), restrictions: strip(m.Restrictions?.value) });
      }
      if (!d.continue) break;
      cont = "&" + new URLSearchParams(d.continue).toString();
    }
  }
  const dir = path.join(OUT, slug(player)); fs.mkdirSync(dir, { recursive: true });
  const list = [...files.values()].slice(0, 80);
  for (const [i, f] of list.entries()) {
    await sleep(250);
    const r = await fetch(f.thumb, { headers: { "User-Agent": UA } });
    if (!r.ok) continue;
    f.n = i; f.preview = `${slug(player)}/${String(i).padStart(2, "0")}.jpg`;
    fs.writeFileSync(path.join(OUT, f.preview), Buffer.from(await r.arrayBuffer()));
  }
  const kept = list.filter((f) => f.preview);
  if (kept.length) {
    for (let s = 0; s * 20 < kept.length; s++) {
      const chunk = kept.slice(s * 20, s * 20 + 20);
      execFileSync("montage", [...chunk.flatMap((f) => ["-label", String(f.n), path.join(OUT, f.preview)]), "-tile", "5x", "-geometry", "300x400+6+6", "-pointsize", "28", path.join(OUT, `sheet-${slug(player)}-${s}.jpg`)]);
    }
  }
  summary[player] = { categories: [...cats], kept: kept.length, dropped_for_licence: dropped, files: kept };
  console.log(`${player}: ${kept.length} eligible photos from ${cats.size} categories, ${dropped} dropped for licence`);
}
fs.writeFileSync(path.join(OUT, "photo-candidates.json"), JSON.stringify(summary, null, 2));
