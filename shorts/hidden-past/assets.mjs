// fetches the evidence (free-licensed, from Wikimedia Commons) and map outlines (Natural Earth, public domain)
import fs from "fs";
const W = { order: "Erlass von Hitler - Nürnberger Dokument PS-630 - datiert 1. September 1939.jpg", hartheim: "Alkoven Schloss Hartheim 2005-08-18 3589.jpg", hadamar: "Hadamar April 5 1945.jpg" };
const UA = { "user-agent": "generic-media-fetcher/1.0" }, credits = {};
const j = await (await fetch("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1920&titles=" + encodeURIComponent(Object.values(W).map((t) => "File:" + t).join("|")), { headers: UA })).json();
const back = Object.fromEntries((j.query.normalized || []).map((n) => [n.to, n.from]));
fs.mkdirSync("public", { recursive: true });
for (const p of Object.values(j.query.pages)) {
  const key = Object.keys(W).find((k) => "File:" + W[k] === (back[p.title] || p.title)), i = p.imageinfo[0], m = i.extmetadata;
  const r = await fetch(i.thumburl || i.url, { headers: UA });
  if (!r.ok) throw new Error(key + " " + r.status);
  fs.writeFileSync(`public/${key}.jpg`, Buffer.from(await r.arrayBuffer()));
  credits[key] = { title: W[key], license: m.LicenseShortName?.value, author: (m.Artist?.value || "").replace(/<[^>]+>/g, "").trim(), page: i.descriptionurl };
}
fs.writeFileSync("public/credits.json", JSON.stringify(credits, null, 1));
const geo = await (await fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson")).json();
const keep = new Set(["Germany", "Austria", "Poland", "Czechia", "Netherlands", "Belgium", "France", "Switzerland", "Italy", "Slovenia", "Slovakia", "Hungary", "Denmark", "Lithuania", "Belarus", "Ukraine", "Luxembourg"]);
const rings = geo.features.filter((f) => keep.has(f.properties.ADMIN)).flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).map((p) => p[0]));
fs.writeFileSync("public/map.json", JSON.stringify(rings));
console.log("assets", Object.keys(credits).join(" "), rings.length, "outlines");
