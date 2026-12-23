/**
 * Hidden Past satellite-map Shorts (Phase B): the Northwest Angle and Point Roberts.
 * Facts: ONLY the English Wikipedia article named in each story's SOURCES, re-fetched on every run; each claim carries the exact text the run must find in it before anything renders.
 * Geometry: data/geo/phase-b/hp-geo.json (OpenStreetMap boundaries, an OSRM driving route, Wikipedia coordinates), built by scripts/phase-b/build-hp-geo.mjs.
 * Limits stated on screen or in the package: one secondary source per story; the Mitchell Map oval is a labelled schematic, not the map itself; the route is a computed OSM route (about 26 miles), the
 * article says 25 miles. Not reviewed by the script engine's critic.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const GEO = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-geo.json"), "utf8"));
// European exclave stories (Llívia): geometry from scripts/phase-b/build-hp-geo-eu.mjs, locator outlines and flags from scripts/phase-b/build-hp-locator-eu.mjs.
const GEO_EU = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-geo-eu.json"), "utf8"));
const LOC_EU = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-locator-eu.json"), "utf8"));
// Büsingen: geometry from scripts/phase-b/build-hp-geo-busingen.mjs.
const GEO_BU = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-geo-busingen.json"), "utf8"));
const GEO_JU = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-geo-jungholz.json"), "utf8"));
const GEO_BA = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-geo-baarle.json"), "utf8"));
const GEO_DI = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-geo-diomede.json"), "utf8"));
const GEO_CA = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-geo-campione.json"), "utf8"));
// Kleinwalsertal: geometry from scripts/phase-b/build-hp-geo-kleinwalsertal.mjs.
const GEO_KW = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-geo-kleinwalsertal.json"), "utf8"));

// Overlay colours come from config/hp-geo-palette.json (the same family the long-form GeoMap uses: zone red, white guide lines).
const LOC = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-locator.json"), "utf8"));
export const PALETTE = JSON.parse(readFileSync(join(here, "../../../config/hp-geo-palette.json"), "utf8"));
const C = PALETTE.overlay;
const V = (text, claim_ids = []) => ({ text, claim_ids });
const NR = { allow_no_claim: true, editorial: "question to the viewer, not a factual claim" };
const claim = (src, claim_id, text, musts) => ({ claim_id, claim: text, source_id: src.id, source_url: src.url, published: "2026-12-04", excerpt: musts.join(" / "), confidence: "high", context: "", contradictory_evidence: [], editorial_status: "established_fact", musts: musts.map((t) => ({ from: "wi", text: t })) });
const ellipse = (c, rx, ry, n = 72) => Array.from({ length: n + 1 }, (_, i) => [c[0] + rx * Math.cos((i / n) * 2 * Math.PI), c[1] + ry * Math.sin((i / n) * 2 * Math.PI)]);

// ---------------------------------------------------------------- Northwest Angle
const NWA_SRC = { id: "wiki-northwest-angle", url: "https://en.wikipedia.org/wiki/Northwest_Angle", api: "Northwest Angle" };
const NW = [GEO.angle_bbox[0], GEO.angle_bbox[3]];
const ITASCA = GEO.coords["Lake Itasca"];
const LAKE_MID = [(GEO.lake_bbox[0] + GEO.lake_bbox[2]) / 2, (GEO.lake_bbox[1] + GEO.lake_bbox[3]) / 2];
const PARALLEL = [[-97.4, 49.0], [-93.4, 49.0]];
const BOUNDARY = [NW, [NW[0], 49.0], [-97.4, 49.0]];

const nw = (id, text, ...m) => claim(NWA_SRC, id, text, m);
const NWA_CLAIMS = [
  nw("N1", "The Northwest Angle is the only place in the contiguous United States north of the 49th parallel, excluding surveying errors.", "the only place in the contiguous United States north of the 49th parallel"),
  nw("N2", "The Mitchell Map used in the negotiations did not indicate the source of the Mississippi River.", "which did not indicate the source of the Mississippi River"),
  nw("N3", "The Mitchell Map showed the Lake of the Woods roughly oval, not in its true shape.", "which was instead shown as roughly oval"),
  nw("N4", "The 1783 Treaty of Paris ran the boundary through the Lake of the Woods to the northwesternmost point thereof.", "through the Lake of the Woods to the northwesternmost point thereof"),
  nw("N5", "Lake Itasca, the real source of the Mississippi, lies almost due south of the Lake of the Woods.", "lies almost due south of Lake of the Woods"),
  nw("N6", "The Anglo-American Convention of 1818 corrected the error by having the boundary continue due north or south from the lake's northwest point to the 49th parallel, then due west.", "continue due north or south"),
  nw("N8", "The Webster-Ashburton Treaty of 1842 reaffirmed this border.", "The Webster–Ashburton Treaty of 1842 reaffirmed this border"),
  nw("N9", "That north-south line cut off a section of U.S. territory to its east, now the Northwest Angle.", "cut off a section of U.S. territory to its east"),
  nw("N10", "The Northwest Angle had a total population of 149 at the 2020 United States Census.", "total population of 149 at the 2020 United States Census"),
  nw("N11", "Seventy percent of the land of the Angle is held in trust by the Red Lake Indian Reservation.", "Seventy percent of the land of the Angle is held in trust by the Red Lake Indian Reservation"),
];
const NWA_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This part of Minnesota sits north of the border, and a mapmaker's error put it there.", ["N1", "N2", "N3"]), V("This part of Minnesota sits north of the border.", ["N1"])] },
  { id: "treaty", scene: 1, variants: [V("The 1783 treaty ran the line to the northwesternmost point of the Lake of the Woods.", ["N4"]), V("In 1783 the line was set to the lake's northwest point.", ["N4"])] },
  { id: "oval", scene: 2, optional: true, variants: [V("Negotiators relied on a map that drew the lake roughly oval, and did not show where the Mississippi begins.", ["N2", "N3"]), V("Their map drew the lake roughly oval.", ["N3"])] },
  { id: "itasca", scene: 3, optional: true, variants: [V("The real source, Lake Itasca, lies almost due south of the lake.", ["N5"]), V("Lake Itasca lies almost due south.", ["N5"])] },
  { id: "fix", scene: 4, variants: [V("In 1818 the line was corrected to run due north or south from the lake to the 49th parallel.", ["N6"]), V("In 1818 the line was corrected to the 49th parallel.", ["N6"])] },
  { id: "cut", scene: 5, variants: [V("An 1842 treaty confirmed it, and that line cut off a piece of the United States.", ["N8", "N9"]), V("The 1842 treaty confirmed it.", ["N8"])] },
  { id: "pop", scene: 6, variants: [V("Today 149 people live there, and seventy percent of the land is held in trust by the Red Lake Indian Reservation.", ["N10", "N11"]), V("Today 149 people live there.", ["N10"])] },
  { id: "still", scene: 7, optional: true, variants: [V("The line is still on the map today.", ["N1"])] },
  { id: "cta", scene: 7, ...NR, variants: [V("Would you have moved the line?"), V("Would you have moved it?")] },
];
const NWA_SCENES = [
  { kind: "hook", objective: "Open on satellite imagery of the Angle, filled red, with the 49th parallel drawn across it", background: "satellite imagery", cam: { at: [-94.95, 49.2], z: 9.6 }, tag: "Minnesota, north of the 49th parallel",
    overlays: [{ k: "fill", geo: "angle", color: C.zone, outline: C.guide, opacity: 0.5, keep: true, t: 0.3 }, { k: "line", coords: PARALLEL, color: C.guide, width: 4, dash: [3, 2], d: 1.6, t: 0.3, casing: false },
      { k: "label", at: [-94.95, 49.2], text: "Northwest Angle", kind: "zone", t: 0.8, keep: false }, { k: "label", at: [-94.2, 49.0], text: "49th parallel", kind: "place", dy: 34, t: 1.2 },
      { k: "label", at: [-94.7, 49.42], text: "Canada", kind: "country", t: 0.6, keep: false }, { k: "label", at: [-95.1, 48.93], text: "Minnesota, United States", kind: "country", t: 0.9, keep: false }] },
  { kind: "treaty", objective: "Pan to the whole Lake of the Woods, outlined, with the 1783 treaty tag", background: "satellite imagery", cam: { at: [-94.6, 49.3], z: 8.4 }, tag: "Treaty of Paris, 1783",
    overlays: [{ k: "fill", geo: "lake", color: C.water, outline: C.guide, opacity: 0.18, t: 0.3 }, { k: "label", at: [-94.55, 49.3], text: "Lake of the Woods", kind: "water", t: 0.5 }, { k: "label", at: [-93.6, 50.1], text: "Canada", kind: "country", t: 0.5 }, { k: "label", at: [-95.0, 48.3], text: "Minnesota, United States", kind: "country", t: 0.5 }] },
  { kind: "oval", objective: "Schematic oval over the real lake outline, labelled as a schematic of the Mitchell Map's description", background: "satellite imagery", cam: { at: [-94.6, 49.3], z: 8.2 }, tag: "Mitchell Map: lake drawn roughly oval",
    overlays: [{ k: "fill", geo: "lake", color: C.water, outline: C.guide, opacity: 0.12, t: 0.1 }, { k: "line", coords: ellipse(LAKE_MID, 0.62, 0.34), color: C.route, width: 6, dash: [2, 1.6], d: 1.4, t: 0.4, casing: false }, { k: "label", at: [LAKE_MID[0], LAKE_MID[1] + 0.4], text: "Schematic oval, not the map itself", kind: "place", t: 1.0 }, { k: "label", at: [-93.6, 50.1], text: "Canada", kind: "country", t: 0.5 }, { k: "label", at: [-95.0, 48.4], text: "Minnesota, United States", kind: "country", t: 0.5 }] },
  { kind: "itasca", objective: "The camera pulls south to Lake Itasca with a line back to the Angle", background: "satellite imagery", cam: { at: [-95.1, 48.35], z: 7.2 }, tag: "Lake Itasca: the Mississippi's source",
    overlays: [{ k: "point", at: ITASCA, color: C.route, pulse: true, t: 0.5 }, { k: "label", at: ITASCA, text: "Lake Itasca", kind: "place", dy: 44, t: 0.6 }, { k: "line", coords: [ITASCA, NW], color: C.route, width: 6, dash: [2, 1.6], d: 1.6, t: 0.8, casing: false }, { k: "label", at: [-94.4, 49.0], text: "Lake of the Woods", kind: "water", t: 1.0 }, { k: "label", at: [-93.0, 50.3], text: "Canada", kind: "country", t: 0.5 }, { k: "label", at: [-93.6, 47.4], text: "Minnesota, United States", kind: "country", t: 0.5 }] },
  { kind: "fix", objective: "The 1818 line drawn due south then due west along the parallel", background: "satellite imagery", cam: { at: [-95.4, 49.1], z: 8.6 }, tag: "1818: due north or south, then due west",
    overlays: [{ k: "line", coords: BOUNDARY, color: C.zone, width: 8, d: 2.0, t: 0.3, keep: true }, { k: "line", coords: PARALLEL, color: C.guide, width: 4, dash: [3, 2], d: 1.2, t: 0.2, casing: false }, { k: "label", at: [-95.5, 49.0], text: "49th parallel", kind: "place", dy: 34, t: 1.0 },
      { k: "label", at: [-94.8, 49.4], text: "Canada", kind: "country", t: 0.6 }, { k: "label", at: [-95.4, 48.8], text: "Minnesota, United States", kind: "country", t: 0.8 }] },
  { kind: "cut", objective: "The piece cut off east of the line fills red", background: "satellite imagery", cam: { at: [-95.0, 49.2], z: 9.4 }, tag: "1842: the line is confirmed",
    overlays: [{ k: "label", at: [-94.93, 49.2], text: "Cut off", kind: "zone", t: 0.6 }, { k: "label", at: [-94.5, 49.55], text: "Canada", kind: "country", t: 0.5 }, { k: "label", at: [-95.3, 48.8], text: "Minnesota, United States", kind: "country", t: 0.5 }] },
  { kind: "pop", objective: "Population and trust-land share over the Angle", background: "satellite imagery", cam: { at: [-94.95, 49.2], z: 9.9 }, tag: "Northwest Angle today",
    stat: { color: C.zone, t: 0.5, rows: [{ value: "149", label: "people, 2020 census" }, { value: "70%", label: "of the land held in trust by the Red Lake Indian Reservation", bar: 0.7 }], source: "Source: Wikipedia, Northwest Angle" } },
  { kind: "close", objective: "Pull back to the whole lake with the final line, then the question", background: "satellite imagery", cam: { at: [-94.9, 49.1], z: 8.3 }, tag: "Would you have moved the line?", overlays: [{ k: "label", at: [-94.3, 49.9], text: "Canada", kind: "country", t: 0.5 }, { k: "label", at: [-95.4, 48.4], text: "Minnesota, United States", kind: "country", t: 0.5 }] },
];
const NWA_META = {
  title: "A Map Mistake Put Part of Minnesota Above the Border #Shorts",
  description: "The Northwest Angle is the only place in the contiguous United States north of the 49th parallel, excluding surveying errors. A mistaken 18th-century map is the reason: the Mitchell Map drew the Lake of the Woods roughly oval and did not show the source of the Mississippi.\n\nSource: https://en.wikipedia.org/wiki/Northwest_Angle (secondary summary).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Boundaries: © OpenStreetMap contributors (ODbL). The oval shown is a schematic of the map's description, not the Mitchell Map.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Northwest Angle", "Minnesota", "Lake of the Woods", "border", "49th parallel", "Treaty of Paris", "Webster-Ashburton", "Hidden Past"],
};

// ---------------------------------------------------------------- Point Roberts
const PR_SRC = { id: "wiki-point-roberts", url: "https://en.wikipedia.org/wiki/Point_Roberts,_Washington", api: "Point Roberts, Washington" };
const PRC = GEO.coords["Point Roberts, Washington"], BLAINE = GEO.coords["Blaine, Washington"];
const PR_PARALLEL = [[-123.5, 49.0], [-122.4, 49.0]];
const pr = (id, text, ...m) => claim(PR_SRC, id, text, m);
const PR_CLAIMS = [
  pr("P1", "Point Roberts is reached from the rest of the United States by traveling 25 mi (40 km) through Canada.", "reached from the rest of the United States by traveling 25 mi (40 km) through Canada"),
  pr("P3", "The small area that incorporates Point Roberts is south of the 49th parallel.", "the small area that incorporates Point Roberts is south of the 49th parallel"),
  pr("P4", "The 1846 Oregon Treaty set the boundary on the 49th parallel.", "the Oregon Treaty"),
  pr("P5", "Acceptance of the 49th parallel as the boundary was concluded without precise knowledge of its effects.", "concluded without precise knowledge of its effects"),
  pr("P6", "The British Foreign Office instructed its commissioner to request Point Roberts be left to Britain, because of the great inconvenience it would be to the United States.", "request Point Roberts be left to Britain, because of the great inconvenience it would be to the United States"),
  pr("P7", "Its status has remained unchanged.", "its status has remained unchanged"),
  pr("P8", "The sole school provides teaching for kindergarten and first through third grades.", "provides teaching for kindergarten as well as first through third grades"),
  pr("P9", "From 4th grade onward, American children must take a 40-minute ride through British Columbia.", "From 4th grade onward, American children must take a 40-minute ride through British Columbia"),
  pr("P10", "The Canadian border was closed to non-essential travel in March 2020.", "The Canadian border was closed to non-essential travel in March 2020"),
  pr("P11", "An emergency grant of US$100,000 from the state government was approved in late June to prevent the grocery store's closure.", "An emergency grant of US$100,000 from the state government was approved in late June to prevent its closure."),
  pr("P12", "Point Roberts has a single grocery store, which threatened to close in July 2021 due to the prolonged travel restrictions.", "Point Roberts has a single grocery store", "threatened to close in July 2021 due to the prolonged travel restrictions"),
];
const PR_SLOTS = [
  { id: "hook", scene: 0, variants: [V("To drive from here to the rest of Washington, you go twenty-five miles through Canada.", ["P1"]), V("To reach the rest of the country, you drive through Canada.", ["P1"])] },
  { id: "treaty", scene: 1, variants: [V("In 1846 the Oregon Treaty put the border on the 49th parallel, and the tip of this peninsula lies south of it.", ["P3", "P4"]), V("In 1846 the Oregon Treaty set the border on the 49th parallel.", ["P4"])] },
  { id: "asked", scene: 2, variants: [V("Britain saw the problem and asked for Point Roberts to be left to Britain, because of the inconvenience to the United States.", ["P6"]), V("Britain asked for Point Roberts to be left to Britain.", ["P6"])] },
  { id: "unchanged", scene: 3, optional: true, variants: [V("The line had been agreed without precise knowledge of its effects, and its status has stayed unchanged.", ["P5", "P7"]), V("Its status has stayed unchanged.", ["P7"])] },
  { id: "school", scene: 4, variants: [V("Its only school teaches kindergarten through third grade.", ["P8"]), V("Its school ends at third grade.", ["P8"])] },
  { id: "ride", scene: 4, variants: [V("From fourth grade, children take a forty minute ride through British Columbia.", ["P9"]), V("After that, children ride forty minutes through British Columbia.", ["P9"])] },
  { id: "store", scene: 5, optional: true, variants: [V("In 2021 its only grocery store threatened to close, and the state approved a hundred thousand dollar grant to keep it open.", ["P11", "P12"]), V("The state paid a hundred thousand dollars to keep its only grocery store open.", ["P11", "P12"])] },
  { id: "close", scene: 6, variants: [V("One line from 1846 still shapes this town.", ["P4", "P7"])] },
  { id: "cta", scene: 6, ...NR, variants: [V("Would you have moved it?"), V("Would you move it?")] },
];
const PR_SCENES = [
  { kind: "hook", objective: "Open on the peninsula and the road through Canada drawn to Blaine", background: "satellite imagery", cam: { at: [-122.9, 49.04], z: 9.6 }, tag: "25 miles through Canada",
    overlays: [{ k: "fill", geo: "pointRoberts", color: C.zone, outline: C.guide, opacity: 0.55, keep: true, t: 0.2 }, { k: "line", geo: "routeCoords", color: C.route, width: 7, d: 2.6, t: 0.5, arrow: true },
      { k: "label", at: PRC, text: "Point Roberts", kind: "zone", dy: -48, t: 0.4, keep: false }, { k: "label", at: BLAINE, text: "Blaine, WA", kind: "place", dy: 40, t: 1.2 }, { k: "label", at: [-122.9, 49.18], text: "Canada", kind: "country", t: 1.0 },
      { k: "line", coords: PR_PARALLEL, color: C.guide, width: 4, dash: [3, 2], d: 1.4, t: 0.2, casing: false }, { k: "label", at: [-122.62, 49.0], text: "U.S.-Canada border", kind: "place", dy: -30, t: 1.4 }, { k: "label", at: [-122.75, 48.75], text: "Washington, United States", kind: "country", t: 1.6 }] },
  { kind: "treaty", objective: "The 49th parallel drawn across the map; the tip lies south of it", background: "satellite imagery", cam: { at: [-123.0, 49.0], z: 10.9 }, tag: "Oregon Treaty, 1846",
    overlays: [{ k: "line", coords: PR_PARALLEL, color: C.guide, width: 5, dash: [3, 2], d: 1.8, t: 0.3, casing: false }, { k: "label", at: [-122.88, 49.0], text: "49th parallel", kind: "place", dy: -34, t: 1.0 }, { k: "label", at: [-122.95, 49.07], text: "Canada", kind: "country", t: 0.5 }, { k: "label", at: [-123.04, 48.95], text: "Washington, United States", kind: "country", t: 0.5 }] },
  { kind: "asked", objective: "Marker pulses on the peninsula with the British request tag", background: "satellite imagery", cam: { at: [-123.05, 48.99], z: 11.6 }, tag: "Britain asked for it, per Wikipedia",
    overlays: [{ k: "point", at: PRC, color: C.zone, pulse: true, t: 0.4 }, { k: "label", at: [-122.98, 49.06], text: "Canada", kind: "country", t: 0.5 }, { k: "label", at: [-123.05, 48.955], text: "Washington, United States", kind: "country", t: 0.5 }] },
  { kind: "unchanged", objective: "The line holds: status unchanged", background: "satellite imagery", cam: { at: [-123.0, 49.0], z: 10.6 }, tag: "Status unchanged", overlays: [{ k: "label", at: [-122.95, 49.07], text: "Canada", kind: "country", t: 0.5 }, { k: "label", at: [-123.04, 48.95], text: "Washington, United States", kind: "country", t: 0.5 }] },
  { kind: "school", objective: "School ride: the road through British Columbia to Blaine again", background: "satellite imagery", cam: { at: [-122.9, 49.04], z: 9.6 }, tag: "Grade 4 onward: a 40-minute ride",
    overlays: [{ k: "line", geo: "routeCoords", color: C.route, width: 7, d: 2.4, t: 0.8, arrow: true }, { k: "label", at: [-122.9, 49.18], text: "British Columbia", kind: "country", t: 1.0 }] },
  { kind: "store", objective: "Grant figure over the peninsula", background: "satellite imagery", cam: { at: [-123.05, 48.99], z: 11.0 }, tag: "Border closed, March 2020",
    stat: { color: C.zone, t: 0.5, rows: [{ value: "$100,000", label: "state grant to keep its only grocery store open" }], source: "Source: Wikipedia, Point Roberts, Washington" } },
  { kind: "close", objective: "Pull back to the whole peninsula and the line, then the question", background: "satellite imagery", cam: { at: [-122.95, 49.02], z: 9.2 }, tag: "Would you have moved it?",
    overlays: [{ k: "line", coords: PR_PARALLEL, color: C.guide, width: 5, dash: [3, 2], d: 1.0, t: 0.1, keep: true, casing: false }, { k: "label", at: [-122.8, 49.15], text: "Canada", kind: "country", t: 0.5 }, { k: "label", at: [-123.0, 48.9], text: "Washington, United States", kind: "country", t: 0.5 }] },
];
const PR_META = {
  title: "The US Town You Can Only Reach Through Canada #Shorts",
  description: "Point Roberts, Washington is reached from the rest of the United States by traveling 25 miles through Canada, because the 1846 Oregon Treaty used the 49th parallel and the tip of this peninsula lies south of it.\n\nSource: https://en.wikipedia.org/wiki/Point_Roberts,_Washington (secondary summary).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Boundary and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route of about 26 miles, the article says 25.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Point Roberts", "exclave", "Oregon Treaty", "49th parallel", "Washington", "British Columbia", "border", "Hidden Past"],
};

// ---------------------------------------------------------------- Llívia
// Script order follows the Point Roberts retention read (reports: Short 5ygk42Oso1U lost 59% between 3.0 s and 9.3 s, where line 2 was treaty and date exposition after the hook's payoff):
// line 1 opens the loop, line 2 shows the proof on the map (the corridor), line 3 is the payoff (a "town", not a "village"), then one escalating fact per line, one question to close.
const LL_SRC = { id: "wiki-llivia", url: "https://en.wikipedia.org/wiki/Ll%C3%ADvia", api: "Llívia" };
const LL = GEO_EU.coords["Llívia"], PUIG = GEO_EU.coords["Puigcerdà"];
const LL_ROUTE = GEO_EU.corridor.route, LL_MID = LL_ROUTE[Math.floor(LL_ROUTE.length / 2)];
const LL_CENTRE = [(LL[0] + PUIG[0]) / 2, (LL[1] + PUIG[1]) / 2];
const featMid = (f) => { const r = f.geometry.coordinates[0], b = r.reduce((a, [x, y]) => [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)], [180, 90, -180, -90]); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };
const UR = featMid(GEO_EU.ur), BM = featMid(GEO_EU.bourgMadame);
const ll = (id, text, ...m) => claim(LL_SRC, id, text, m);
const LL_CLAIMS = [
  ll("L1", "Llívia is a Spanish exclave surrounded by the French département of Pyrénées-Orientales.", "It is a Spanish exclave surrounded by the French département of Pyrénées-Orientales"),
  ll("L2", "Because of a technicality in the Treaty of the Pyrenees, signed in 1659, Llívia remains under Spanish control.", "Because of a technicality in the Treaty of the Pyrenees, signed in 1659", "remains under Spanish control"),
  ll("L3", "Llívia is separated from the rest of Spain by a corridor approximately 1.6 km (1.0 mile) wide, which includes the French communes of Ur and Bourg-Madame.", "separated from the rest of Spain by a corridor approximately 1.6 km (1.0 mile) wide, which includes the French communes of Ur and Bourg-Madame"),
  ll("L4", "The Treaty of the Pyrenees stipulated that only villages were to be ceded to France, and Llívia was considered a town.", "the Treaty of the Pyrenees in 1659 ceded", "the treaty stipulated that only villages were to be ceded to France, and Llívia was considered a town"),
  ll("L5", "The maps were not accurate and it was originally not obvious that Llívia would be an enclave.", "it was originally not obvious that Llívia would be an enclave"),
  ll("L6", "Under the Nationalist government of Francisco Franco, residents required special passes to cross France to the rest of Spain.", "Under the Nationalist government of Francisco Franco, residents required special passes to cross France to the rest of Spain"),
  ll("L7", "The road was the location of the war of the stop signs: stop signs placed by the French authorities were removed overnight by protesters on many instances in the 1980s.", "the war of the stop signs", "stop signs were placed by the French authorities and removed overnight by protesters on many instances in the 1980s"),
  ll("L8", "Since 1995 there have been no formal borders on the road.", "since 1995, there have been no formal borders"),
  ll("L9", "Llívia has a population of 1,562 (register office, 2025).", "It has a population of 1,562 (register office, 2025)"),
];
const LL_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This Spanish town is surrounded by France, and a technicality in a treaty is why.", ["L1", "L2"]), V("This Spanish town is surrounded by France.", ["L1"])] },
  { id: "corridor", scene: 1, variants: [V("To reach the rest of Spain, you drive through a French corridor about a mile wide.", ["L3"]), V("A French corridor about a mile wide cuts it off from Spain.", ["L3"])] },
  { id: "payoff", scene: 2, variants: [V("In 1659 the Treaty of the Pyrenees gave France only villages, and Llívia was a town.", ["L4"]), V("The 1659 treaty gave France only villages, and Llívia was a town.", ["L4"])] },
  { id: "maps", scene: 3, optional: true, variants: [V("At first, it was not obvious that Llívia would be an enclave.", ["L5"])] },
  { id: "franco", scene: 4, variants: [V("Under Franco, residents needed special passes to cross France.", ["L6"]), V("Under Franco, residents needed passes to cross France.", ["L6"])] },
  { id: "signs", scene: 5, variants: [V("In the 1980s, protesters kept removing French stop signs from the road overnight.", ["L7"]), V("In the 1980s, protesters removed French stop signs overnight.", ["L7"])] },
  { id: "open", scene: 6, variants: [V("Since 1995, that road has had no formal borders.", ["L8"]), V("Since 1995, there have been no formal borders.", ["L8"])] },
  { id: "pop", scene: 7, optional: true, variants: [V("Today 1,562 people live there.", ["L9"])] },
  { id: "cta", scene: 8, ...NR, variants: [V("Would you have called it a village?"), V("Village or town?")] },
];
const LL_FR = (lon, lat, t, text = "France") => ({ k: "label", at: [lon, lat], text, kind: "country", t });
const LL_SCENES = [
  { kind: "hook", objective: "Open on Llívia filled red inside the French communes around it", background: "satellite imagery", cam: { at: [1.965, 42.452], z: 11.9 }, tag: "A Spanish town inside France",
    overlays: [{ k: "fill", geo: "llivia", color: C.zone, outline: C.guide, opacity: 0.5, keep: true, t: 0.3 }, { k: "label", at: LL, text: "Llívia", kind: "zone", dy: -4, t: 0.5, keep: false }, LL_FR(1.99, 42.525, 0.9), LL_FR(2.055, 42.462, 1.1), { k: "label", at: [1.9, 42.4], text: "Spain", kind: "country", t: 1.3 }] },
  { kind: "corridor", objective: "The road from Llívia to Puigcerdà drawn through the French communes of Ur and Bourg-Madame", background: "satellite imagery", cam: { at: LL_CENTRE, z: 12.5 }, tag: "A French corridor, about 1.6 km wide",
    overlays: [{ k: "fill", geo: "llivia", color: C.zone, outline: C.guide, opacity: 0.35, keep: true, t: 0.1 }, { k: "fill", geo: "ur", color: C.water, outline: C.guide, opacity: 0.18, keep: true, t: 0.2 }, { k: "fill", geo: "bourgMadame", color: C.water, outline: C.guide, opacity: 0.18, keep: true, t: 0.2 },
      { k: "line", geo: "corridorRoute", color: C.route, width: 7, d: 2.4, t: 0.5, arrow: true }, { k: "label", at: LL, text: "Llívia", kind: "zone", dy: -44, t: 0.5 }, { k: "label", at: PUIG, text: "Puigcerdà", kind: "place", dy: 40, t: 1.4 },
      { k: "label", at: UR, text: "Ur (France)", kind: "place", dy: 36, t: 1.0 }, { k: "label", at: BM, text: "Bourg-Madame (France)", kind: "place", dy: 36, t: 1.2 }] },
  { kind: "payoff", objective: "Camera closes on Llívia and the word 'town, not a village'", background: "satellite imagery", cam: { at: [1.98, 42.468], z: 12.7 }, tag: "Treaty of the Pyrenees, 1659",
    overlays: [{ k: "fill", geo: "llivia", color: C.zone, outline: C.guide, opacity: 0.45, keep: true, t: 0.1 }, { k: "label", at: LL, text: "A town, not a village", kind: "zone", dy: -6, t: 0.5 }, LL_FR(2.03, 42.5, 0.9), LL_FR(1.93, 42.488, 1.0)] },
  { kind: "maps", objective: "Pull out to the whole enclave, with the maps tag", background: "satellite imagery", cam: { at: [1.965, 42.452], z: 11.8 }, tag: "The maps were not accurate",
    overlays: [{ k: "point", at: LL, color: C.zone, pulse: true, t: 0.4 }, LL_FR(1.99, 42.525, 0.6), LL_FR(2.055, 42.462, 0.8)] },
  { kind: "franco", objective: "The road drawn again with the pass requirement", background: "satellite imagery", cam: { at: LL_CENTRE, z: 12.3 }, tag: "Franco era: special passes",
    overlays: [{ k: "line", geo: "corridorRoute", color: C.route, width: 7, d: 1.8, t: 0.3, arrow: true }, { k: "label", at: LL_MID, text: "Special pass needed", kind: "place", dy: -40, t: 0.9 }, { k: "label", at: LL, text: "Llívia", kind: "zone", dy: -44, t: 0.4 }, { k: "label", at: PUIG, text: "Puigcerdà", kind: "place", dy: 40, t: 0.6 }] },
  { kind: "signs", objective: "The same road, highlighted, with the stop-signs tag", background: "satellite imagery", cam: { at: LL_CENTRE, z: 12.7 }, tag: "1980s: the war of the stop signs",
    overlays: [{ k: "line", geo: "corridorRoute", color: C.zone, width: 9, d: 1.4, t: 0.3 }, { k: "label", at: LL_MID, text: "Stop signs removed overnight", kind: "place", dy: -40, t: 0.9 }] },
  { kind: "open", objective: "The road in the route colour again with no formal borders", background: "satellite imagery", cam: { at: LL_CENTRE, z: 12.3 }, tag: "Since 1995: no formal borders",
    overlays: [{ k: "line", geo: "corridorRoute", color: C.route, width: 7, d: 1.6, t: 0.3, arrow: true }, { k: "label", at: LL_MID, text: "No formal borders", kind: "place", dy: -40, t: 0.9 }] },
  { kind: "pop", objective: "Population figure over the enclave", background: "satellite imagery", cam: { at: [1.98, 42.468], z: 12.4 }, tag: "Llívia today",
    stat: { color: C.zone, t: 0.5, rows: [{ value: "1,562", label: "people, register office 2025" }], source: "Source: Wikipedia, Llívia" } },
  { kind: "close", objective: "Pull back to the whole enclave, then the question", background: "satellite imagery", cam: { at: [1.965, 42.452], z: 11.6 }, tag: "Would you have called it a village?",
    overlays: [{ k: "fill", geo: "llivia", color: C.zone, outline: C.guide, opacity: 0.4, keep: true, t: 0.1 }, LL_FR(1.99, 42.54, 0.5), LL_FR(2.07, 42.46, 0.7), { k: "label", at: [1.9, 42.39], text: "Spain", kind: "country", t: 0.9 }] },
];
const LL_META = {
  title: "Why Is This Spanish Town Surrounded by France? #Shorts",
  description: "Llívia is a Spanish exclave surrounded by the French département of Pyrénées-Orientales. Because of a technicality in the Treaty of the Pyrenees, signed in 1659, which transferred only villages to France, Llívia was considered a town and stayed Spanish. It is separated from the rest of Spain by a corridor about 1.6 km (1 mile) wide.\n\nSource: https://en.wikipedia.org/wiki/Ll%C3%ADvia (secondary summary).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Boundaries and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route from Llívia to Puigcerdà, about 4 miles. Locator outlines: Natural Earth (public domain); flags: Wikimedia Commons.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Llívia", "exclave", "Spain", "France", "Cerdanya", "Treaty of the Pyrenees", "border", "Hidden Past"],
};

// ---------------------------------------------------------------- Büsingen am Hochrhein
// Script order follows the Point Roberts retention read, as for Llívia: line 1 is the hook's payoff-as-question (the 1918 vote), line 2 shows the proof on the map, line 3 is the answer, then one escalating fact per line.
const BU_SRC = { id: "wiki-busingen", url: "https://en.wikipedia.org/wiki/B%C3%BCsingen_am_Hochrhein", api: "Büsingen am Hochrhein" };
const BU = GEO_BU.coords["Büsingen am Hochrhein"], GAIL = GEO_BU.coords["Gailingen am Hochrhein"], SCH = GEO_BU.coords["Schaffhausen"];
const BU_RING = GEO_BU.busingen.geometry.coordinates[0];
const BU_STRIP = GEO_BU.strip.route, BU_MID = BU_STRIP[Math.floor(BU_STRIP.length / 2)];
const BU_CENTRE = [(BU[0] + GAIL[0]) / 2, (BU[1] + GAIL[1]) / 2];
const DOR = featMid(GEO_BU.dorflingen);
const bu = (id, text, ...m) => claim(BU_SRC, id, text, m);
const BU_CLAIMS = [
  bu("B1", "Büsingen is an exclave of Germany, entirely surrounded by the Swiss cantons of Schaffhausen, Zürich, and Thurgau.", "It is an exclave of Germany and Baden-Württemberg, and an enclave of Switzerland, entirely surrounded by the Swiss cantons of Schaffhausen, Zürich, and Thurgau"),
  bu("B2", "Büsingen is separated from the rest of Germany by a narrow strip of land, at its narrowest about 680 m wide, containing the Swiss village of Dörflingen.", "separated from the rest of Germany by a narrow strip of land (at its narrowest, about 680 m [2,230 ft] wide) containing the Swiss village of Dörflingen"),
  bu("B3", "In 1918, after the First World War, a referendum was held in Büsingen in which 96% of voters voted to become part of Switzerland.", "In 1918, after the First World War, a referendum was held in Büsingen in which 96% of voters voted to become part of Switzerland"),
  bu("B4", "No land transfer took place, as Switzerland could not offer anything suitable in exchange.", "no land transfer took place as Switzerland could not offer anything suitable in exchange"),
  bu("B5", "Büsingen has remained an exclave of Germany ever since.", "Büsingen has remained an exclave of Germany ever since"),
  bu("B6", "Büsingen is the only German village in which people pay mostly with Swiss francs, although officially the euro is legal tender as throughout Germany.", "the only German village in which people pay mostly with Swiss francs", "officially the euro is legal tender as throughout Germany"),
  bu("B7", "The cantonal police of Schaffhausen are permitted to arrest people in Büsingen and bring them into Switzerland.", "the cantonal police of Schaffhausen are permitted to arrest people in Büsingen and bring them into Switzerland"),
  bu("B8", "Büsingen's border with Switzerland is 17.141 kilometres long and is marked by 123 stones.", "Its border with Switzerland is 17.141 kilometres (10.651 mi) long and is marked by 123 stones"),
  bu("B9", "Büsingen has a population of about 1,548 inhabitants.", "with a population of about 1,548 inhabitants"),
];
const BU_SLOTS = [
  { id: "hook", scene: 0, variants: [V("In 1918, ninety-six percent of voters in this German village voted to join Switzerland.", ["B3"]), V("In 1918, this German village voted to join Switzerland.", ["B3"])] },
  { id: "surrounded", scene: 1, variants: [V("Today it is still German, surrounded by the Swiss cantons of Schaffhausen, Zürich and Thurgau.", ["B1", "B5"]), V("Today it is still German, and surrounded by Switzerland.", ["B1", "B5"])] },
  { id: "payoff", scene: 2, variants: [V("No land moved, because Switzerland could not offer anything suitable in exchange.", ["B4"]), V("Switzerland could not offer anything suitable in exchange.", ["B4"])] },
  { id: "strip", scene: 3, optional: true, variants: [V("A Swiss strip, at its narrowest about 680 meters wide, separates it from the rest of Germany.", ["B2"]), V("A Swiss strip about 680 meters wide separates it from Germany.", ["B2"])] },
  { id: "francs", scene: 4, variants: [V("People there pay mostly in Swiss francs, although the euro is legal tender.", ["B6"]), V("People there mostly pay in Swiss francs.", ["B6"])] },
  { id: "police", scene: 5, variants: [V("Police from the Swiss canton of Schaffhausen may arrest people there and bring them into Switzerland.", ["B7"]), V("Swiss police may arrest people there.", ["B7"])] },
  { id: "border", scene: 6, variants: [V("Its border with Switzerland is seventeen kilometers long and marked by one hundred twenty-three stones.", ["B8"]), V("Its border is marked by one hundred twenty-three stones.", ["B8"])] },
  { id: "pop", scene: 7, optional: true, variants: [V("About one thousand five hundred forty-eight people live there.", ["B9"])] },
  { id: "cta", scene: 8, ...NR, variants: [V("Would you have voted to join Switzerland?"), V("Would you have joined Switzerland?")] },
];
const BU_PLACE = (at, text, t, dy = 36) => ({ k: "label", at, text, kind: "place", dy, t });
const BU_CH = (lon, lat, t) => ({ k: "label", at: [lon, lat], text: "Switzerland", kind: "country", t });
const BU_SCENES = [
  { kind: "hook", objective: "Open on Büsingen filled red inside Switzerland", background: "satellite imagery", cam: { at: [BU[0], BU[1]], z: 12.5 }, tag: "A German village inside Switzerland",
    overlays: [{ k: "fill", geo: "busingen", color: C.zone, outline: C.guide, opacity: 0.5, keep: true, t: 0.3 }, { k: "label", at: BU, text: "Büsingen", kind: "zone", dy: -4, t: 0.5, keep: false }, BU_CH(BU[0] - 0.02, BU[1] - 0.025, 0.9), BU_CH(BU[0] + 0.02, BU[1] - 0.02, 1.2)] },
  { kind: "surrounded", objective: "Büsingen stays filled while the surrounding Swiss land is labelled", background: "satellite imagery", cam: { at: [BU[0], BU[1]], z: 12.2 }, tag: "Surrounded by Schaffhausen, Zürich and Thurgau",
    overlays: [{ k: "fill", geo: "busingen", color: C.zone, outline: C.guide, opacity: 0.45, keep: true, t: 0.1 }, { k: "label", at: BU, text: "Büsingen (Germany)", kind: "zone", dy: -4, t: 0.4 }, BU_CH(BU[0] - 0.03, BU[1] - 0.03, 0.7), BU_CH(BU[0] + 0.03, BU[1] - 0.025, 0.9)] },
  { kind: "payoff", objective: "The 1918 vote as a figure over Büsingen", background: "satellite imagery", cam: { at: [BU[0], BU[1]], z: 12.8 }, tag: "1918: the referendum",
    overlays: [{ k: "fill", geo: "busingen", color: C.zone, outline: C.guide, opacity: 0.4, keep: true, t: 0.1 }],
    stat: { color: C.zone, t: 0.5, rows: [{ value: "96%", label: "of voters voted to become part of Switzerland, 1918", bar: 0.96 }], source: "Source: Wikipedia, Büsingen am Hochrhein" } },
  { kind: "strip", objective: "The road from Büsingen to Gailingen through the Swiss strip containing Dörflingen", background: "satellite imagery", cam: { at: BU_CENTRE, z: 12.0 }, tag: "A Swiss strip, about 680 m wide at its narrowest",
    overlays: [{ k: "fill", geo: "busingen", color: C.zone, outline: C.guide, opacity: 0.35, keep: true, t: 0.1 }, { k: "fill", geo: "dorflingen", color: C.water, outline: C.guide, opacity: 0.18, keep: true, t: 0.2 },
      { k: "line", geo: "stripRoute", color: C.route, width: 7, d: 2.4, t: 0.5, arrow: true }, { k: "label", at: BU, text: "Büsingen", kind: "zone", dy: -44, t: 0.5 }, BU_PLACE(GAIL, "Gailingen (Germany)", 1.4, 40), BU_PLACE(DOR, "Dörflingen", 1.0, -30)] },
  { kind: "francs", objective: "Büsingen with the currency label", background: "satellite imagery", cam: { at: [BU[0], BU[1]], z: 12.9 }, tag: "Euro legal, Swiss francs used",
    overlays: [{ k: "fill", geo: "busingen", color: C.zone, outline: C.guide, opacity: 0.4, keep: true, t: 0.1 }, { k: "label", at: BU, text: "Mostly paid in Swiss francs", kind: "zone", dy: -6, t: 0.5 }] },
  { kind: "police", objective: "A line from Schaffhausen to Büsingen with the police tag", background: "satellite imagery", cam: { at: [(BU[0] + SCH[0]) / 2, (BU[1] + SCH[1]) / 2], z: 12.4 }, tag: "Schaffhausen police may arrest here",
    overlays: [{ k: "fill", geo: "busingen", color: C.zone, outline: C.guide, opacity: 0.4, keep: true, t: 0.1 }, { k: "point", at: SCH, color: C.route, pulse: true, t: 0.4 }, BU_PLACE(SCH, "Schaffhausen", 0.5, 40), { k: "line", coords: [SCH, BU], color: C.route, width: 6, dash: [2, 1.6], d: 1.4, t: 0.8, casing: false }, { k: "label", at: BU, text: "Büsingen", kind: "zone", dy: -44, t: 0.6 }] },
  { kind: "border", objective: "The whole municipal boundary drawn as a dashed line", background: "satellite imagery", cam: { at: [BU[0], BU[1]], z: 12.6 }, tag: "123 border stones",
    overlays: [{ k: "line", coords: BU_RING, color: C.guide, width: 6, dash: [3, 2], d: 2.4, t: 0.3, casing: false }, { k: "label", at: BU, text: "17 km of border", kind: "zone", dy: -6, t: 1.0 }] },
  { kind: "pop", objective: "Population figure over Büsingen", background: "satellite imagery", cam: { at: [BU[0], BU[1]], z: 12.7 }, tag: "Büsingen today",
    overlays: [{ k: "fill", geo: "busingen", color: C.zone, outline: C.guide, opacity: 0.4, keep: true, t: 0.1 }],
    stat: { color: C.zone, t: 0.5, rows: [{ value: "1,548", label: "inhabitants, about" }], source: "Source: Wikipedia, Büsingen am Hochrhein" } },
  { kind: "close", objective: "Pull back to the whole enclave, then the question", background: "satellite imagery", cam: { at: [BU[0], BU[1]], z: 11.7 }, tag: "Would you have voted to join Switzerland?",
    overlays: [{ k: "fill", geo: "busingen", color: C.zone, outline: C.guide, opacity: 0.4, keep: true, t: 0.1 }, BU_CH(BU[0] - 0.06, BU[1] - 0.045, 0.6), BU_CH(BU[0] + 0.06, BU[1] - 0.04, 0.8)] },
];
const BU_META = {
  title: "96% of This German Village Voted to Join Switzerland. Why Didn't It? #Shorts",
  description: "In 1918, after the First World War, a referendum was held in Büsingen in which 96% of voters voted to become part of Switzerland. No land transfer took place, as Switzerland could not offer anything suitable in exchange, and Büsingen has remained an exclave of Germany ever since.\n\nSource: https://en.wikipedia.org/wiki/B%C3%BCsingen_am_Hochrhein (secondary summary).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Boundaries and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route from Büsingen to Gailingen, about 3 miles. Locator outlines: Natural Earth (public domain); flags: Wikimedia Commons.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Büsingen", "Büsingen am Hochrhein", "exclave", "Germany", "Switzerland", "Schaffhausen", "1918 referendum", "border", "Hidden Past"],
};

// ---------------------------------------------------------------- Jungholz (Tyrol)
// Same script order as Llívia and Büsingen (Point Roberts retention read): line 1 is the strange fact with its proof on screen, line 2 the consequence on the map,
// line 3 the answer (1342), then one escalating fact per line. Geometry: scripts/phase-b/build-hp-geo-jungholz.mjs. The computed route crosses Wertach and Bad Hindelang (Germany);
// the film says only that the road to the rest of Austria goes through Germany, which is the article's own claim (J1).
const JU_SRC = { id: "wiki-jungholz", url: "https://en.wikipedia.org/wiki/Jungholz", api: "Jungholz" };
const JU = GEO_JU.coords["Jungholz"], SUMMIT = GEO_JU.coords["Sorgschrofen"], SCHW = GEO_JU.coords["Schattwald"];
const JU_ROUTE = GEO_JU.route.coords, JU_MID = JU_ROUTE[Math.floor(JU_ROUTE.length / 2)];
const JU_CENTRE = [(JU[0] + SCHW[0]) / 2, (JU[1] + SCHW[1]) / 2];
const ju = (id, text, ...m) => claim(JU_SRC, id, text, m);
const JU_CLAIMS = [
  ju("J1", "Jungholz is a pene-exclave of Austria, connected to the rest of Austria by a single point, so access is only possible via Germany.", "connected to the rest of Austria by a single point, access is only possible via Germany"),
  ju("J2", "Jungholz forms a pene-exclave at the summit of the mountain Sorgschrofen (1,636 m).", "Jungholz forms a pene-exclave at the summit of the mountain Sorgschrofen (1,636 m, 5,367 ft)"),
  ju("J3", "On 24 June 1342, Hermann Häselin, a farmer from Wertach in Germany, sold the area to Heinz Lochpyler, an Austrian taxman from nearby Tannheim.", "On 24 June 1342, Hermann Häselin, a farmer from Wertach in Germany, sold the area to Heinz Lochpyler, an Austrian taxman from nearby Tannheim", "The buyer had the area incorporated with his other possession of Tyrol"),
  ju("J4", "Borders extend in four directions from the summit, a quadripoint where two Austrian and two German municipalities meet.", "There are thus borders extending in four directions from the summit, called a quadripoint", "Two Austrian (Tyrolean, Reutte) and two German (Bavarian, Oberallgäu) municipalities meet at that point"),
  ju("J5", "Jungholz used the Deutsche Mark instead of the Austrian schilling until the euro in 2002.", "It also used the Deutsche Mark instead of the Austrian schilling as currency until being superseded by the Euro in 2002"),
  ju("J6", "With fewer than 300 inhabitants, the village had three branches of Austrian banks until 2015, the highest bank density in Austria.", "Despite having fewer than 300 inhabitants, the village had three branches of Austrian banks until 2015, making Jungholz the municipality with the highest bank density in Austria"),
  ju("J7", "Letters to Jungholz can be addressed with either a German or an Austrian postal code.", "Letters to Jungholz can be addressed with either a German or an Austrian postal code"),
];
// Script v2 (2026-12-14), written to RealLifeLore's own Shorts pattern, measured from their captions (-PoipcYTFxM, 3wFAMwKi3O0, 7Jf5am9ydWk,
// lTdMJiGyOQA, ekgw_7Yem10): 195-215 words a minute, a misconception or question first ("Most Americans ... think ..., but this isn't really
// true"), the narration pointing at the map ("this", "here"), one continuous story rather than a list. Ours was about 122 words a minute,
// one fact per line, and lost half its viewers by 10 s (Llivia and Point Roberts curves). Facts unchanged: every clause still maps to J1-J7.
const JU_SLOTS = [
  { id: "hook", scene: 0, variants: [V("You would think every part of Austria is connected to the rest of Austria, but this village only touches it at one single point, the top of this mountain.", ["J1", "J2"]), V("This Austrian village only touches the rest of Austria at one single point, the top of this mountain.", ["J1", "J2"])] },
  { id: "route", scene: 1, variants: [V("So to drive anywhere else in Austria, you have to leave the country and go through Germany first.", ["J1"]), V("So every road to the rest of Austria goes through Germany.", ["J1"])] },
  { id: "payoff", scene: 2, variants: [V("It ended up Austrian because in 1342, a farmer from Wertach in Germany sold this land to an Austrian taxman from nearby Tannheim.", ["J3"]), V("In 1342, a farmer from Wertach in Germany sold it to an Austrian taxman.", ["J3"])] },
  { id: "quad", scene: 3, variants: [V("And right here on the summit, four borders meet, two Austrian villages and two German ones.", ["J4"]), V("Four borders meet right here on the summit.", ["J4"])] },
  { id: "mark", scene: 4, variants: [V("Until 2002 the village even used the German mark instead of the Austrian schilling.", ["J5"]), V("It even used the German mark until 2002.", ["J5"])] },
  { id: "banks", scene: 5, variants: [V("And with fewer than three hundred people, it had three Austrian bank branches until 2015, the highest bank density in all of Austria.", ["J6"]), V("Fewer than three hundred people, three bank branches.", ["J6"])] },
  { id: "post", scene: 6, optional: true, variants: [V("Letters can carry either a German or an Austrian postcode.", ["J7"])] },
  { id: "cta", scene: 7, ...NR, variants: [V("Would you keep your money here?"), V("Would you bank here?")] },
];
const JU_DE = (lon, lat, t) => ({ k: "label", at: [lon, lat], text: "Germany", kind: "country", t });
const JU_AT = (lon, lat, t) => ({ k: "label", at: [lon, lat], text: "Austria", kind: "country", t });
const JU_FILLS = (o = 0.45) => [{ k: "fill", geo: "jungholz", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 }, { k: "fill", geo: "schattwald", color: C.water, outline: C.guide, opacity: o * 0.6, keep: true, t: 0.2 }];
const JU_SCENES = [
  { kind: "hook", objective: "Close on the Sorgschrofen summit: Jungholz (red) and the rest of Austria (blue) touching at one point", background: "satellite imagery", cam: { at: SUMMIT, z: 13.6 }, tag: "Touches Austria at one point",
    overlays: [...JU_FILLS(0.5), { k: "point", at: SUMMIT, color: C.route, pulse: true, t: 0.6 }, { k: "label", at: SUMMIT, text: "Sorgschrofen summit", kind: "place", dy: 40, t: 0.9 }] },
  { kind: "route", objective: "Pull out; the computed road from Jungholz to Schattwald drawn through Germany", background: "satellite imagery", cam: { at: [JU_CENTRE[0], JU_CENTRE[1] + 0.014], z: 11.9 }, tag: "The road out runs through Germany",
    overlays: [...JU_FILLS(0.4), { k: "line", geo: "jungholzRoute", color: C.route, width: 7, d: 2.4, t: 0.3, arrow: true }, { k: "label", at: JU, text: "Jungholz", kind: "zone", dy: 44, t: 0.3 }, { k: "label", at: SCHW, text: "Schattwald (Austria)", kind: "place", dy: 40, t: 1.2 }, JU_DE(JU_MID[0] - 0.03, JU_MID[1], 0.8)] },
  { kind: "payoff", objective: "Jungholz filled, the 1342 sale as a figure", background: "satellite imagery", cam: { at: JU, z: 13.0 }, tag: "1342: sold by a farmer from Wertach",
    overlays: [JU_FILLS(0.45)[0]], stat: { color: C.zone, t: 0.5, rows: [{ value: "1342", label: "sold to an Austrian taxman" }], source: "Source: Wikipedia, Jungholz" } },
  { kind: "quad", objective: "The summit again: four municipalities around one point", background: "satellite imagery", cam: { at: SUMMIT, z: 14.2 }, tag: "Four borders meet on the summit",
    overlays: [...JU_FILLS(0.45), { k: "point", at: SUMMIT, color: C.route, pulse: true, t: 0.3 }, { k: "label", at: [SUMMIT[0], SUMMIT[1] + 0.006], text: "Jungholz (AT)", kind: "zone", t: 0.5 }, { k: "label", at: [SUMMIT[0], SUMMIT[1] - 0.006], text: "Schattwald (AT)", kind: "place", t: 0.8 }, { k: "label", at: [SUMMIT[0] + 0.012, SUMMIT[1]], text: "Pfronten (DE)", kind: "place", t: 1.1 }, { k: "label", at: [SUMMIT[0] - 0.012, SUMMIT[1]], text: "Bad Hindelang (DE)", kind: "place", t: 1.4 }] },
  { kind: "mark", objective: "Jungholz with the currency label", background: "satellite imagery", cam: { at: JU, z: 13.2 }, tag: "German mark, not Austrian schilling",
    overlays: [JU_FILLS(0.4)[0], { k: "label", at: JU, text: "Deutsche Mark until 2002", kind: "zone", dy: -6, t: 0.5 }] },
  { kind: "banks", objective: "The village close up with the bank figure", background: "satellite imagery", cam: { at: JU, z: 14.0 }, tag: "Austria's highest bank density",
    overlays: [JU_FILLS(0.35)[0]], stat: { color: C.zone, t: 0.4, rows: [{ value: "3", label: "Austrian bank branches until 2015" }, { value: "<300", label: "inhabitants" }], source: "Source: Wikipedia, Jungholz" } },
  { kind: "post", objective: "Jungholz with the two postcode label", background: "satellite imagery", cam: { at: [JU[0] + 0.004, JU[1] + 0.012], z: 13.4 }, tag: "Two countries' postcodes",
    overlays: [JU_FILLS(0.4)[0], { k: "label", at: JU, text: "German or Austrian postcode", kind: "zone", dy: 70, t: 0.5 }] },
  { kind: "close", objective: "Pull back to Jungholz between Germany and Austria, then the question", background: "satellite imagery", cam: { at: JU_CENTRE, z: 11.6 }, tag: "Would you keep your money here?",
    overlays: [...JU_FILLS(0.4), JU_DE(JU[0] + 0.06, JU[1] + 0.035, 0.6), JU_AT(SCHW[0] + 0.03, SCHW[1] - 0.03, 0.8)] },
];
const JU_META = {
  title: "This Austrian Village Touches Austria at Just One Point #Shorts",
  description: "Jungholz in Tyrol is a pene-exclave of Austria: it is connected to the rest of Austria by a single point, the summit of the Sorgschrofen, so access is only possible via Germany. In 1342 a farmer from Wertach sold the area to an Austrian taxman from Tannheim. It used the Deutsche Mark until the euro, and with fewer than 300 inhabitants it had three Austrian bank branches until 2015.\n\nSource: https://en.wikipedia.org/wiki/Jungholz (secondary summary).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Boundaries and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route from Jungholz to Schattwald, about 14 km, through Wertach and Bad Hindelang in Germany. Locator outlines: Natural Earth (public domain); flags: Wikimedia Commons.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Jungholz", "pene-exclave", "Austria", "Germany", "Tyrol", "Sorgschrofen", "quadripoint", "border", "Hidden Past"],
};

// ---------------------------------------------------------------- Baarle-Hertog / Baarle-Nassau
// Geometry: scripts/phase-b/build-hp-geo-baarle.mjs. Its computed counts (22 Belgian parts inside Baarle-Nassau, 7 holes in them) equal the article's 22 and 7;
// the narration quotes the article. Script order as for the other satellite Shorts: the strange fact with its proof first, then the answer, then escalation.
const BA_SRC = { id: "wiki-baarle-hertog", url: "https://en.wikipedia.org/wiki/Baarle-Hertog", api: "Baarle-Hertog" };
const BA_TOWN = GEO_BA.coords["Baarle-Hertog"];
const BA_BIG = (() => { const p = [...GEO_BA.belgianExclaves.geometry.coordinates].sort((a, b) => b[0].length - a[0].length)[0][0]; return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; })();
// Wide shots centre on the town (Wikipedia coordinate), not on the exclaves' bounding box: a few outlying parcels pull that box's centre into empty fields
// (Baarle preview run 49143666584, scenes all/war/close).
const BA_BB = GEO_BA.exclaves_bbox, BA_ALL = [BA_TOWN[0] - 0.004, BA_TOWN[1] - 0.004];
const ba = (id, text, ...m) => claim(BA_SRC, id, text, m);
const BA_CLAIMS = [
  ba("A1", "There are 22 Belgian exclaves fully within the Netherlands.", "there are 22 Belgian exclaves fully within the Netherlands"),
  ba("A2", "There are also seven Dutch enclaves within the Belgian exclaves.", "There are also seven Dutch enclaves within the Belgian exclaves"),
  ba("A3", "The border results from medieval treaties, land-swaps and sales between the Lords of Breda and the Dukes of Brabant, clarified by the Treaty of Maastricht in 1843.", "a number of medieval treaties, agreements, land-swaps and sales between the Lords of Breda and the Dukes of Brabant", "the Treaty of Maastricht in 1843"),
  ba("A4", "In the First World War the German army could not occupy these parts of Belgium without crossing the Netherlands, which the Dutch did not allow, so refugees could stay there safely.", "the Imperial German Army could not occupy these parts of Belgium without crossing the Netherlands, which the Dutch government did not allow", "these pieces of Belgium became a place where refugees could safely stay"),
  ba("A5", "Some houses in the town are divided between the two countries.", "Some houses in the town of Baarle-Hertog/Baarle-Nassau are divided between the two countries"),
  ba("A6", "When Dutch restaurants had to close earlier, customers at some restaurants on the border moved to a table on the Belgian side.", "restaurants in the Netherlands had to close earlier than those in Belgium", "customers had to move to a table on the Belgian side"),
  ba("A7", "Many Dutch tourists come to Baarle-Hertog to buy fireworks for New Year, as Belgian fireworks laws are more lenient.", "Belgian laws controlling the sale of fireworks are more lenient than those of the Netherlands", "Many Dutch tourists come to Baarle-Hertog to buy fireworks to celebrate the New Year"),
];
// Script v2 (2026-12-14) in RealLifeLore's measured Shorts pattern (see the Jungholz v2 note): misconception first, map deixis, one story, ~176 wpm voice.
const BA_SLOTS = [
  { id: "hook", scene: 0, variants: [V("You would think a border is one line, but this red patch is Belgium, sitting completely inside the Netherlands, and it is one of twenty-two.", ["A1"]), V("This red patch is Belgium, completely inside the Netherlands, and it is one of twenty-two.", ["A1"])] },
  { id: "all", scene: 1, variants: [V("And those little blue holes inside it are the Netherlands again, seven Dutch enclaves inside the Belgian ones.", ["A2"]), V("And the blue holes inside them are Dutch again, seven of them.", ["A2"])] },
  { id: "why", scene: 2, variants: [V("It goes back to medieval land deals between the Lords of Breda and the Dukes of Brabant, which a treaty finally fixed in 1843.", ["A3"]), V("It goes back to medieval land deals, fixed by a treaty in 1843.", ["A3"])] },
  { id: "war", scene: 3, variants: [V("In the First World War, the German army could not reach these pieces of Belgium without crossing the Netherlands, so refugees sheltered right here.", ["A4"]), V("In World War One, refugees sheltered here, out of German reach.", ["A4"])] },
  { id: "houses", scene: 4, variants: [V("Today the border even runs through some houses in the town.", ["A5"])] },
  { id: "tables", scene: 5, optional: true, variants: [V("When Dutch restaurants had to close earlier, diners simply moved to a table on the Belgian side.", ["A6"]), V("Diners once just moved to the Belgian side of the room.", ["A6"])] },
  { id: "fireworks", scene: 6, optional: true, variants: [V("Dutch tourists still come here to buy Belgian fireworks for New Year.", ["A7"])] },
  { id: "cta", scene: 7, ...NR, variants: [V("Which side of the table would you sit on?"), V("Which side would you pick?")] },
];
const BA_FILLS = (o = 0.5) => [{ k: "fill", geo: "baarleBE", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 }, { k: "fill", geo: "baarleNL", color: C.water, outline: C.guide, opacity: Math.min(0.75, o + 0.2), keep: true, t: 0.4 }];
const BA_LBL = (at, text, kind, t, dy = 0) => ({ k: "label", at, text, kind, t, dy });
const BA_SCENES = [
  { kind: "hook", objective: "Close on the largest Belgian exclave: red Belgium with blue Dutch holes inside it", background: "satellite imagery", cam: { at: BA_BIG, z: 14.4 }, tag: "Belgium inside the Netherlands",
    overlays: [...BA_FILLS(0.5), BA_LBL(BA_BIG, "Belgium", "zone", 0.5, -40)] },
  { kind: "all", objective: "Pull out to all 22 Belgian exclaves around Baarle", background: "satellite imagery", cam: { at: BA_ALL, z: 13.1 }, tag: "22 Belgian exclaves, 7 Dutch inside them",
    overlays: [...BA_FILLS(0.5), BA_LBL([BA_TOWN[0] + 0.02, BA_TOWN[1] - 0.03], "Netherlands", "country", 0.8)] },
  { kind: "why", objective: "The town centre with the treaty year", background: "satellite imagery", cam: { at: BA_TOWN, z: 14.0 }, tag: "Breda and Brabant land deals",
    overlays: [...BA_FILLS(0.4)], stat: { color: C.zone, t: 0.5, rows: [{ value: "1843", label: "Treaty of Maastricht fixes the border" }], source: "Source: Wikipedia, Baarle-Hertog" } },
  { kind: "war", objective: "Wide view of the exclaves with the First World War tag", background: "satellite imagery", cam: { at: BA_ALL, z: 13.3 }, tag: "1914-18: out of German reach",
    overlays: [...BA_FILLS(0.45), BA_LBL(BA_BIG, "Refuge for Belgians", "zone", 0.6, -40)] },
  { kind: "houses", objective: "Tight on the town centre where the border crosses buildings", background: "satellite imagery", cam: { at: BA_TOWN, z: 14.6 }, tag: "The border runs through the town",
    overlays: [...BA_FILLS(0.35)] },
  { kind: "tables", objective: "Town centre with the restaurant label", background: "satellite imagery", cam: { at: BA_TOWN, z: 14.4 }, tag: "Move one table, change country",
    overlays: [...BA_FILLS(0.35), BA_LBL(BA_TOWN, "Belgian side stays open", "zone", 0.5, 60)] },
  { kind: "fireworks", objective: "The exclaves again with the fireworks tag", background: "satellite imagery", cam: { at: BA_BIG, z: 13.6 }, tag: "Belgian fireworks, Dutch buyers",
    overlays: [...BA_FILLS(0.4)] },
  { kind: "close", objective: "Pull back to the whole patchwork, then the question", background: "satellite imagery", cam: { at: BA_ALL, z: 12.9 }, tag: "Which side would you sit on?",
    overlays: [...BA_FILLS(0.45), BA_LBL([BA_TOWN[0] + 0.02, BA_TOWN[1] - 0.035], "Netherlands all around", "country", 0.6)] },
];
const BA_META = {
  title: "22 Pieces of Belgium Are Stuck Inside the Netherlands #Shorts",
  description: "Baarle-Hertog in Belgium is made up largely of small exclaves surrounded by the Netherlands: 22 Belgian exclaves lie fully within the Netherlands, and seven Dutch enclaves sit inside those Belgian exclaves. The border comes from medieval deals between the Lords of Breda and the Dukes of Brabant, clarified by the Treaty of Maastricht in 1843.\n\nSource: https://en.wikipedia.org/wiki/Baarle-Hertog (secondary summary).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Boundaries: © OpenStreetMap contributors (ODbL); exclaves computed from the Baarle-Hertog and Baarle-Nassau municipal boundaries. Locator outlines: Natural Earth (public domain); flags: Wikimedia Commons.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Baarle-Hertog", "Baarle-Nassau", "enclave", "exclave", "Belgium", "Netherlands", "border", "Hidden Past"],
};

// ---------------------------------------------------------------- Diomede Islands
// Geometry: scripts/phase-b/build-hp-geo-diomede.mjs (OSM outlines; border line at the article's 168°58'37"W). The measured closest gap, 3.74 km, agrees with the
// article's 3.8 km, which is the figure the narration uses. Script order: the strange fact first (near in space, far in time), the map proof, the answer, then escalation.
const DI_SRC = { id: "wiki-diomede-islands", url: "https://en.wikipedia.org/wiki/Diomede_Islands", api: "Diomede Islands" };
const DI_BIG = GEO_DI.coords["Big Diomede Island"], DI_LIT = GEO_DI.coords["Little Diomede Island"], DI_VIL = GEO_DI.coords["Diomede, Alaska"];
// The portrait frame is narrow: below about z11.8 both islands fit side by side. Cameras sit slightly north of the gap so the islands land below the locator inset
// (Diomede preview run 49148170274: at z12.3 to z13.4 both islands were cut at the frame edges and their labels clipped).
const DI_MID = [(DI_BIG[0] + DI_LIT[0]) / 2, (DI_BIG[1] + DI_LIT[1]) / 2 + 0.035]; // +0.035: run 49154995632 still had Big Diomede under the inset at +0.012
const DI_GAP = GEO_DI.measured.gap_points;
const di = (id, text, ...m) => claim(DI_SRC, id, text, m);
const DI_CLAIMS = [
  di("D1", "Big Diomede is Russian (Chukotka); Little Diomede is a U.S. island (Alaska).", "One is the Russian island of Big Diomede (part of Chukotka). The other is the U.S. island of Little Diomede (part of Alaska)"),
  di("D2", "At their closest points the two islands are about 3.8 km apart.", "At their closest points, the two islands are approximately 2.4 miles (3.8 km) away from each other"),
  di("D3", "They are separated by the International Date Line; Big Diomede is 21 hours ahead of Little Diomede (20 in summer).", "Because they are separated by the International Date Line", "Big Diomede is 21 hours ahead of Little Diomede (20 in summer)"),
  di("D4", "The islands are sometimes called Tomorrow Island and Yesterday Island.", "the islands are sometimes called Tomorrow Island (Big Diomede) and Yesterday Island (Little Diomede)"),
  di("D5", "During the Cold War the gap was the border between the United States and the Soviet Union, known as the Ice Curtain.", "During the Cold War, that gap constituted the border between the United States and the Soviet Union, and became known as the", "Ice Curtain"),
  di("D6", "In 1987 Lynne Cox swam from one island to the other and was congratulated by both Gorbachev and Reagan.", "In 1987, however, Lynne Cox swam from one island to the other and was congratulated by both Mikhail Gorbachev and Ronald Reagan for her feat"),
  di("D7", "After a military base was set up in 1948, the Soviet government moved Big Diomede's indigenous population to the mainland; only military units live there now.", "After establishing a military base there in 1948, the Soviet government relocated the indigenous population of Big Diomede Island to mainland Russia", "The island is now inhabited only by military units"),
  di("D8", "Under the right winter conditions, an ice bridge spans the distance between the islands.", "Under the right winter conditions, an ice bridge spans the distance between the two islands"),
];
// Script v2 (2026-12-14) in RealLifeLore's measured Shorts pattern (see the Jungholz v2 note).
const DI_SLOTS = [
  { id: "hook", scene: 0, variants: [V("Most people think Russia and the United States are an ocean apart, but these two islands are only three point eight kilometres apart, and twenty-one hours apart.", ["D2", "D3"]), V("These two islands are only three point eight kilometres apart, but twenty-one hours apart.", ["D2", "D3"])] },
  { id: "line", scene: 1, variants: [V("The one on the left is Russia, the one on the right is the United States, and the International Date Line runs right between them.", ["D1", "D3"]), V("Russia on the left, the United States on the right, and the date line right between them.", ["D1", "D3"])] },
  { id: "names", scene: 2, variants: [V("Which is why they are sometimes called Tomorrow Island and Yesterday Island.", ["D4"])] },
  { id: "curtain", scene: 3, variants: [V("During the Cold War, this narrow gap was the border between America and the Soviet Union, known as the Ice Curtain.", ["D5"]), V("In the Cold War, this gap was the Ice Curtain.", ["D5"])] },
  { id: "swim", scene: 4, variants: [V("But in 1987, Lynne Cox swam right across it, and both Gorbachev and Reagan congratulated her.", ["D6"]), V("In 1987, a swimmer crossed it, and Gorbachev and Reagan both praised her.", ["D6"])] },
  { id: "base", scene: 5, optional: true, variants: [V("Today the Russian island is home to soldiers only, after the Soviets moved its native people to the mainland in 1948.", ["D7"]), V("Today only soldiers live on the Russian island.", ["D7"])] },
  { id: "ice", scene: 6, optional: true, variants: [V("And in some winters, ice bridges the gap.", ["D8"])] },
  { id: "cta", scene: 7, ...NR, variants: [V("Would you swim from yesterday into tomorrow?"), V("Would you make that swim?")] },
];
const DI_FILLS = (o = 0.45) => [{ k: "fill", geo: "bigDiomede", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 }, { k: "fill", geo: "littleDiomede", color: C.water, outline: C.guide, opacity: o, keep: true, t: 0.3 }];
const DI_LINE = (t = 0.4) => ({ k: "line", geo: "diomedeBorder", color: C.route, width: 6, dash: [3, 2], d: 1.6, t, casing: false });
const DI_SCENES = [
  { kind: "hook", objective: "Both islands in one frame, the gap between them drawn", background: "satellite imagery", cam: { at: DI_MID, z: 11.6 }, tag: "3.8 km apart, 21 hours apart",
    overlays: [...DI_FILLS(0.4), { k: "line", coords: DI_GAP, color: C.guide, width: 5, d: 1.0, t: 0.6, casing: false }, { k: "label", at: [(DI_GAP[0][0] + DI_GAP[1][0]) / 2, (DI_GAP[0][1] + DI_GAP[1][1]) / 2], text: "3.8 km", kind: "place", dy: -36, t: 1.0 }] },
  { kind: "line", objective: "The date line drawn down the strait between Russia and the US", background: "satellite imagery", cam: { at: DI_MID, z: 11.5 }, tag: "Russia | the date line | United States",
    overlays: [...DI_FILLS(0.45), DI_LINE(0.3), { k: "label", at: DI_BIG, text: "Russia", kind: "zone", dy: -6, t: 0.4 }, { k: "label", at: DI_LIT, text: "United States", kind: "place", dy: -6, t: 0.9 }] },
  { kind: "names", objective: "Each island labelled with its nickname", background: "satellite imagery", cam: { at: DI_MID, z: 11.5 }, tag: "Tomorrow Island, Yesterday Island",
    overlays: [...DI_FILLS(0.45), DI_LINE(0.1), { k: "label", at: DI_BIG, text: "Tomorrow", kind: "zone", dy: -6, t: 0.3 }, { k: "label", at: DI_LIT, text: "Yesterday", kind: "place", dy: -6, t: 0.8 }] },
  { kind: "curtain", objective: "Close on the gap with the border line", background: "satellite imagery", cam: { at: [(DI_GAP[0][0] + DI_GAP[1][0]) / 2, (DI_GAP[0][1] + DI_GAP[1][1]) / 2], z: 12.2 }, tag: "Cold War: the Ice Curtain",
    overlays: [...DI_FILLS(0.4), DI_LINE(0.2), { k: "label", at: [GEO_DI.border[0][0], DI_MID[1] + 0.02], text: "USA | USSR", kind: "place", t: 0.7 }] },
  { kind: "swim", objective: "The crossing drawn from one island to the other", background: "satellite imagery", cam: { at: DI_MID, z: 11.7 }, tag: "1987: swum across",
    overlays: [...DI_FILLS(0.4), DI_LINE(0.1), { k: "line", coords: [DI_GAP[1], DI_GAP[0]], color: C.route, width: 7, d: 1.8, t: 0.4, arrow: true }], stat: { color: C.zone, t: 1.4, rows: [{ value: "1987", label: "Lynne Cox swims between the islands" }], source: "Source: Wikipedia, Diomede Islands" } },
  { kind: "base", objective: "Close on Big Diomede with the military tag", background: "satellite imagery", cam: { at: [DI_BIG[0], DI_BIG[1] + 0.01], z: 12.3 }, tag: "Since 1948: soldiers only",
    overlays: [DI_FILLS(0.45)[0], { k: "label", at: DI_BIG, text: "Military only", kind: "zone", dy: -6, t: 0.5 }] },
  { kind: "ice", objective: "Both islands, the gap filled with the ice-bridge label", background: "satellite imagery", cam: { at: DI_MID, z: 11.6 }, tag: "Some winters: an ice bridge",
    overlays: [...DI_FILLS(0.4), { k: "line", coords: DI_GAP, color: C.guide, width: 12, d: 1.2, t: 0.3, casing: false }] },
  { kind: "close", objective: "Pull back to the Bering Strait, then the question", background: "satellite imagery", cam: { at: [DI_MID[0] + 0.03, DI_MID[1] + 0.02], z: 10.9 }, tag: "Would you swim it?",
    overlays: [...DI_FILLS(0.45), DI_LINE(0.1), { k: "label", at: [DI_MID[0] - 0.25, DI_MID[1] + 0.08], text: "Russia", kind: "country", t: 0.6 }, { k: "label", at: [DI_MID[0] + 0.25, DI_MID[1] - 0.08], text: "Alaska (US)", kind: "country", t: 0.8 }] },
];
const DI_META = {
  title: "These Islands Are 3.8 km Apart and 21 Hours Apart #Shorts",
  description: "The Diomede Islands sit in the middle of the Bering Strait: Big Diomede is Russian, Little Diomede is part of Alaska. At their closest points they are about 3.8 km apart, but the International Date Line runs between them, so Big Diomede is 21 hours ahead (20 in summer). They are sometimes called Tomorrow Island and Yesterday Island. In the Cold War the gap was known as the Ice Curtain; in 1987 Lynne Cox swam across.\n\nSource: https://en.wikipedia.org/wiki/Diomede_Islands (secondary summary).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Island outlines: © OpenStreetMap contributors (ODbL); border line at 168°58'37\"W as given in the article. Locator outlines: Natural Earth (public domain); flags: Wikimedia Commons.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Diomede Islands", "Big Diomede", "Little Diomede", "Bering Strait", "International Date Line", "Ice Curtain", "Russia", "Alaska", "Hidden Past"],
};

// ---------------------------------------------------------------- Campione d'Italia
// Geometry: scripts/phase-b/build-hp-geo-campione.mjs. The computed OSRM route to Lanzo d'Intelvi is 13.9 km and passes through Bissone (Switzerland); the article says
// "over 14 km" (its end point is the town, ours is the OSM place point). The narration quotes the article; the map never prints a distance for the route.
const CA_SRC = { id: "wiki-campione", url: "https://en.wikipedia.org/wiki/Campione_d%27Italia", api: "Campione d'Italia" };
const CA = GEO_CA.coords["Campione d'Italia"], BIS = GEO_CA.coords["Bissone"], LANZO = GEO_CA.coords["Lanzo d'Intelvi"];
const CA_BB = GEO_CA.campione_bbox, CA_C = [(CA_BB[0] + CA_BB[2]) / 2, (CA_BB[1] + CA_BB[3]) / 2];
const CA_WIDE = [(CA_C[0] + LANZO[0]) / 2, (CA_C[1] + LANZO[1]) / 2];
const ca = (id, text, ...m) => claim(CA_SRC, id, text, m);
const CA_CLAIMS = [
  ca("C1", "Campione d'Italia is an Italian enclave surrounded by the Swiss canton of Ticino.", "it is an enclave surrounded by the Swiss canton of Ticino"),
  ca("C2", "At its closest it is less than one kilometre from the rest of Italy, but the road to the nearest Italian town, Lanzo d'Intelvi, runs through the Swiss village of Bissone for over 14 km.", "At its closest, the enclave is less than one kilometre (0.6 mi) from the rest of Italy", "requires a journey by road through the Swiss village of Bissone of over 14 km (9 mi) to reach the nearest Italian town, Lanzo d'Intelvi"),
  ca("C3", "In 1848 Campione petitioned Switzerland for annexation but was rejected due to the Swiss desire for neutrality.", "In 1848, during the First Italian War of Independence, Campione petitioned Switzerland for annexation, but was rejected due to the Swiss desire for neutrality"),
  ca("C4", "'d'Italia' was added to the name in the 1930s by Mussolini's regime.", "The d'Italia was added to the name of Campione in the 1930s by the regime of Italian dictator Benito Mussolini", "This was to assert the enclave's Italian character"),
  ca("C5", "In practice the main currency has been the Swiss franc, and salaries are paid in Swiss francs.", "in practice the main operating currency in the commune has been the Swiss franc", "Salaries are paid in Swiss francs"),
  ca("C6", "Calls from outside Switzerland need the Swiss code +41, except the town hall, which uses Italy's +39.", "require the international dialling code for Switzerland, +41, with the exception of the town hall, which can be reached using the code for Italy, +39"),
  ca("C7", "Firefighters and ambulances are Swiss; security is provided by the Carabinieri.", "Firefighters and ambulances are provided by the Swiss authorities", "security is provided by the Carabinieri"),
];
// Script v2 (2026-12-14) in RealLifeLore's measured Shorts pattern (see the Jungholz v2 note).
const CA_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This town is in Italy, and it is less than a kilometre from the rest of Italy, but the road there runs more than fourteen kilometres through Switzerland.", ["C2"]), V("This Italian town is under a kilometre from Italy, but the road there runs through Switzerland.", ["C2"])] },
  { id: "around", scene: 1, variants: [V("That is because Campione d'Italia is completely surrounded by the Swiss canton of Ticino.", ["C1"]), V("It is completely surrounded by Switzerland.", ["C1"])] },
  { id: "payoff", scene: 2, variants: [V("Back in 1848 it actually asked to join Switzerland, but the Swiss said no, because they wanted to stay neutral.", ["C3"]), V("In 1848 it asked to join Switzerland, and was refused.", ["C3"])] },
  { id: "name", scene: 3, variants: [V("Then in the 1930s, Mussolini's regime added the words d'Italia to its name, to assert its Italian character.", ["C4"]), V("Mussolini added d'Italia to its name.", ["C4"])] },
  { id: "francs", scene: 4, variants: [V("Even so, salaries here are paid in Swiss francs.", ["C5"])] },
  { id: "phone", scene: 5, variants: [V("And to phone it, you dial Switzerland's plus forty-one, except for the town hall, which uses Italy's plus thirty-nine.", ["C6"]), V("Its phones use Switzerland's code, except the town hall.", ["C6"])] },
  { id: "services", scene: 6, optional: true, variants: [V("Its firefighters and ambulances are Swiss, but its police are the Italian Carabinieri.", ["C7"])] },
  { id: "cta", scene: 7, ...NR, variants: [V("So which country is it really in?"), V("Which country would you say it's in?")] },
];
const CA_FILL = (o = 0.45) => ({ k: "fill", geo: "campione", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 });
const CA_CH = (lon, lat, t) => ({ k: "label", at: [lon, lat], text: "Switzerland", kind: "country", t });
// Close scenes centre on the enclave's bounding box, not the Wikipedia point (which sits at its southern edge), at z13.4 to 13.7 (run 49151506208 frames).
const CA_SCENES = [
  { kind: "hook", objective: "Campione filled red on the lake shore; the computed road out drawn through Bissone towards Lanzo", background: "satellite imagery", cam: { at: CA_WIDE, z: 12.6 }, tag: "Under 1 km from Italy, the road goes via Switzerland",
    overlays: [CA_FILL(0.5), { k: "line", geo: "campioneRoute", color: C.route, width: 7, d: 2.6, t: 0.6, arrow: true }, { k: "label", at: CA_C, text: "Campione (Italy)", kind: "zone", dy: -40, t: 0.4 }, { k: "label", at: BIS, text: "Bissone (CH)", kind: "place", dy: 36, t: 1.4 }, { k: "label", at: LANZO, text: "Lanzo d'Intelvi (Italy)", kind: "place", dy: -36, t: 2.6 }] },
  { kind: "around", objective: "Close on Campione, Switzerland labelled around it", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.4 }, tag: "Surrounded by Ticino",
    overlays: [CA_FILL(0.5), CA_CH(CA_C[0] - 0.012, CA_C[1] - 0.018, 0.5), CA_CH(CA_C[0] + 0.02, CA_C[1] - 0.014, 0.8)] },
  { kind: "payoff", objective: "Campione with the 1848 petition as a figure", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.5 }, tag: "1848: it asked to join Switzerland",
    overlays: [CA_FILL(0.4)], stat: { color: C.zone, t: 0.5, rows: [{ value: "1848", label: "asks to join Switzerland; refused" }], source: "Source: Wikipedia, Campione d'Italia" } },
  { kind: "name", objective: "The town with its name label", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.7 }, tag: "1930s: 'd'Italia' added",
    overlays: [CA_FILL(0.35), { k: "label", at: CA_C, text: "Campione d'Italia", kind: "zone", dy: 0, t: 0.5 }] },
  { kind: "francs", objective: "The town with the currency label", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.6 }, tag: "Paid in Swiss francs",
    overlays: [CA_FILL(0.35), { k: "label", at: CA_C, text: "Salaries in Swiss francs", kind: "zone", dy: 0, t: 0.5 }] },
  { kind: "phone", objective: "The town with the two dialling codes", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.008], z: 13.4 }, tag: "+41, except the town hall: +39",
    overlays: [CA_FILL(0.35)], stat: { color: C.zone, t: 0.4, rows: [{ value: "+41", label: "the town's phones (Switzerland)" }, { value: "+39", label: "the town hall (Italy)" }], source: "Source: Wikipedia, Campione d'Italia" } },
  { kind: "services", objective: "Campione with the services label", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.4 }, tag: "Swiss ambulances, Italian police",
    overlays: [CA_FILL(0.4), { k: "label", at: CA_C, text: "Swiss firefighters, Italian Carabinieri", kind: "zone", dy: -40, t: 0.5 }] },
  { kind: "close", objective: "Pull back over Lake Lugano, then the question", background: "satellite imagery", cam: { at: CA_WIDE, z: 12.0 }, tag: "Which country is it really in?",
    overlays: [CA_FILL(0.45), CA_CH(CA_C[0] - 0.02, CA_C[1] - 0.05, 0.6), { k: "label", at: [LANZO[0] + 0.03, LANZO[1] + 0.01], text: "Italy", kind: "country", t: 0.8 }] },
];
const CA_META = {
  title: "This Italian Town Is Surrounded by Switzerland #Shorts",
  description: "Campione d'Italia, on Lake Lugano, is an Italian enclave surrounded by the Swiss canton of Ticino. At its closest it is less than one kilometre from the rest of Italy, but the road to the nearest Italian town runs through the Swiss village of Bissone for over 14 km. In 1848 it asked to join Switzerland and was refused; salaries are paid in Swiss francs, and its phones use Switzerland's +41, except the town hall.\n\nSource: https://en.wikipedia.org/wiki/Campione_d%27Italia (secondary summary).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Boundaries and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route from Campione d'Italia to Lanzo d'Intelvi through Bissone. Locator outlines: Natural Earth (public domain); flags: Wikimedia Commons.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Campione d'Italia", "enclave", "Italy", "Switzerland", "Ticino", "Lake Lugano", "border", "Hidden Past"],
};

// ---------------------------------------------------------------- Kleinwalsertal
// Geometry: scripts/phase-b/build-hp-geo-kleinwalsertal.mjs. Kleinwalsertal is one municipality, Mittelberg (Bregenz district, Vorarlberg, Austria); the computed route
// (Mittelberg to Oberstdorf, 17.2 km) is the only public road out, the article's own claim (K1/K2). Unlike Campione/Jungholz, the stronger hook here is not the road
// itself but two later facts the article states plainly: the dropped German phone code (K4) and that Austrian police still cannot drive an arrested German national
// out through Germany and use a police helicopter instead (K6) - that fact closes the escalation, ahead of the CTA.
const KW_SRC = { id: "wiki-kleinwalsertal", url: "https://en.wikipedia.org/wiki/Kleinwalsertal", api: "Kleinwalsertal" };
const MB = GEO_KW.coords["Mittelberg"], OB = GEO_KW.coords["Oberstdorf"], RZ = GEO_KW.coords["Riezlern"];
const KW_BB = GEO_KW.mittelberg_bbox, KW_C = [(KW_BB[0] + KW_BB[2]) / 2, (KW_BB[1] + KW_BB[3]) / 2];
const KW_WIDE = [(KW_C[0] + OB[0]) / 2, (KW_C[1] + OB[1]) / 2];
const KW_ROUTE = GEO_KW.route.coords, KW_MID = KW_ROUTE[Math.floor(KW_ROUTE.length / 2)];
const kw = (id, text, ...m) => claim(KW_SRC, id, text, m);
const KW_CLAIMS = [
  kw("K1", "Kleinwalsertal has no direct traffic connection to the rest of Vorarlberg and is accessible only via Oberstdorf, Germany, making it an Austrian \"practical exclave\" or \"pene-exclave\".", "the Kleinwalsertal has no direct traffic connection to the rest of Vorarlberg", "It is accessible only via Oberstdorf, Germany, to the north", "is an Austrian \"practical exclave\" or \"pene-exclave\""),
  kw("K2", "It can only be reached via one public road, from the German town of Oberstdorf, and has no connection to the rest of the Austrian road network, making it a functional enclave.", "Kleinwalsertal can only be reached via one public road, the Kleinwalsertalstraße (L201), from the German-Bavarian Oberstdorf", "has no connection to the rest of the Austrian road network, making Kleinwalsertal a functional enclave"),
  kw("K3", "From 1891 until 1995, Kleinwalsertal had a customs union with Germany, a free border, and used the German Mark as its currency.", "From 1891 until 1995, the Kleinwalsertal enjoyed a customs union with Germany, a free border, and used the German Mark as currency"),
  kw("K4", "It still uses German postal codes alongside its Austrian ones, but the German telephone area code was discontinued in 2003, leaving only the Austrian one.", "The German postal codes (87567 Riezlern, 87568 Hirschegg, 87569 Mittelberg) were actually supposed to be abolished on December 31, 2006, but were retained after protests", "The German telephone area code 08329, on the other hand, was discontinued on July 1, 2003", "only the Austrian area code 05517"),
  kw("K5", "Its VAT rate is based on Germany's, not the rest of Austria's, and an estimated six billion euros of German black money has been hidden there.", "the applicable rate for full VAT is 19% (rest of Austria 20%) and is therefore based on the rate applicable in Germany", "It is estimated that six billion euros of German black money was hidden in Kleinwalsertal"),
  kw("K6", "Austrian police still cannot drive a German national arrested here out through Germany to face court; they are flown out by police helicopter instead.", "police in Austria are not allowed to bring German nationals arrested in Vorarlberg to court via Germany", "They are flown out with the police helicopter Libelle of the Ministry of the Interior (BMI)"),
  kw("K7", "Its rescue service is operated by the Bavarian Red Cross, a German organisation.", "The rescue service is operated by the Bavarian Red Cross, Oberallgäu district association"),
];
// Script v2 (2026-12-14) in RealLifeLore's measured Shorts pattern (see the Jungholz v2 note); claim ids unchanged.
const KW_SLOTS = [
  { id: "hook", scene: 0, variants: [V("You would think you could drive to every part of Austria from Austria, but this valley has no road to the rest of the country at all.", ["K1"]), V("This Austrian valley has no road to the rest of Austria at all.", ["K1"])] },
  { id: "route", scene: 1, variants: [V("Its one public road runs north, here, into the German town of Oberstdorf, with no link to Austria's own roads.", ["K2"]), V("Its only road runs north into Germany.", ["K2"])] },
  { id: "history", scene: 2, variants: [V("So from 1891 until 1995 it was in a customs union with Germany and used the German Mark as its money.", ["K3"]), V("Until 1995 it even used the German Mark.", ["K3"])] },
  { id: "post", scene: 3, optional: true, variants: [V("It still has a German postcode too, although its German phone code was dropped in 2003.", ["K4"]), V("It still has a German postcode.", ["K4"])] },
  { id: "tax", scene: 4, variants: [V("Its sales tax matches Germany's rate, not Austria's, and an estimated six billion euros of German money has been hidden here.", ["K5"]), V("Its sales tax matches Germany's, and billions in German money has been hidden here.", ["K5"])] },
  { id: "police", scene: 5, variants: [V("And Austrian police can't drive an arrested German out through Germany, so they fly them out by helicopter instead.", ["K6"]), V("Police fly arrested Germans out by helicopter instead.", ["K6"])] },
  { id: "services", scene: 6, optional: true, variants: [V("Even the ambulances here are German, run by the Bavarian Red Cross.", ["K7"])] },
  { id: "cta", scene: 7, ...NR, variants: [V("So which country is this valley really in?"), V("Austria, or Germany?")] },
];
const KW_FILL = (o = 0.45) => ({ k: "fill", geo: "mittelberg", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 });
const KW_DE = (lon, lat, t) => ({ k: "label", at: [lon, lat], text: "Germany", kind: "country", t });
const KW_SCENES = [
  { kind: "hook", objective: "Kleinwalsertal filled red in its ring of mountains, Oberstdorf and the route out drawn to the north", background: "satellite imagery", cam: { at: KW_WIDE, z: 12.1 }, tag: "No road to the rest of Austria",
    overlays: [KW_FILL(0.5), { k: "line", geo: "kleinwalsertalRoute", color: C.route, width: 7, d: 2.6, t: 0.6, arrow: true }, { k: "label", at: KW_C, text: "Kleinwalsertal (Austria)", kind: "zone", dy: -40, t: 0.4 }, { k: "label", at: OB, text: "Oberstdorf (Germany)", kind: "place", dy: -36, t: 1.6 }] },
  { kind: "route", objective: "Pull out along the full computed road to Oberstdorf", background: "satellite imagery", cam: { at: KW_WIDE, z: 11.6 }, tag: "The only road out runs through Germany",
    overlays: [KW_FILL(0.4), { k: "line", geo: "kleinwalsertalRoute", color: C.route, width: 7, d: 2.4, t: 0.3, arrow: true }, KW_DE(KW_MID[0] + 0.03, KW_MID[1] + 0.01, 0.9), { k: "label", at: RZ, text: "Riezlern", kind: "place", dy: 30, t: 1.3 }] },
  { kind: "history", objective: "The valley with the 1891-1995 customs union as a figure; terrain and the valley's edge still visible", background: "satellite imagery", cam: { at: MB, z: 12.0 }, tag: "1891-1995: customs union with Germany",
    overlays: [KW_FILL(0.4)], stat: { color: C.zone, t: 0.5, rows: [{ value: "1891-1995", label: "customs union with Germany; paid in German Mark" }], source: "Source: Wikipedia, Kleinwalsertal" } },
  { kind: "post", objective: "Panned north towards Riezlern, with the postcode and phone-code label", background: "satellite imagery", cam: { at: [(MB[0] + RZ[0]) / 2, (MB[1] + RZ[1]) / 2], z: 12.1 }, tag: "German postcode kept; phone code dropped 2003",
    overlays: [KW_FILL(0.35), { k: "label", at: RZ, text: "German postcode still used", kind: "zone", dy: -40, t: 0.5 }] },
  { kind: "tax", objective: "The whole valley from its centre, with the VAT and hidden-money figure", background: "satellite imagery", cam: { at: KW_C, z: 11.9 }, tag: "€6bn in hidden German money",
    overlays: [KW_FILL(0.35)], stat: { color: C.zone, t: 0.4, rows: [{ value: "19%", label: "VAT, Germany's rate, not Austria's 20%" }, { value: "€6 BILLION", label: "estimated hidden German money" }], source: "Source: Wikipedia, Kleinwalsertal" } },
  { kind: "police", objective: "Panned south over Mittelberg, with the police-helicopter label", background: "satellite imagery", cam: { at: MB, z: 12.0 }, tag: "Arrested Germans are flown out",
    overlays: [KW_FILL(0.4), { k: "label", at: MB, text: "Police fly suspects out by helicopter", kind: "zone", dy: -50, t: 0.5 }] },
  { kind: "services", objective: "The valley from Riezlern's side, with the ambulance-service label", background: "satellite imagery", cam: { at: RZ, z: 12.0 }, tag: "Ambulances: Bavarian Red Cross",
    overlays: [KW_FILL(0.35), { k: "label", at: RZ, text: "Ambulance service: Bavarian Red Cross", kind: "zone", dy: -40, t: 0.5 }] },
  { kind: "close", objective: "Pull back over the whole valley between Germany and Austria, then the question", background: "satellite imagery", cam: { at: KW_WIDE, z: 11.3 }, tag: "Is this really Austria?",
    overlays: [KW_FILL(0.45), KW_DE(OB[0] + 0.02, OB[1] + 0.01, 0.6), { k: "label", at: [MB[0] - 0.05, MB[1] - 0.04], text: "Austria", kind: "country", t: 0.8 }] },
];
const KW_META = {
  title: "This Austrian Valley Has No Road to the Rest of Austria #Shorts",
  description: "Kleinwalsertal, in Vorarlberg, has no direct traffic connection to the rest of Austria: it is accessible only via Oberstdorf in Germany, making it an Austrian \"practical exclave\" or \"pene-exclave\". From 1891 to 1995 it had a customs union with Germany and used the German Mark; it still carries a German postcode, its VAT rate matches Germany's, and an estimated six billion euros of German black money has been hidden there. Austrian police still cannot drive a German national arrested here out through Germany to face court - they are flown out by police helicopter.\n\nSource: https://en.wikipedia.org/wiki/Kleinwalsertal (secondary summary).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Boundaries and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route from Mittelberg to Oberstdorf, about 17 km. Locator outlines: Natural Earth (public domain); flags: Wikimedia Commons.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Kleinwalsertal", "exclave", "pene-exclave", "Austria", "Germany", "Vorarlberg", "Oberstdorf", "border", "Hidden Past"],
};

// ---------------------------------------------------------------- Poland moved west
// Geometry: scripts/phase-b/build-hp-geo-poland.py (OpenHistoricalMap borders of 1938 and 1945, CC0; measured 389,672 and 312,333 km2, the articles say 389,000 and 312,000).
// The old country is drawn first and the new one over it, so the strip that stays ochre is the land that was lost.
const GEO_PL = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-geo-poland.json"), "utf8"));
const PL_ODER = { id: "wiki-oder-neisse-line", url: "https://en.wikipedia.org/wiki/Oder%E2%80%93Neisse_line", api: "Oder–Neisse line" };
const PL_REC = { id: "wiki-recovered-territories", url: "https://en.wikipedia.org/wiki/Recovered_Territories", api: "Recovered Territories" };
const PL_1945 = { id: "wiki-1945-territorial-changes", url: "https://en.wikipedia.org/wiki/Territorial_changes_of_Poland_immediately_after_World_War_II", api: "Territorial changes of Poland immediately after World War II" };
const PL_LVIV = { id: "wiki-lviv", url: "https://en.wikipedia.org/wiki/Lviv", api: "Lviv" };
const LVIV = GEO_PL.coords.Lviv, WRO = GEO_PL.coords["Wrocław"];
const pl = (from, src, id, text, ...m) => ({ ...claim(src, id, text, m), musts: m.map((t) => ({ from, text: t })) });
const PL_CLAIMS = [
  pl("rec", PL_REC, "P1", "With its eastern lands annexed by the Soviet Union, Poland was effectively moved westwards and became almost 20% smaller, from 389,000 to 312,000 km2.", "Poland was effectively moved westwards and its area reduced by almost 20% (from 389,000 to 312,000 km2"),
  pl("oder", PL_ODER, "P2", "Winston Churchill compared the westward shift of Poland to soldiers taking two steps \"left close\".", "Winston Churchill compared the westward shift of Poland to soldiers taking two steps \"left close\""),
  pl("y45", PL_1945, "P3", "Poland lost 179,000 km2, 45% of its prewar territory, in the east.", "Poland lost 179,000 square kilometres (69,000 square miles) (45%) of prewar territories in the east"),
  pl("oder", PL_ODER, "P4", "The Polish government-in-exile insisted on keeping Lwów. Stalin refused, and proposed that Lower Silesia with Breslau be given to Poland instead.", "insisted on retaining the city of Lwów", "Stalin refused to concede, and instead proposed that all of Lower Silesia including Breslau (Polish: Wrocław) be given to Poland"),
  pl("oder", PL_ODER, "P5", "Many Poles from Lwów were later moved to Breslau, now Wrocław.", "Many Poles from Lwów would later be moved to populate the city"),
  pl("lviv", PL_LVIV, "P6", "Lwów is now Lviv, the sixth-largest city in Ukraine.", "is the sixth-largest city in Ukraine"),
];
const PL_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This was Poland before the war, and this is Poland after it, because the whole country had been moved west.", ["P1"]), V("This was Poland before the war, and this is Poland after it, moved west.", ["P1"])] },
  { id: "steps", scene: 1, variants: [V("Churchill compared it to soldiers taking two steps to the left.", ["P2"])] },
  { id: "lost", scene: 2, variants: [V("Everything still orange here was lost in the east, forty-five percent of the country.", ["P3"]), V("The orange part was lost, forty-five percent of the country.", ["P3"])] },
  { id: "lwow", scene: 3, variants: [V("The Polish government in exile insisted on keeping this city, Lwów, but Stalin refused.", ["P4"]), V("Poland insisted on keeping this city, Lwów, but Stalin refused.", ["P4"])] },
  { id: "swap", scene: 4, variants: [V("He offered a German city instead, all the way over here, called Breslau.", ["P4"]), V("He offered a German city instead, over here, called Breslau.", ["P4"])] },
  { id: "people", scene: 5, variants: [V("So many of the Poles from Lwów were moved there, and Breslau became Wrocław.", ["P4", "P5"]), V("Many Poles from Lwów were moved there, and it became Wrocław.", ["P4", "P5"])] },
  { id: "lviv", scene: 6, optional: true, variants: [V("Their old city is Lviv now, and it is in Ukraine.", ["P6"])] },
  { id: "size", scene: 7, variants: [V("And the Poland that came out of it was almost a fifth smaller.", ["P1"])] },
  { id: "cta", scene: 8, ...NR, variants: [V("Did they ever show you this map at school?"), V("Did you know that?")] },
];
const PL_WIDE = { at: [21.2, 52.0], z: 5.45 };
const plLabel = (at, text, kind, t, dy = 0, dx = 0) => ({ k: "label", at, text, kind, t, dy, dx });
const PL_SCENES = [
  { kind: "hook", objective: "Poland in 1938 fills in ochre over the satellite map, then Poland of 1945 is laid over it, visibly further west", background: "satellite imagery", cam: PL_WIDE, tag: "Poland, before and after",
    overlays: [{ k: "fill", geo: "poland1938", color: C.lost, outline: C.guide, opacity: 0.8, keep: true, t: 0.05 }, { k: "fill", geo: "poland1945", color: C.gained, outline: C.guide, opacity: 0.88, keep: true, t: 2.3 }, plLabel([24.6, 51.2], "Poland 1938", "place", 0.4, -60), plLabel([18.6, 52.2], "Poland 1945", "place", 2.6)] },
  { kind: "steps", objective: "Two arrows, one after the other, step from the old eastern border to the west", background: "satellite imagery", cam: { at: [20.6, 52.0], z: 5.6 }, tag: "Two steps to the left",
    overlays: [{ k: "line", coords: [[26.4, 52.3], [21.6, 52.3]], color: C.route, width: 12, arrow: true, t: 1.2, d: 0.6 }, { k: "line", coords: [[20.9, 52.3], [16.1, 52.3]], color: C.route, width: 12, arrow: true, t: 2.0, d: 0.6 }] },
  { kind: "lost", objective: "The camera moves over the ochre strip in the east with the share that was lost", background: "satellite imagery", cam: { at: [24.6, 51.9], z: 5.9 }, tag: "Lost in the east",
    overlays: [plLabel([26.0, 52.6], "Lost in the east", "place", 0.4)], stat: { color: C.lost, t: 1.6, rows: [{ value: "45%", label: "of prewar Poland, 179,000 km²", bar: 0.45 }], source: "Source: Wikipedia, Territorial changes of Poland" } },
  { kind: "lwow", objective: "Down to the city of Lwów, close enough to see it on the satellite picture beside the new border", background: "satellite imagery", cam: { at: LVIV, z: 7.6 }, tag: "Lwów",
    overlays: [{ k: "point", at: LVIV, color: C.route, r: 13, pulse: true, t: 0.4 }, plLabel(LVIV, "Lwów", "country", 0.6, -70)] },
  { kind: "swap", objective: "One long camera move from Lwów to Breslau along the line between them", background: "satellite imagery", cam: { at: WRO, z: 7.6 }, tag: "Breslau",
    overlays: [{ k: "line", coords: [LVIV, WRO], color: C.route, width: 9, dash: [2, 1.4], t: 0.1, d: 1.8 }, { k: "point", at: WRO, color: C.route, r: 13, pulse: true, t: 1.6 }, plLabel(WRO, "Breslau", "country", 1.8, -70)] },
  { kind: "people", objective: "Both cities in one picture, the arrow running from Lwów to Wrocław", background: "satellite imagery", cam: { at: [20.6, 50.6], z: 6.0 }, tag: "Lwów to Wrocław",
    overlays: [{ k: "line", coords: [LVIV, WRO], color: C.route, width: 12, arrow: true, t: 0.4, d: 1.8 }, plLabel(LVIV, "Lwów", "place", 0.2, 60), plLabel(WRO, "Wrocław", "place", 2.4, -60)] },
  { kind: "lviv", objective: "Back to the eastern city, now with its Ukrainian name", background: "satellite imagery", cam: { at: LVIV, z: 7.0 }, tag: "Lviv, Ukraine",
    overlays: [plLabel(LVIV, "Lviv, Ukraine", "place", 0.5, -70)] },
  { kind: "size", objective: "Pull back to both countries with their areas", background: "satellite imagery", cam: PL_WIDE, tag: "Almost a fifth smaller",
    overlays: [], stat: { color: C.gained, t: 0.5, rows: [{ value: "389,000", label: "km² before", bar: 1 }, { value: "312,000", label: "km² after", bar: 0.802 }], source: "Source: Wikipedia, Recovered Territories" } },
  { kind: "close", objective: "The two countries again, then the question", background: "satellite imagery", cam: { at: [21.2, 52.0], z: 5.3 }, tag: "Poland, before and after",
    overlays: [plLabel([18.6, 52.2], "Poland 1945", "place", 0.1), plLabel([25.6, 52.4], "Poland 1938", "place", 0.3)] },
];
const PL_META = {
  title: "In 1945 They Moved a Whole Country West #Shorts",
  description: "After the Second World War Poland was effectively moved westwards. It lost 179,000 square kilometres in the east, 45% of its prewar territory, and was given former German land in the west, so it came out almost 20% smaller. The Polish government-in-exile insisted on keeping Lwów. Stalin refused and proposed Breslau instead, today Wrocław; many Poles from Lwów were later moved there. Lwów is now Lviv, in Ukraine. Churchill compared the shift to soldiers taking two steps \"left close\".\n\nSources: https://en.wikipedia.org/wiki/Oder%E2%80%93Neisse_line, https://en.wikipedia.org/wiki/Recovered_Territories, https://en.wikipedia.org/wiki/Territorial_changes_of_Poland_immediately_after_World_War_II, https://en.wikipedia.org/wiki/Lviv (secondary summaries).\nImagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Borders of 1938 and 1945: OpenHistoricalMap (CC0); coastline: Natural Earth (public domain); flags: Wikimedia Commons.\n\n#Shorts #geography #maps #HiddenPast",
  tags: ["Poland", "borders", "1945", "Lwów", "Lviv", "Wrocław", "Breslau", "Potsdam", "Stalin", "Hidden Past"],
};

// Locator inset content: which country, where in it, and the neighbour. Outlines and flags are fetched data (hp-locator.json), the marker is the article's own coordinate.
const locator = (marker, place) => ({ countries: LOC.countries, flagData: LOC.flags, flags: ["United States", "Canada"], labels: [{ text: "United States", at: [-100, 39] }, { text: "Canada", at: [-100, 53] }], marker, place });

const locatorEu = (marker, place, flags, roles, view = {}) => ({ countries: LOC_EU.countries, flagData: LOC_EU.flags, bbox: view.bbox || [-11, 36, 21, 51.5], roles, flags, labels: view.labels || [{ text: "Spain", at: [-3.5, 40] }, { text: "France", at: [2.4, 47.2] }], marker, place });

export const STORIES = {
  "northwest-angle": { topic: "The Northwest Angle: how a map error left part of Minnesota above the 49th parallel", sources: { wi: NWA_SRC }, claims: NWA_CLAIMS, slots: NWA_SLOTS, scenes: NWA_SCENES, meta: NWA_META, locator: locator(NW, "Northwest Angle, Minnesota"), sourceTag: "Wikipedia: the only place in the contiguous United States north of the 49th parallel, excluding surveying errors." },
  llivia: { topic: "Llívia: the Spanish town surrounded by France", sources: { wi: LL_SRC }, claims: LL_CLAIMS, slots: LL_SLOTS, scenes: LL_SCENES, meta: LL_META, locator: locatorEu(LL, "Llívia, Spain", ["Spain", "France"], { Spain: "home", France: "neighbor" }), sourceTag: "Source: Wikipedia, Llívia. Road shown: computed route to Puigcerdà, about 4 miles." },
  busingen: { topic: "Büsingen: the German village that voted to join Switzerland", sources: { wi: BU_SRC }, claims: BU_CLAIMS, slots: BU_SLOTS, scenes: BU_SCENES, meta: BU_META, locator: locatorEu(BU, "Büsingen, Germany", ["Germany", "Switzerland"], { Germany: "home", Switzerland: "neighbor" }, { bbox: [3.5, 44.5, 15.5, 54.5], labels: [{ text: "Germany", at: [10.3, 51.2] }, { text: "Switzerland", at: [8.2, 46.8] }] }), sourceTag: "Source: Wikipedia, Büsingen am Hochrhein. Road shown: computed route to Gailingen, about 3 miles." },
  jungholz: { voiceStyle: "Brisk, curious and conversational, like a YouTube geography explainer pointing at a map, about 185 words a minute, short natural pauses between sentences", topic: "Jungholz: the Austrian village that touches Austria at one point", sources: { wi: JU_SRC }, claims: JU_CLAIMS, slots: JU_SLOTS, scenes: JU_SCENES, meta: JU_META, locator: locatorEu(JU, "Jungholz, Austria", ["Austria", "Germany"], { Austria: "home", Germany: "neighbor" }, { bbox: [5.5, 45.5, 17.5, 55], labels: [{ text: "Germany", at: [10.3, 51.2] }, { text: "Austria", at: [14.3, 47.5] }] }), sourceTag: "Source: Wikipedia, Jungholz. Road shown: computed route to Schattwald, about 14 km." },
  baarle: { voiceStyle: "Brisk, curious and conversational, like a YouTube geography explainer pointing at a map, about 185 words a minute, short natural pauses between sentences", topic: "Baarle: 22 pieces of Belgium inside the Netherlands, and 7 Dutch pieces inside those", sources: { wi: BA_SRC }, claims: BA_CLAIMS, slots: BA_SLOTS, scenes: BA_SCENES, meta: BA_META, locator: locatorEu(BA_TOWN, "Baarle, Belgium and the Netherlands", ["Belgium", "Netherlands"], { Belgium: "home", Netherlands: "neighbor" }, { bbox: [1.5, 48.8, 9.5, 54.2], labels: [{ text: "Netherlands", at: [5.6, 52.6] }, { text: "Belgium", at: [4.6, 50.5] }] }), sourceTag: "Source: Wikipedia, Baarle-Hertog. Areas: OpenStreetMap municipal boundaries." },
  diomede: { voiceStyle: "Brisk, curious and conversational, like a YouTube geography explainer pointing at a map, about 185 words a minute, short natural pauses between sentences", topic: "The Diomede Islands: 3.8 km apart and 21 hours apart", sources: { wi: DI_SRC }, claims: DI_CLAIMS, slots: DI_SLOTS, scenes: DI_SCENES, meta: DI_META, locator: { countries: LOC_EU.countries, flagData: { ...LOC_EU.flags, "United States": LOC_EU.flags["United States of America"] }, bbox: [-180, 58, -150, 71.5], roles: { Russia: "home", "United States of America": "neighbor" }, flags: ["Russia", "United States"], labels: [{ text: "Russia", at: [-174.5, 67.3] }, { text: "Alaska", at: [-156, 65.2] }], marker: DI_MID, place: "Diomede Islands, Bering Strait" }, sourceTag: "Source: Wikipedia, Diomede Islands. Border line at 168°58'37\"W as the article gives it." },
  campione: { voiceStyle: "Brisk, curious and conversational, like a YouTube geography explainer pointing at a map, about 185 words a minute, short natural pauses between sentences", topic: "Campione d'Italia: the Italian town surrounded by Switzerland", sources: { wi: CA_SRC }, claims: CA_CLAIMS, slots: CA_SLOTS, scenes: CA_SCENES, meta: CA_META, locator: locatorEu(CA, "Campione d'Italia, Italy", ["Italy", "Switzerland"], { Italy: "home", Switzerland: "neighbor" }, { bbox: [3.5, 41.5, 15.5, 49.5], labels: [{ text: "Switzerland", at: [8.2, 47.1] }, { text: "Italy", at: [12.0, 43.6] }] }), sourceTag: "Source: Wikipedia, Campione d'Italia. Road shown: computed route to Lanzo d'Intelvi." },
  "point-roberts": { topic: "Point Roberts: the US town reached only through Canada", sources: { wi: PR_SRC }, claims: PR_CLAIMS, slots: PR_SLOTS, scenes: PR_SCENES, meta: PR_META, locator: locator(PRC, "Point Roberts, Washington"), sourceTag: "Source: Wikipedia, Point Roberts, Washington. Road shown: computed route, about 26 miles." },
  kleinwalsertal: { voiceStyle: "Brisk, curious and conversational, like a YouTube geography explainer pointing at a map, about 185 words a minute, short natural pauses between sentences", topic: "Kleinwalsertal: the Austrian valley with no road to the rest of Austria", sources: { wi: KW_SRC }, claims: KW_CLAIMS, slots: KW_SLOTS, scenes: KW_SCENES, meta: KW_META, locator: locatorEu(MB, "Kleinwalsertal, Austria", ["Austria", "Germany"], { Austria: "home", Germany: "neighbor" }, { bbox: [5.5, 45.5, 17.5, 55], labels: [{ text: "Germany", at: [10.3, 51.2] }, { text: "Austria", at: [14.3, 47.5] }] }), sourceTag: "Source: Wikipedia, Kleinwalsertal. Road shown: computed route, Mittelberg to Oberstdorf, about 17 km." },
  "poland-moved": { voiceStyle: "Brisk, curious and conversational, like a YouTube geography explainer pointing at a map, about 185 words a minute, short natural pauses between sentences", topic: "How Poland was moved west in 1945", sources: { rec: PL_REC, oder: PL_ODER, y45: PL_1945, lviv: PL_LVIV }, claims: PL_CLAIMS, slots: PL_SLOTS, scenes: PL_SCENES, meta: PL_META, locator: { ...locatorEu(WRO, "Poland", [], { Poland: "home" }), flagData: { "Poland 1938": GEO_PL.flags.Poland, "Poland 1945": GEO_PL.flags.Poland, "Lviv, Ukraine": GEO_PL.flags.Ukraine } }, sourceTag: "Source: Wikipedia, Oder–Neisse line and Recovered Territories. Borders of 1938 and 1945: OpenHistoricalMap." },
};
export const GEO_PROPS = { ...GEO, poland1938: GEO_PL.poland1938, poland1945: GEO_PL.poland1945, busingen: GEO_BU.busingen, dorflingen: GEO_BU.dorflingen, stripRoute: GEO_BU.strip.route, jungholz: GEO_JU.jungholz, schattwald: GEO_JU.schattwald, jungholzRoute: GEO_JU.route.coords, baarleBE: GEO_BA.belgianExclaves, baarleNL: GEO_BA.dutchCounterEnclaves, bigDiomede: GEO_DI.bigDiomede, littleDiomede: GEO_DI.littleDiomede, diomedeBorder: GEO_DI.border, campione: GEO_CA.campione, campioneRoute: GEO_CA.route.coords, mittelberg: GEO_KW.mittelberg, kleinwalsertalRoute: GEO_KW.route.coords, llivia: GEO_EU.llivia, ur: GEO_EU.ur, bourgMadame: GEO_EU.bourgMadame, corridorRoute: GEO_EU.corridor.route, lakeRing: GEO.lake.geometry.coordinates[0], routeCoords: GEO.route.coords };
