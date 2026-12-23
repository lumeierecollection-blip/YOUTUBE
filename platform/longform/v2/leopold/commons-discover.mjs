#!/usr/bin/env node
/**
 * Lists candidate pictures for the Leopold II episode from Wikimedia Commons categories, with each file's licence, author, date, size and
 * description read from the Commons API, so pictures are chosen from evidence (licence and provenance) and not from memory.
 * Writes data/longform/hidden-past/leopold/commons-index.json. Nothing is downloaded here; platform/longform/v2/fetch-photos.mjs does that,
 * and refuses any licence that does not allow reuse. Usage: node platform/longform/v2/leopold/commons-discover.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const UA = "HiddenPastResearch/1.0 (documentary picture research; licences recorded)";
const API = "https://commons.wikimedia.org/w/api.php";
const strip = (v) => String(v ?? "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
// Commons answered HTTP 429 after 20 quick category calls (run 51205451128): 3 s between calls and a patient retry that honours Retry-After
const get = async (params) => { const u = new URL(API); for (const [k, v] of Object.entries({ format: "json", maxlag: "5", ...params })) u.searchParams.set(k, v);
  for (let attempt = 1; ; attempt++) { await new Promise((r) => setTimeout(r, 3000)); const r = await fetch(u, { headers: { "User-Agent": UA } }); if (r.ok) return r.json();
    if ((r.status !== 429 && r.status < 500) || attempt >= 6) throw new Error(`HTTP ${r.status}`); const ra = Number(r.headers.get("retry-after")) || 0; await new Promise((ok) => setTimeout(ok, Math.max(ra * 1000, attempt * 20000))); } };
const CATS = ["Congo Free State", "Atrocities of the Congo Free State", "Photographs of Leopold II of Belgium", "Portrait paintings of Leopold II of Belgium", "Caricatures of Leopold II of Belgium", "Leopold II of Belgium",
  "Henry Morton Stanley", "Portraits of Henry Morton Stanley", "Roger Casement", "Edmund Dene Morel", "George Washington Williams", "Alice Seeley Harris", "Congo Conference", "Berlin Conference", "Force Publique",
  "Anglo-Belgian India Rubber Company", "Maps of the Congo Free State", "Old maps of the Democratic Republic of the Congo", "Congo Reform Association", "King Leopold's Soliloquy", "The Story of the Congo Free State",
  "Nsala of Wala with the severed hand and foot of his five year old daughter", "Boma (Democratic Republic of the Congo)", "History of Boma", "Matadi", "History of Kinshasa", "Royal Museum for Central Africa", "Equestrian statue of Leopold II (Brussels)",
  "Statue of Leopold II (Ekeren)", "Funeral of Leopold II of Belgium", "Belgian Congo in the 1900s", "Rubber in the Democratic Republic of the Congo", "Chicotte", "Punch (magazine) cartoons about the Congo Free State", "Edward Linley Sambourne", "Congo River", "Stanley Falls", "Léopoldville in the 1890s"];
const titles = new Map();
for (const cat of CATS) {
  try {
    let cont = {}; let n = 0;
    do { const j = await get({ action: "query", list: "categorymembers", cmtitle: `Category:${cat}`, cmtype: "file", cmlimit: "200", ...cont }); for (const m of j.query?.categorymembers || []) { titles.set(m.title, [...(titles.get(m.title) || []), cat]); n++; } cont = j.continue || null; } while (cont && n < 600);
    console.log(cat, n);
  } catch (e) { console.log("FAILED", cat, e.message); }
}
const all = [...titles.keys()], out = [];
for (let i = 0; i < all.length; i += 40) {
  const j = await get({ action: "query", titles: all.slice(i, i + 40).join("|"), prop: "imageinfo", iiprop: "url|extmetadata|size|mime", iiurlwidth: "640" });
  for (const p of Object.values(j.query?.pages || {})) { const ii = p.imageinfo?.[0]; if (!ii) continue; const m = ii.extmetadata || {};
    out.push({ title: p.title, cats: titles.get(p.title), licence: strip(m.LicenseShortName?.value), author: strip(m.Artist?.value).slice(0, 120), date: strip(m.DateTimeOriginal?.value).slice(0, 60), w: ii.width, h: ii.height, mime: ii.mime, thumb: ii.thumburl, desc: strip(m.ImageDescription?.value).slice(0, 300), credit: strip(m.Credit?.value).slice(0, 200), restrictions: strip(m.Restrictions?.value) }); }
}
const dir = join(ROOT, "data/longform/hidden-past/leopold"); mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "commons-index.json"), JSON.stringify(out, null, 1));
console.log(out.length, "files indexed");
