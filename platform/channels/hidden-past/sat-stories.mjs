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

// Locator inset content: which country, where in it, and the neighbour. Outlines and flags are fetched data (hp-locator.json), the marker is the article's own coordinate.
const locator = (marker, place) => ({ countries: LOC.countries, flagData: LOC.flags, flags: ["United States", "Canada"], labels: [{ text: "United States", at: [-100, 39] }, { text: "Canada", at: [-100, 53] }], marker, place });

export const STORIES = {
  "northwest-angle": { topic: "The Northwest Angle: how a map error left part of Minnesota above the 49th parallel", sources: { wi: NWA_SRC }, claims: NWA_CLAIMS, slots: NWA_SLOTS, scenes: NWA_SCENES, meta: NWA_META, locator: locator(NW, "Northwest Angle, Minnesota"), sourceTag: "Wikipedia: the only place in the contiguous United States north of the 49th parallel, excluding surveying errors." },
  "point-roberts": { topic: "Point Roberts: the US town reached only through Canada", sources: { wi: PR_SRC }, claims: PR_CLAIMS, slots: PR_SLOTS, scenes: PR_SCENES, meta: PR_META, locator: locator(PRC, "Point Roberts, Washington"), sourceTag: "Source: Wikipedia, Point Roberts, Washington. Road shown: computed route, about 26 miles." },
};
export const GEO_PROPS = { ...GEO, lakeRing: GEO.lake.geometry.coordinates[0], routeCoords: GEO.route.coords };
