// Country outlines and name labels for Hidden Past long-form map scenes (Natural Earth 50m, public domain; built by scripts/phase-b/build-hp-long-borders.mjs).
// Modern borders, drawn for orientation: every labelled country is outlined, and a label is added only when its anchor is inside the camera window for the whole scene.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const GEO = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../../data/geo/phase-b/hp-long-borders.json"), "utf8"));
const SHOWN = { "Br. Indian Ocean Ter.": "British Indian Ocean Territory" };

export const borderFills = (set, outline = "#FFFFFF") => GEO.sets[set].features.map((f, i) => ({ id: `bd${i}`, data: f, color: outline, opacity: 0, outline, outlineWidth: 1.5, from: 0, dur: 12 }));

const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
// is [lng,lat] inside a 1920x1080 MapLibre window (512 px tiles) centred on view.center at view.zoom, inset by `pad` px
const inside = ([lng, lat], v, pad) => {
  const wpx = 512 * 2 ** v.zoom, dx = ((lng - v.center[0]) / 360) * wpx, dy = ((merc(lat) - merc(v.center[1])) / (2 * Math.PI)) * wpx;
  return Math.abs(dx) < 960 - pad && Math.abs(dy) < 540 - pad;
};

/** labels [{at,text,kind:"country"}] for the countries of `set` whose anchor is in every view; `skip` names are left out, `only` restricts, `from` is the label's start frame. */
export function borderLabels(set, views, { skip = [], only, from = 30, pad = 150 } = {}) {
  return GEO.sets[set].features.filter((f) => !skip.includes(f.properties.name) && (!only || only.includes(f.properties.name)) && views.every((v) => inside(f.properties.labelAt, v, pad)))
    .map((f) => ({ at: f.properties.labelAt, text: SHOWN[f.properties.name] || f.properties.name, kind: "country", from, dx: 0, dy: 0 }));
}
