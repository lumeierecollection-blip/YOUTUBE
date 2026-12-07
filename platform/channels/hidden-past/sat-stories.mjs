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
      { k: "label", at: UR, text: "Ur (France)", kind: "place", dy: -36, t: 1.0 }, { k: "label", at: BM, text: "Bourg-Madame (France)", kind: "place", dy: 36, t: 1.2 }] },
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

// Locator inset content: which country, where in it, and the neighbour. Outlines and flags are fetched data (hp-locator.json), the marker is the article's own coordinate.
const locator = (marker, place) => ({ countries: LOC.countries, flagData: LOC.flags, flags: ["United States", "Canada"], labels: [{ text: "United States", at: [-100, 39] }, { text: "Canada", at: [-100, 53] }], marker, place });

const locatorEu = (marker, place, flags, roles) => ({ countries: LOC_EU.countries, flagData: LOC_EU.flags, bbox: [-11, 36, 21, 51.5], roles, flags, labels: [{ text: "Spain", at: [-3.5, 40] }, { text: "France", at: [2.4, 47.2] }], marker, place });

export const STORIES = {
  "northwest-angle": { topic: "The Northwest Angle: how a map error left part of Minnesota above the 49th parallel", sources: { wi: NWA_SRC }, claims: NWA_CLAIMS, slots: NWA_SLOTS, scenes: NWA_SCENES, meta: NWA_META, locator: locator(NW, "Northwest Angle, Minnesota"), sourceTag: "Wikipedia: the only place in the contiguous United States north of the 49th parallel, excluding surveying errors." },
  llivia: { topic: "Llívia: the Spanish town surrounded by France", sources: { wi: LL_SRC }, claims: LL_CLAIMS, slots: LL_SLOTS, scenes: LL_SCENES, meta: LL_META, locator: locatorEu(LL, "Llívia, Spain", ["Spain", "France"], { Spain: "home", France: "neighbor" }), sourceTag: "Source: Wikipedia, Llívia. Road shown: computed route to Puigcerdà, about 4 miles." },
  "point-roberts": { topic: "Point Roberts: the US town reached only through Canada", sources: { wi: PR_SRC }, claims: PR_CLAIMS, slots: PR_SLOTS, scenes: PR_SCENES, meta: PR_META, locator: locator(PRC, "Point Roberts, Washington"), sourceTag: "Source: Wikipedia, Point Roberts, Washington. Road shown: computed route, about 26 miles." },
};
export const GEO_PROPS = { ...GEO, llivia: GEO_EU.llivia, ur: GEO_EU.ur, bourgMadame: GEO_EU.bourgMadame, corridorRoute: GEO_EU.corridor.route, lakeRing: GEO.lake.geometry.coordinates[0], routeCoords: GEO.route.coords };
