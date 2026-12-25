// Builds hp-geo-arbez.json: geometry for the Hidden Past satellite Short about Hotel Arbez, the hotel on the France-Switzerland border at La Cure.
// Read-only fetches: OpenStreetMap boundaries through Nominatim (Les Rousses, Jura, France; Saint-Cergue, Vaud, Switzerland), the hotel's OSM point, coordinates from
// the English Wikipedia API. Data (c) OpenStreetMap contributors, ODbL. The border is the stretch of the two municipalities' outlines that they share.
// Usage: node scripts/phase-b/build-hp-geo-arbez.mjs OUT.json
import { writeFileSync } from "node:fs";

const UA = { "User-Agent": "HiddenPastPreview/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; evidence-led geography)" };
const get = async (url) => { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`${url} -> ${r.status}`); return r.json(); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const search = async (q) => { const r = await get(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&polygon_geojson=1&limit=10&polygon_threshold=0.00002`); await sleep(1500); return r; };
const pick = (rows, test, what) => { const hit = rows.find(test); if (!hit) throw new Error(`${what} not found among: ${rows.map((r) => `${r.osm_type}/${r.osm_id} ${r.display_name}`).join(" | ")}`); return hit; };
const outer = (g) => (g.type === "Polygon" ? g.coordinates[0] : g.coordinates.map((p) => p[0]).sort((a, b) => b.length - a.length)[0]);
const feat = (ring) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } });
const bbox = (pts) => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [180, 90, -180, -90]);
const muni = async (q, re, what) => pick(await search(q), (r) => r.osm_type === "relation" && re.test(r.display_name) && r.geojson && r.geojson.type !== "Point", what);

const fr = await muni("Les Rousses, Jura, France", /^Les Rousses,/, "Les Rousses commune");
const ch = await muni("Saint-Cergue, Vaud, Switzerland", /^Saint-Cergue,/, "Saint-Cergue municipality");
const frRing = outer(fr.geojson), chRing = outer(ch.geojson);
// shared edge: points of the Swiss outline within about 15 m of the French outline, in order; the longest run is the border
const near = (p, ring) => ring.some((q) => Math.abs(q[0] - p[0]) < 0.0002 && Math.abs(q[1] - p[1]) < 0.00014);
const runs = [];
let cur = [];
for (const p of chRing) { if (near(p, frRing)) cur.push(p); else { if (cur.length) runs.push(cur); cur = []; } }
if (cur.length) runs.push(cur);
runs.sort((a, b) => b.length - a.length);
const hotelRows = await search("Hôtel Arbez, La Cure");
const hotel = hotelRows.find((r) => /Arbez/i.test(r.display_name));
const wp = await get("https://en.wikipedia.org/w/api.php?action=query&prop=coordinates&format=json&redirects=1&titles=" + encodeURIComponent("Hotel Arbez|La Cure|Les Rousses|Saint-Cergue|Geneva|Lake Geneva"));
const coords = Object.fromEntries(Object.values(wp.query.pages).filter((p) => p.coordinates).map((p) => [p.title, [p.coordinates[0].lon, p.coordinates[0].lat]]));
if (hotel) coords["Hotel Arbez (OSM)"] = [Number(hotel.lon), Number(hotel.lat)];
// The wider border: shared edges (within 40 m, measured to segments) between French and Swiss municipalities around La Cure, so the line runs past the hotel both ways.
const kx = Math.cos((46.46 * Math.PI) / 180) * 111320, ky = 110540;
const dseg = (p, a, b) => { const px = (p[0] - a[0]) * kx, py = (p[1] - a[1]) * ky, bx = (b[0] - a[0]) * kx, by = (b[1] - a[1]) * ky, L = bx * bx + by * by, t = L ? Math.max(0, Math.min(1, (px * bx + py * by) / L)) : 0; return Math.hypot(px - t * bx, py - t * by); };
const dring = (p, r) => { let m = Infinity; for (let i = 0; i < r.length - 1; i++) m = Math.min(m, dseg(p, r[i], r[i + 1])); return m; };
const sharedRuns = (A, B) => { const rs = []; let c = []; for (const p of A) { if (dring(p, B) < 40) c.push(p); else { if (c.length > 1) rs.push(c); c = []; } } if (c.length > 1) rs.push(c); return rs; };
const extraFr = [], extraCh = [];
for (const [q, re] of [["Bois-d'Amont, Jura, France", /^Bois-d'Amont,/], ["Prémanon, Jura, France", /^Prémanon,/]]) { try { extraFr.push([q, outer((await muni(q, re, q)).geojson)]); } catch (e) { console.log("skip", q, String(e.message).slice(0, 120)); } }
for (const [q, re] of [["Arzier-Le Muids, Vaud, Switzerland", /^Arzier/], ["Le Chenit, Vaud, Switzerland", /^Le Chenit,/], ["Gingins, Vaud, Switzerland", /^Gingins,/], ["Givrins, Vaud, Switzerland", /^Givrins,/]]) { try { extraCh.push([q, outer((await muni(q, re, q)).geojson)]); } catch (e) { console.log("skip", q, String(e.message).slice(0, 120)); } }
const frs = [["Les Rousses", frRing], ...extraFr], chs = [["Saint-Cergue", chRing], ...extraCh];
const borderRuns = [];
for (const [fn, fr] of frs) for (const [cn, cr] of chs) for (const r of sharedRuns(cr, fr)) borderRuns.push({ fr: fn, ch: cn, pts: r });
const out = { borderRuns,
  note: "Generated by scripts/phase-b/build-hp-geo-arbez.mjs. Boundaries and hotel point (c) OpenStreetMap contributors, ODbL; coordinates from English Wikipedia.",
  lesRousses: feat(frRing), saintCergue: feat(chRing), border: runs[0] || [], border_runs: runs.map((r) => r.length),
  saintCergue_bbox: bbox(chRing), lesRousses_bbox: bbox(frRing), hotel_osm: hotel ? { name: hotel.display_name, osm: `${hotel.osm_type}/${hotel.osm_id}` } : null, coords,
};
writeFileSync(process.argv[2] || "hp-geo-arbez.json", JSON.stringify(out));
console.log("runs", borderRuns.map((r) => `${r.fr}/${r.ch}:${r.pts.length}`).join(" "));
console.log("FR pts", frRing.length, "CH pts", chRing.length, "border runs", out.border_runs.slice(0, 5), "hotel", out.hotel_osm, "coords", coords);
