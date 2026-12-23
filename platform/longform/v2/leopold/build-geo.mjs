#!/usr/bin/env node
/**
 * Map data for the Leopold II episode, from Natural Earth (public domain), cut to Africa and Western Europe:
 *   public/lf2/hidden-past/geo/africa-50m.json   land base (countries, modern borders)
 *   public/lf2/hidden-past/geo/congo-realms.json one feature per key: the modern borders used to locate the 1885-1908 territories (said on screen)
 *   public/lf2/hidden-past/geo/congo-rivers.json the Congo river system and other rivers in the frame
 * The Congo Free State's borders were close to, but not identical with, today's Democratic Republic of the Congo (Lado and Katanga changes):
 * every map that uses the modern outline says so. Usage: node platform/longform/v2/leopold/build-geo.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const OUT = join(ROOT, "src/skills/remotion-render/public/lf2/hidden-past/geo"); mkdirSync(OUT, { recursive: true });
const NE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/";
const load = async (f) => (await fetch(NE + f)).json();
const countries = await load("ne_50m_admin_0_countries.geojson"), rivers = await load("ne_50m_rivers_lake_centerlines.geojson"), lakes = await load("ne_50m_lakes.geojson");
const inBox = (g, [x0, y0, x1, y1]) => { let hit = false; const walk = (c) => typeof c[0] === "number" ? (c[0] >= x0 && c[0] <= x1 && c[1] >= y0 && c[1] <= y1 && (hit = true)) : c.forEach(walk); walk(g.coordinates); return hit; };
const round = (g) => { const r = (c) => typeof c[0] === "number" ? [+c[0].toFixed(3), +c[1].toFixed(3)] : c.map(r); return { ...g, coordinates: r(g.coordinates) }; };
const BOX = [-25, -40, 60, 62];   // Africa and Europe (Brussels to the Cape)
const base = { type: "FeatureCollection", features: countries.features.filter((f) => inBox(f.geometry, BOX)).map((f) => ({ type: "Feature", properties: { name: f.properties.NAME, iso: f.properties.ISO_A3 }, geometry: round(f.geometry) })) };
writeFileSync(join(OUT, "africa-50m.json"), JSON.stringify(base));
const by = (names) => { const fs = countries.features.filter((f) => names.includes(f.properties.NAME)); return { type: "Feature", properties: { names }, geometry: { type: "MultiPolygon", coordinates: fs.flatMap((f) => f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).map((p) => round({ coordinates: p }).coordinates) } }; };
const realms = {
  cfs: by(["Dem. Rep. Congo"]),                         // the Congo Free State (modern DRC borders)
  belgium: by(["Belgium"]),
  french: by(["Congo", "Gabon", "Central African Rep."]),  // French Congo (approximate, modern borders)
  portuguese: by(["Angola"]),
  german: by(["Tanzania", "Rwanda", "Burundi"]),          // German East Africa (approximate, modern borders)
  british: by(["Uganda", "Zambia", "Malawi", "Zimbabwe", "Kenya"]),   // British-ruled lands around the basin (approximate)
};
writeFileSync(join(OUT, "congo-realms.json"), JSON.stringify(realms));
const rv = { type: "FeatureCollection", features: [...rivers.features, ...lakes.features].filter((f) => inBox(f.geometry, [5, -15, 35, 8])).map((f) => ({ type: "Feature", properties: { name: f.properties.name }, geometry: round(f.geometry) })) };
writeFileSync(join(OUT, "congo-rivers.json"), JSON.stringify(rv));
console.log("base", base.features.length, "realms", Object.keys(realms).length, "rivers", rv.features.length, "| congo river present:", rv.features.some((f) => /Congo/.test(f.properties.name || "")));
