// Builds data/geo/phase-b/hp-geo-busingen.json, the boundary and route geometry for the Hidden Past satellite Short about Büsingen am Hochrhein.
// Sources, all fetched by this script: OpenStreetMap boundaries through Nominatim, a driving route from the public OSRM demo server, coordinates from the English Wikipedia API.
import { mkdirSync, writeFileSync } from "node:fs";

const UA = { "User-Agent": "HiddenPastPreview/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; evidence-led geography)" };
const get = async (url) => { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`${url} -> ${r.status}`); return r.json(); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const search = async (q) => get(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&polygon_geojson=1&limit=10&polygon_threshold=0.0002`);
const pick = (rows, test, what) => { const hit = rows.find(test); if (!hit) throw new Error(`${what} not found among: ${rows.map((r) => `${r.osm_type}/${r.osm_id} ${r.display_name}`).join(" | ")}`); return hit; };

function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const d2 = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); const x = a[0] + t * dx - p[0], y = a[1] + t * dy - p[1]; return x * x + y * y; };
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) { const [s, e] = stack.pop(); let m = 0, k = -1; for (let i = s + 1; i < e; i++) { const d = d2(pts[i], pts[s], pts[e]); if (d > m) { m = d; k = i; } } if (m > tol * tol) { keep[k] = 1; stack.push([s, k], [k, e]); } }
  return pts.filter((_, i) => keep[i]);
}
const bbox = (pts) => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [180, 90, -180, -90]);
const feat = (coords) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[...coords, coords[0]]] } });
const outer = (g) => (g.type === "Polygon" ? g.coordinates[0] : g.coordinates.map((p) => p[0]).sort((a, b) => b.length - a.length)[0]).slice(0, -1);
const inside = (pt, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };

// Data (c) OpenStreetMap contributors, ODbL. Jungholz and Schattwald (Austria), Pfronten, Bad Hindelang and Wertach (Germany): municipal boundaries via Nominatim.
// The route is a computed OSRM route on OSM data from Jungholz to Schattwald (the Austrian municipality on the other side of the Sorgschrofen); the script records which
// German municipality polygons it passes through, so the film can say the road leaves Austria and no more than that.
const muni = async (q, re, what) => { const rows = await search(q); await sleep(1500); return pick(rows, (r) => r.osm_type === "relation" && re.test(r.display_name) && r.geojson && r.geojson.type !== "Point", what); };
const ju = await muni("Jungholz, Reutte, Tyrol, Austria", /^Jungholz,/, "Jungholz municipality");
const sw = await muni("Schattwald, Reutte, Tyrol, Austria", /^Schattwald,/, "Schattwald municipality");
const pf = await muni("Pfronten, Ostallgäu, Bavaria, Germany", /^Pfronten,/, "Pfronten municipality");
const bh = await muni("Bad Hindelang, Oberallgäu, Bavaria, Germany", /^Bad Hindelang,/, "Bad Hindelang municipality");
const we = await muni("Wertach, Oberallgäu, Bavaria, Germany", /^Wertach,/, "Wertach municipality");

const wp = await get("https://en.wikipedia.org/w/api.php?action=query&prop=coordinates&format=json&redirects=1&titles=" + encodeURIComponent("Jungholz|Sorgschrofen|Schattwald"));
const coord = Object.fromEntries(Object.values(wp.query.pages).filter((p) => p.coordinates).map((p) => [p.title, [p.coordinates[0].lon, p.coordinates[0].lat]]));
if (!coord["Schattwald"]) coord["Schattwald"] = [Number(sw.lon), Number(sw.lat)];
const J = coord["Jungholz"], S = coord["Schattwald"], SUM = coord["Sorgschrofen"];
if (!J || !S || !SUM) throw new Error(`coordinates missing: ${JSON.stringify(coord)}`);
const route = await get(`https://router.project-osrm.org/route/v1/driving/${J[0]},${J[1]};${S[0]},${S[1]}?overview=full&geometries=geojson&steps=false`);
const rc = route.routes[0].geometry.coordinates;
const rings = { Jungholz: outer(ju.geojson), Schattwald: outer(sw.geojson), Pfronten: outer(pf.geojson), "Bad Hindelang": outer(bh.geojson), Wertach: outer(we.geojson) };
const through = Object.fromEntries(Object.entries(rings).map(([k, ring]) => [k, rc.filter((p) => inside(p, ring)).length]));
// Where Jungholz and Schattwald touch: the pair of boundary vertices closest to each other (should sit at the Sorgschrofen summit).
let touch = { d: Infinity };
for (const a of rings.Jungholz) for (const b of rings.Schattwald) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < touch.d) touch = { d, a, b }; }
const out = {
  note: "Generated by scripts/phase-b/build-hp-geo-jungholz.mjs. Boundaries (c) OpenStreetMap contributors, ODbL. Route: OSRM demo server on OSM data. Coordinates: English Wikipedia (Jungholz, Sorgschrofen; Schattwald falls back to the OSM place point).",
  jungholz: feat(simplify(rings.Jungholz, 0.00008)), jungholz_bbox: bbox(rings.Jungholz),
  schattwald: feat(simplify(rings.Schattwald, 0.0001)),
  route: { coords: simplify(rc, 0.00005), km: Math.round(route.routes[0].distance / 100) / 10, points_inside: through, total_points: rc.length },
  touch: { jungholz_vertex: touch.a, schattwald_vertex: touch.b, gap_degrees: touch.d },
  coords: coord,
};
mkdirSync("data/geo/phase-b", { recursive: true });
writeFileSync("data/geo/phase-b/hp-geo-jungholz.json", JSON.stringify(out));
console.log("jungholz pts", out.jungholz.geometry.coordinates[0].length, out.jungholz_bbox, "route km", out.route.km, "inside", through, "of", rc.length, "touch", out.touch, "coords", coord);
