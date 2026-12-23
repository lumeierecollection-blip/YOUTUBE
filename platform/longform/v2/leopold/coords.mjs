#!/usr/bin/env node
/** Coordinates for every place the Leopold II episode puts on a map, read from the Wikipedia API (prop=coordinates), never typed from memory.
 *  Writes data/longform/hidden-past/leopold/coords.json { "<article title>": [lon, lat] }. Usage: node platform/longform/v2/leopold/coords.mjs */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
export const PLACES = ["Brussels", "Antwerp", "Berlin", "Liverpool", "Tervuren", "Boma, Kongo Central", "Matadi", "Banana, Democratic Republic of the Congo", "Kinshasa", "Kisangani", "Baringa, Democratic Republic of the Congo",
  "Basankusu", "Lukolela", "Bongandanga", "Bolobo", "Mbandaka", "Zanzibar City", "Nyangwe", "Boyoma Falls", "Pool Malebo", "Vivi, Democratic Republic of the Congo", "Isangila", "Lake Tanganyika", "Lisala", "Lusambo", "Stanley Falls"];
const out = {};
for (let i = 0; i < PLACES.length; i += 20) {
  const u = new URL("https://en.wikipedia.org/w/api.php");
  for (const [k, v] of Object.entries({ action: "query", prop: "coordinates", titles: PLACES.slice(i, i + 20).join("|"), redirects: "1", format: "json", colimit: "max" })) u.searchParams.set(k, v);
  const j = await (await fetch(u, { headers: { "User-Agent": "HiddenPastResearch/1.0 (coordinates for documentary maps)" } })).json();
  const back = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map((r) => [r.to, r.from]));
  for (const p of Object.values(j.query.pages)) { const c = p.coordinates?.[0]; const name = back[p.title] ? (back[back[p.title]] || back[p.title]) : p.title; if (c) out[name] = [c.lon, c.lat]; else console.log("no coordinates:", p.title); }
  await new Promise((r) => setTimeout(r, 1500));
}
mkdirSync(join(ROOT, "data/longform/hidden-past/leopold"), { recursive: true });
writeFileSync(join(ROOT, "data/longform/hidden-past/leopold/coords.json"), JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, "of", PLACES.length, "places");
