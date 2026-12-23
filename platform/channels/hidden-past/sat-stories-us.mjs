/**
 * Hidden Past satellite-map Shorts, US edition (owner brief 2026-12-23): six unpublished stories rewritten for American viewers.
 * Same engine and geometry as sat-stories.mjs; what changes:
 * - Every claim is found in at least one source that is not Wikipedia (sat-short-preview.mjs fails the run otherwise). Wikipedia stays only as a second check.
 *   Quotes are short exact fragments of the fetched page; the run re-fetches every page and stops if any fragment is missing.
 * - American English and phrasing, miles first, one plain line placing any town outside the US, no recap; endings are a punchline or an open question of fact,
 *   not "would you...?" prompts. 23 to 29.3 s, hard limit 30 s (config/channel-registry.json max_shorts_seconds).
 * - American voice (edge-tts en-US-AndrewNeural, or Gemini with an American delivery), camera="hold" (move, then hold), no stat cards: figures sit on the map as labels.
 * The four Hidden Past satellite Shorts already public (Point Roberts, Llivia, Busingen, Diomede; channel list run 51290749538) are not in this file.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { GEO, PALETTE, STORIES } from "./sat-stories.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const J = (f) => JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b", f), "utf8"));
const GEO_JU = J("hp-geo-jungholz.json"), GEO_BA = J("hp-geo-baarle.json"), GEO_CA = J("hp-geo-campione.json"), GEO_KW = J("hp-geo-kleinwalsertal.json"), GEO_PL = J("hp-geo-poland.json");
const C = PALETTE.overlay;
const V = (text, claim_ids = []) => ({ text, claim_ids });
const ED = (text) => ({ ...V(text), allow_no_claim: true });
const NR = { allow_no_claim: true, editorial: "closing line, not a factual claim" };
const VOICE = "en-US-AndrewNeural";
const STYLE = "Brisk, curious and conversational, like an American YouTube geography explainer pointing at a map, in a natural American English accent, about 185 words a minute, short natural pauses between sentences";
// A claim: its text, then [sourceKey, exact fragment] pairs. The first non-Wikipedia source is recorded as the claim's source.
const mk = (SRC) => (claim_id, text, ...pairs) => {
  const first = SRC[(pairs.find(([k]) => !SRC[k].api) || pairs[0])[0]];
  return { claim_id, claim: text, source_id: first.id, source_url: first.url, published: "2026-12-23", excerpt: pairs.map((p) => p[1]).join(" / "), confidence: "high", context: "", contradictory_evidence: [], editorial_status: "established_fact", musts: pairs.map(([from, t]) => ({ from, text: t })) };
};
const L = (at, text, kind, t, dy = 0, dx = 0, keep = false) => ({ k: "label", at, text, kind, t, dy, dx, keep });
const credits = (list) => `\n\nSources: ${list.join(" ; ")}\nImagery: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0, contains modified Copernicus Sentinel data).`;

// ---------------------------------------------------------------- Northwest Angle, Minnesota
const NWA_SRC = {
  mn: { id: "mnopedia-northwest-angle", url: "https://mnopedia.org/node/6088", name: "MNopedia (Minnesota Historical Society), Northwest Angle" },
  paris: { id: "avalon-treaty-of-paris-1783", url: "https://avalon.law.yale.edu/18th_century/paris.asp", name: "Treaty of Paris 1783, Avalon Project, Yale Law School" },
  conv: { id: "avalon-convention-of-1818", url: "https://avalon.law.yale.edu/19th_century/conv1818.asp", name: "Convention of 1818, Avalon Project, Yale Law School" },
  cbs: { id: "cbs-northwest-angle", url: "https://www.cbsnews.com/news/minnesotas-northwest-angle-an-american-geographic-oddity", name: "CBS News, Minnesota's Northwest Angle" },
  wi: { id: "wiki-northwest-angle", url: "https://en.wikipedia.org/wiki/Northwest_Angle", api: "Northwest Angle" },
};
const nw = mk(NWA_SRC);
const NWA_CLAIMS = [
  nw("N1", "The Northwest Angle is farther north than any other part of the contiguous United States.", ["mn", "farther north than any other part of the contiguous United States"], ["wi", "the only place in the contiguous United States north of the 49th parallel"]),
  nw("N2", "The only overland route to the Angle runs through Canada, on a gravel road.", ["cbs", "The only overland route to this part of Minnesota is actually through Canada on a gravel road"]),
  nw("N3", "The map the negotiators used for the Lake of the Woods was wrong.", ["cbs", "was completely wrong"], ["mn", "They accepted map maker John Mitchell"]),
  nw("N4", "The 1783 Treaty of Paris ran the boundary through the Lake of the Woods to its most northwestern point, then due west to the Mississippi.", ["paris", "thence through the said lake to the most northwesternmost point thereof"], ["paris", "from thence on a due west course to the river Mississippi"]),
  nw("N5", "The map showed an egg-shaped Lake of the Woods with an obvious northwesternmost point.", ["mn", "depiction of an egg-shaped Lake of the Woods that had an obvious northwesternmost point"]),
  nw("N6", "The northernmost source of the Mississippi is south of the Lake of the Woods.", ["mn", "the northernmost source of the Mississippi was south of Lake of the Woods"]),
  nw("N7", "The Convention of 1818 ran the line due north or south from that point to the 49th parallel, then west along it; that shaped the Angle.", ["conv", "due North or South as the Case may be"], ["conv", "the Forty Ninth Parallel of North Latitude"], ["mn", "This treaty completed the shaping of the Northwest Angle diplomatically"]),
  nw("N8", "Arriving travelers check in with U.S. immigration on a video phone.", ["cbs", "It houses a video phone so that arriving travelers can check in with U.S. Immigration"]),
];
const NWA_NW = [GEO.angle_bbox[0], GEO.angle_bbox[3]];   // the Angle's northwest corner (OSM boundary), where the 1818 line starts
const NWA_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This piece of Minnesota is farther north than anywhere else in the lower 48, and the only road in runs through Canada.", ["N1", "N2"]), V("This piece of Minnesota is farther north than the rest of the lower 48, and you drive through Canada to get there.", ["N1", "N2"])] },
  { id: "map", scene: 0, variants: [V("Blame a bad map.", ["N3"])] },
  { id: "treaty", scene: 1, variants: [V("In 1783, the peace treaty with Britain ran the border through this lake to its northwestern corner, then due west to the Mississippi.", ["N4"]), V("In 1783, a treaty sent the border to this lake's northwest corner, then due west to the Mississippi.", ["N4"])] },
  { id: "egg", scene: 2, variants: [V("Their map drew the lake like an egg, with one obvious corner.", ["N5"]), V("Their map drew the lake like an egg.", ["N5"])] },
  { id: "south", scene: 3, optional: true, variants: [V("But the Mississippi starts south of here, so that line could never reach it.", ["N6"]), V("But the Mississippi starts south of here.", ["N6"])] },
  { id: "fix", scene: 4, variants: [V("So in 1818, they ran the border straight down from that corner to the 49th parallel instead.", ["N7"]), V("So in 1818, the border ran straight down to the 49th parallel instead.", ["N7"])] },
  { id: "cut", scene: 5, optional: true, variants: [V("And that one short line cut this corner off from the rest of Minnesota.", ["N7"]), V("That short line cut this corner off.", ["N7"])] },
  { id: "end", scene: 6, variants: [V("Drivers who come in through Canada still check in with US immigration on a video phone.", ["N8"]), V("Drivers still check in with US immigration on a video phone.", ["N8"])] },
];
const NWA_PARALLEL = [[-97.4, 49.0], [-93.4, 49.0]];
const NWA_SCENES = [
  { kind: "hook", objective: "The Angle filled red north of the 49th parallel", background: "satellite imagery", cam: { at: [-94.95, 49.2], z: 9.6 },
    overlays: [{ k: "fill", geo: "angle", color: C.zone, outline: C.guide, opacity: 0.5, keep: true, t: 0.2 }, { k: "line", coords: NWA_PARALLEL, color: C.guide, width: 4, dash: [3, 2], d: 1.4, t: 0.5, casing: false },
      L([-94.95, 49.2], "Northwest Angle", "zone", 0.6), L([-94.45, 49.0], "49th parallel", "place", 1.4, 34), L([-94.6, 49.5], "Canada", "country", 1.0), L([-95.1, 48.88], "Minnesota", "country", 1.2)] },
  { kind: "treaty", objective: "The whole lake outlined; a line from its northwest corner runs due west", background: "satellite imagery", cam: { at: [-94.9, 49.25], z: 8.3 },
    overlays: [{ k: "fill", geo: "lake", color: C.water, outline: C.guide, opacity: 0.22, t: 0.2 }, L([-94.55, 49.25], "Lake of the Woods", "water", 0.4),
      { k: "point", at: NWA_NW, color: C.route, r: 12, pulse: true, t: 1.0 }, { k: "line", coords: [NWA_NW, [NWA_NW[0] - 1.6, NWA_NW[1]]], color: C.route, width: 7, dash: [2, 1.4], d: 1.6, t: 1.6, arrow: true, casing: false },
      L([NWA_NW[0] - 0.9, NWA_NW[1]], "1783: due west", "place", 2.2, -34)] },
  { kind: "egg", objective: "A schematic egg over the real lake: what the negotiators' map suggested", background: "satellite imagery", cam: { at: [-94.6, 49.25], z: 8.2 },
    overlays: [{ k: "fill", geo: "lake", color: C.water, outline: C.guide, opacity: 0.12, t: 0.1 }, { k: "line", coords: Array.from({ length: 73 }, (_, i) => [-94.62 + 0.6 * Math.cos((i / 72) * 2 * Math.PI), 49.18 + 0.36 * Math.sin((i / 72) * 2 * Math.PI)]), color: C.route, width: 6, dash: [2, 1.6], d: 1.2, t: 0.3, casing: false },
      L([-94.62, 49.62], "Schematic, not the map itself", "place", 0.9)] },
  { kind: "south", objective: "Pull south to Lake Itasca, the Mississippi's headwaters, well south of the lake", background: "satellite imagery", cam: { at: [-95.0, 48.3], z: 7.0 },
    overlays: [{ k: "point", at: GEO.coords["Lake Itasca"], color: C.route, r: 12, pulse: true, t: 0.4 }, L(GEO.coords["Lake Itasca"], "Mississippi headwaters", "place", 0.6, 44), { k: "line", coords: [NWA_NW, [NWA_NW[0] - 1.6, NWA_NW[1]]], color: C.route, width: 6, dash: [2, 1.4], d: 0.8, t: 0.2, casing: false }, L([-94.5, 49.1], "Lake of the Woods", "water", 0.8)] },
  { kind: "fix", objective: "The 1818 line drawn straight down from the corner to the 49th parallel, then west", background: "satellite imagery", cam: { at: [-95.3, 49.15], z: 8.8 },
    overlays: [{ k: "line", coords: [NWA_NW, [NWA_NW[0], 49.0], [-97.4, 49.0]], color: C.zone, width: 8, d: 2.0, t: 0.3, keep: true }, L([-95.9, 49.0], "49th parallel", "place", 1.4, 34), L([-95.3, 49.5], "Canada", "country", 0.6), L([-95.6, 48.8], "Minnesota", "country", 0.9)] },
  { kind: "cut", objective: "The piece east of the line fills red: cut off", background: "satellite imagery", cam: { at: [-94.95, 49.2], z: 9.5 },
    overlays: [{ k: "fill", geo: "angle", color: C.zone, outline: C.guide, opacity: 0.55, keep: true, t: 0.1 }, L([-94.93, 49.2], "Cut off", "zone", 0.6), L([-94.5, 49.55], "Canada", "country", 0.4), L([-95.3, 48.85], "Minnesota", "country", 0.5)] },
  { kind: "end", objective: "Pull back: the Angle against Canada, the road in from the north", background: "satellite imagery", cam: { at: [-95.0, 49.3], z: 8.7 },
    overlays: [L([-94.95, 49.2], "Northwest Angle", "zone", 0.3), L([-95.5, 49.6], "Canada", "country", 0.4), L([-95.4, 48.85], "Minnesota", "country", 0.5), L([-94.95, 49.36], "U.S. check-in: video phone", "place", 1.2, -60)] },
];
const NWA_META = {
  title: "A Bad Map Cut Off This Piece of Minnesota",
  description: "The Northwest Angle is farther north than any other part of the lower 48, and the only road in runs through Canada. The 1783 treaty sent the border to the northwest corner of an egg-shaped Lake of the Woods drawn on a wrong map; the 1818 fix cut the Angle off."
    + credits([NWA_SRC.mn.url, NWA_SRC.paris.url, NWA_SRC.conv.url, NWA_SRC.cbs.url]) + "\nBoundaries: © OpenStreetMap contributors (ODbL). The egg shown is a schematic, not the 1755 Mitchell map.\n\n#Shorts #geography #maps #Minnesota #HiddenPast",
  tags: ["Northwest Angle", "Minnesota", "Lake of the Woods", "border", "49th parallel", "Treaty of Paris 1783", "Convention of 1818", "maps", "geography", "Hidden Past"],
};

// ---------------------------------------------------------------- Jungholz, Austria
const JU_SRC = {
  ty: { id: "tyrol-jungholz", url: "https://www.tyrol.com/places/a-jungholz", name: "Tirol Werbung (official Tyrol tourism), Jungholz" },
  he: { id: "hidden-europe-jungholz", url: "https://www.hiddeneurope.co.uk/divided-loyalties-jungholz", name: "hidden europe magazine, Divided loyalties: Jungholz" },
  ct: { id: "culture-trip-jungholz", url: "https://theculturetrip.com/europe/austria/articles/this-austrian-town-is-only-accessible-via-germany", name: "Culture Trip, This Austrian town is only accessible via Germany" },
  ao: { id: "atlas-obscura-jungholz", url: "https://www.atlasobscura.com/places/the-jungholz-quadripoint-jungholz-austria", name: "Atlas Obscura, The Jungholz Quadripoint" },
  wi: { id: "wiki-jungholz", url: "https://en.wikipedia.org/wiki/Jungholz", api: "Jungholz" },
};
const ju = mk(JU_SRC);
const JU_CLAIMS = [
  ju("J1", "The only point connecting Jungholz to the rest of Austria is the summit of the 1,636 m Sorgschrofen.", ["ty", "the only point which connects Jungholz to the rest of Austria is the 1,636m Sorgschrofen mountain"], ["wi", "connected to the rest of Austria by a single point"]),
  ju("J2", "All roads to Jungholz pass through Germany.", ["ty", "in Bavaria pass through Germany"], ["wi", "access is only possible via Germany"]),
  ju("J3", "At the summit the borders form quadrants: Germany to the east and west, Austria to the north and south.", ["ao", "quadrants of Germany"]),
  ju("J4", "In 1342 a German landowner sold the area to an Austrian.", ["ct", "a German landowner sold the area to an Austrian resident"], ["wi", "On 24 June 1342"]),
  ju("J5", "About 300 people live in Jungholz, half German and half Austrian.", ["ty", "the 300 residents who call Jungholz home"], ["ty", "50/50 Germans and Austrians"]),
  ju("J6", "Before the euro, Jungholz did most of its business in German marks.", ["he", "did most of its business in German marks"], ["wi", "used the Deutsche Mark instead of the Austrian schilling"]),
  ju("J7", "Jungholz has both German and Austrian postal codes.", ["he", "both German and Austrian postal codes"], ["wi", "Letters to Jungholz can be addressed with either a German or an Austrian postal code"]),
];
const JU = GEO_JU.coords["Jungholz"], SUMMIT = GEO_JU.coords["Sorgschrofen"], SCHW = GEO_JU.coords["Schattwald"];
const JU_ROUTE = GEO_JU.route.coords, JU_MID = JU_ROUTE[Math.floor(JU_ROUTE.length / 2)], JU_CENTRE = [(JU[0] + SCHW[0]) / 2, (JU[1] + SCHW[1]) / 2];
const JU_FILLS = (o = 0.5) => [{ k: "fill", geo: "jungholz", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 }, { k: "fill", geo: "schattwald", color: C.water, outline: C.guide, opacity: o * 0.6, keep: true, t: 0.2 }];
const JU_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This village in Austria only touches the rest of Austria at one single point, the top of this mountain.", ["J1"]), V("This Austrian village touches the rest of Austria at just one point, this mountaintop.", ["J1"])] },
  { id: "road", scene: 1, variants: [V("So every road out of town runs through Germany first.", ["J2"])] },
  { id: "quad", scene: 2, variants: [V("Right on the summit, the border splits into four quarters, Germany on two sides and Austria on the other two.", ["J3"]), V("On the summit, Germany and Austria meet in four quarters.", ["J3"])] },
  { id: "why", scene: 3, variants: [V("It's Austrian because back in 1342, a German landowner sold this land to an Austrian.", ["J4"]), V("In 1342, a German landowner sold it to an Austrian.", ["J4"])] },
  { id: "people", scene: 4, variants: [V("Today about 300 people live here, half of them German and half Austrian.", ["J5"]), V("About 300 people live here, half German, half Austrian.", ["J5"])] },
  { id: "mark", scene: 5, optional: true, variants: [V("Before the euro, the village did most of its business in German marks.", ["J6"])] },
  { id: "zip", scene: 6, variants: [V("And it still has two zip codes, one German and one Austrian.", ["J7"]), V("It even has a German and an Austrian zip code.", ["J7"])] },
];
const JU_SCENES = [
  { kind: "hook", objective: "Close on the Sorgschrofen summit: Jungholz (red) and the rest of Austria (blue) touching at one point", background: "satellite imagery", cam: { at: SUMMIT, z: 13.6 },
    overlays: [...JU_FILLS(0.5), { k: "point", at: SUMMIT, color: C.route, pulse: true, t: 0.6 }, L(SUMMIT, "Sorgschrofen, 5,367 ft (1,636 m)", "place", 0.9, 44), L(JU, "Jungholz, Austria", "zone", 0.4, -40)] },
  { kind: "road", objective: "Pull out; the computed road from Jungholz to Schattwald drawn through Germany", background: "satellite imagery", cam: { at: [JU_CENTRE[0], JU_CENTRE[1] + 0.014], z: 11.9 },
    overlays: [...JU_FILLS(0.4), { k: "line", geo: "jungholzRoute", color: C.route, width: 7, d: 2.2, t: 0.2, arrow: true }, L(SCHW, "Rest of Austria", "place", 1.0, 40), L([JU_MID[0] - 0.03, JU_MID[1]], "Germany", "country", 0.6)] },
  { kind: "quad", objective: "The summit again, tighter: Germany east and west, Austria north and south", background: "satellite imagery", cam: { at: SUMMIT, z: 14.4 },
    overlays: [...JU_FILLS(0.5), { k: "point", at: SUMMIT, color: C.route, pulse: true, t: 0.2 }, L([SUMMIT[0] + 0.01, SUMMIT[1]], "Germany", "country", 0.5), L([SUMMIT[0] - 0.01, SUMMIT[1]], "Germany", "country", 0.8), L([SUMMIT[0], SUMMIT[1] + 0.006], "Austria", "country", 1.1), L([SUMMIT[0], SUMMIT[1] - 0.006], "Austria", "country", 1.4)] },
  { kind: "why", objective: "Jungholz filled, the year of the sale on the map", background: "satellite imagery", cam: { at: JU, z: 13.0 },
    overlays: [JU_FILLS(0.45)[0], L(JU, "Sold to an Austrian, 1342", "zone", 0.5, -40)] },
  { kind: "people", objective: "The village close up with its population", background: "satellite imagery", cam: { at: JU, z: 14.0 },
    overlays: [JU_FILLS(0.35)[0], L(JU, "About 300 people", "zone", 0.4, -40)] },
  { kind: "mark", objective: "The village with the currency label", background: "satellite imagery", cam: { at: JU, z: 13.4 },
    overlays: [JU_FILLS(0.35)[0], L(JU, "Paid in German marks", "zone", 0.4, -40)] },
  { kind: "zip", objective: "Pull back to Jungholz between Germany and Austria, with the two postal codes", background: "satellite imagery", cam: { at: JU_CENTRE, z: 11.7 },
    overlays: [...JU_FILLS(0.4), L(JU, "German and Austrian zip codes", "zone", 0.4, -44), L([JU[0] + 0.06, JU[1] + 0.035], "Germany", "country", 0.8), L([SCHW[0] + 0.03, SCHW[1] - 0.03], "Austria", "country", 1.0)] },
];
const JU_META = {
  title: "This Village Touches Its Own Country at One Point",
  description: "Jungholz, in Austria's Tyrol, touches the rest of Austria at a single point, the summit of the Sorgschrofen, so every road out runs through Germany. About 300 people live there, and it has both German and Austrian postal codes."
    + credits([JU_SRC.ty.url, JU_SRC.he.url, JU_SRC.ct.url, JU_SRC.ao.url]) + "\nBoundaries and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route.\n\n#Shorts #geography #maps #Austria #HiddenPast",
  tags: ["Jungholz", "Austria", "Germany", "Tyrol", "Sorgschrofen", "border", "exclave", "geography", "maps", "Hidden Past"],
};

// ---------------------------------------------------------------- Baarle, Belgium and the Netherlands
const BA_SRC = {
  bt: { id: "brussels-times-baarle", url: "https://www.brusselstimes.com/art-culture/1987760/hidden-belgium-the-house-with-a-border-running-through-the-front-door/", name: "The Brussels Times, Hidden Belgium: the house with a border through the front door" },
  eu: { id: "euronews-baarle-2018", url: "https://www.euronews.com/2018/03/21/this-is-the-world-s-most-complex-border-situation", name: "Euronews, This is the world's most complex border situation (2018)" },
  bu: { id: "smith-baarle", url: "https://ontology.buffalo.edu/smith/baarle.htm", name: "Barry Smith, University at Buffalo, Baarle-Nassau and Baarle-Hertog" },
  wi: { id: "wiki-baarle-hertog", url: "https://en.wikipedia.org/wiki/Baarle-Hertog", api: "Baarle-Hertog" },
};
const ba = mk(BA_SRC);
const BA_CLAIMS = [
  ba("A1", "There are 22 Belgian enclaves inside the Netherlands.", ["bt", "22 tiny Belgian enclaves are located within the Netherlands"], ["eu", "The Belgium town is made up of 22 enclaves"], ["wi", "there are 22 Belgian exclaves fully within the Netherlands"]),
  ba("A2", "Seven Dutch enclaves sit inside the Belgian enclaves.", ["bt", "seven Dutch enclaves sitting inside the Belgian enclaves"], ["wi", "There are also seven Dutch enclaves within the Belgian exclaves"]),
  ba("A3", "The split goes back to medieval arrangements around 1198 between the Lord of Breda and the Duke of Brabant.", ["bu", "were thus created around 1198"], ["wi", "between the Lords of Breda and the Dukes of Brabant"]),
  ba("A4", "The Treaty of Maastricht of 1843 delimited the boundary between the Netherlands and Belgium.", ["bu", "The Treaty of Maastricht of 1843 delimited the boundary between the Netherlands and Belgium"]),
  ba("A5", "The border runs through people's living rooms and through front doors.", ["eu", "and even straight through people"], ["bt", "runs straight through the front door"]),
  ba("A6", "Each house is deemed to pay taxes in the country where its front door is located.", ["bu", "As each house is deemed to pay taxes in the country where its front door is located"]),
];
const BA_TOWN = GEO_BA.coords["Baarle-Hertog"];
const BA_BIG = (() => { const p = [...GEO_BA.belgianExclaves.geometry.coordinates].sort((a, b) => b[0].length - a[0].length)[0][0]; return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; })();
const BA_ALL = [BA_TOWN[0] - 0.004, BA_TOWN[1] - 0.004];
const BA_FILLS = (o = 0.5) => [{ k: "fill", geo: "baarleBE", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 }, { k: "fill", geo: "baarleNL", color: C.water, outline: C.guide, opacity: Math.min(0.75, o + 0.2), keep: true, t: 0.4 }];
const BA_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This red patch is Belgium, completely surrounded by the Netherlands, and it's one of twenty-two.", ["A1"]), V("This red patch is Belgium, surrounded by the Netherlands, and there are twenty-two of them.", ["A1"])] },
  { id: "holes", scene: 1, variants: [V("Those blue holes inside them are the Netherlands again, seven Dutch pieces sitting inside the Belgian ones.", ["A2"]), V("And the blue holes inside them are Dutch again, seven of them.", ["A2"])] },
  { id: "why", scene: 2, variants: [V("It started with medieval land deals between local lords, around the year 1198.", ["A3"]), V("It goes back to medieval land deals around 1198.", ["A3"])] },
  { id: "treaty", scene: 3, variants: [V("When a treaty finally drew the border in 1843, it kept the whole patchwork.", ["A4"]), V("An 1843 treaty finally drew the border, patchwork and all.", ["A4"])] },
  { id: "houses", scene: 4, variants: [V("Today the line runs through living rooms, and even through front doors.", ["A5"])] },
  { id: "end", scene: 5, variants: [V("So each house pays its taxes to whichever country its front door is in.", ["A6"]), V("Each house pays taxes where its front door is.", ["A6"])] },
];
const BA_SCENES = [
  { kind: "hook", objective: "Close on the largest Belgian enclave: red Belgium with blue Dutch holes inside", background: "satellite imagery", cam: { at: BA_BIG, z: 14.4 },
    overlays: [...BA_FILLS(0.5), L(BA_BIG, "Belgium", "zone", 0.4, -40), L([BA_BIG[0] + 0.012, BA_BIG[1] + 0.008], "Netherlands", "country", 1.0)] },
  { kind: "holes", objective: "Pull out to all 22 Belgian pieces with the Dutch holes inside", background: "satellite imagery", cam: { at: BA_ALL, z: 13.1 },
    overlays: [...BA_FILLS(0.5), L([BA_TOWN[0] + 0.02, BA_TOWN[1] - 0.03], "Netherlands", "country", 0.6), L(BA_BIG, "22 Belgian pieces", "zone", 0.9, -40)] },
  { kind: "why", objective: "Higher view of the town and the countryside around it", background: "satellite imagery", cam: { at: BA_ALL, z: 12.6 },
    overlays: [...BA_FILLS(0.45), L(BA_TOWN, "Land deals, around 1198", "zone", 0.5, -40)] },
  { kind: "treaty", objective: "The patchwork whole, with the treaty year", background: "satellite imagery", cam: { at: BA_TOWN, z: 13.6 },
    overlays: [...BA_FILLS(0.45), L(BA_TOWN, "Treaty of Maastricht, 1843", "zone", 0.5, -40)] },
  { kind: "houses", objective: "Tight on the town centre where the border crosses buildings", background: "satellite imagery", cam: { at: BA_TOWN, z: 15.2 },
    overlays: [...BA_FILLS(0.35)] },
  { kind: "end", objective: "Tighter still on the centre, the front-door rule", background: "satellite imagery", cam: { at: BA_TOWN, z: 15.6 },
    overlays: [...BA_FILLS(0.35), L(BA_TOWN, "Front door decides", "zone", 0.5, -50)] },
];
const BA_META = {
  title: "Why Belgium Is Scattered Inside the Netherlands",
  description: "Baarle-Hertog is made of 22 Belgian enclaves inside the Netherlands, with seven Dutch enclaves inside those. The patchwork goes back to medieval land deals; an 1843 treaty drew the border around it, and each house pays taxes where its front door is."
    + credits([BA_SRC.bt.url, BA_SRC.eu.url, BA_SRC.bu.url]) + "\nBoundaries: © OpenStreetMap contributors (ODbL).\n\n#Shorts #geography #maps #Belgium #HiddenPast",
  tags: ["Baarle-Hertog", "Baarle-Nassau", "enclave", "Belgium", "Netherlands", "border", "geography", "maps", "Hidden Past"],
};

// ---------------------------------------------------------------- Campione d'Italia
const CA_SRC = {
  eu: { id: "euronews-campione-2020", url: "https://www.euronews.com/2020/01/03/tiny-italian-enclave-in-switzerland-transferred-back-to-italy-and-the-eu-s-customs-union", name: "Euronews, Tiny Italian enclave in Switzerland transferred back to Italy and the EU's customs union (2020)" },
  hls: { id: "hls-campione", url: "https://hls-dhs-dss.ch/it/articles/007038/", name: "Historical Dictionary of Switzerland (HLS/DSS), Campione d'Italia, by Marco Dubini" },
  wi: { id: "wiki-campione", url: "https://en.wikipedia.org/wiki/Campione_d%27Italia", api: "Campione d'Italia" },
};
const ca = mk(CA_SRC);
const CA_CLAIMS = [
  ca("C1", "Campione d'Italia is an Italian enclave inside Switzerland, in the canton of Ticino.", ["eu", "a tiny Italian enclave located in Switzerland"], ["hls", "Enclave it. in territorio ticinese"], ["wi", "it is an enclave surrounded by the Swiss canton of Ticino"]),
  ca("C2", "It lies on the east shore of Lake Lugano, 10 km (about 6 miles) from Lugano.", ["hls", "situato sulla sponda orientale del lago di Lugano, a 10 km da Lugano"]),
  ca("C3", "In 777 Totone, a Lombard merchant, gave all his property there to the Milan monastery of Sant'Ambrogio.", ["hls", "entrò nella storia nel 777 quando Totone"], ["hls", "donò tutti i suoi beni al monastero milanese di S. Ambrogio"]),
  ca("C4", "Switzerland asked in vain, in 1800 and 1815, to annex Campione to Ticino.", ["hls", "La Svizzera chiese invano a più riprese l'annessione di C. al Ticino (1800, 1815)"]),
  ca("C5", "Its roughly 2,000 residents paid taxes in Italy, but shopping was mostly done in Swiss francs.", ["eu", "the roughly 2,000 residents paid their taxes in Italy"], ["eu", "shopping was mostly done in Swiss francs"]),
  ca("C6", "The casino, on which most of the local economy was based, went bankrupt.", ["eu", "the casino, on which most of the local economy was based, went bankrupt"]),
  ca("C7", "On 1 January 2020 it joined the EU's customs union.", ["eu", "the EU's customs union on January 1st"], ["eu", "setting 2020 as the date of transference"]),
];
const CA_C = (() => { const b = GEO_CA.campione_bbox; return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; })(), LANZO = GEO_CA.coords["Lanzo d'Intelvi"];
const CA_WIDE = [(CA_C[0] + LANZO[0]) / 2, (CA_C[1] + LANZO[1]) / 2];
const CA_FILL = (o = 0.5) => ({ k: "fill", geo: "campione", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 });
const CA_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This town is completely surrounded by Switzerland, but it's actually part of Italy.", ["C1"]), V("This town is surrounded by Switzerland, but it's part of Italy.", ["C1"])] },
  { id: "where", scene: 1, variants: [V("It sits on Lake Lugano, about six miles from the Swiss city of Lugano.", ["C2"]), V("It's on Lake Lugano, about six miles from Lugano.", ["C2"])] },
  { id: "777", scene: 2, variants: [V("Its story starts in 777, when its owner gave everything here to a monastery in Milan.", ["C3"]), V("In 777, its owner gave it all to a monastery in Milan.", ["C3"])] },
  { id: "swiss", scene: 3, variants: [V("Switzerland asked to annex it in 1800, and again in 1815, and got nowhere.", ["C4"]), V("Switzerland asked to annex it twice, and got nowhere.", ["C4"])] },
  { id: "money", scene: 4, variants: [V("So its roughly 2,000 residents paid taxes to Italy, but shopped in Swiss francs.", ["C5"]), V("Its 2,000 residents paid Italian taxes, but shopped in Swiss francs.", ["C5"])] },
  { id: "casino", scene: 5, optional: true, variants: [V("Its casino ran most of the local economy, until it went bankrupt.", ["C6"])] },
  { id: "end", scene: 6, variants: [V("Then on January 1st, 2020, it joined the EU's customs union, while still surrounded by Switzerland.", ["C7", "C1"]), V("In 2020 it joined the EU's customs union, still surrounded by Switzerland.", ["C7", "C1"])] },
];
const CA_SCENES = [
  { kind: "hook", objective: "Close on Campione filled red on the lake shore, Switzerland labelled around it", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.4 },
    overlays: [CA_FILL(0.5), L(CA_C, "Campione d'Italia, Italy", "zone", 0.3, -40), L([CA_C[0] + 0.02, CA_C[1] - 0.014], "Switzerland", "country", 0.9), L([CA_C[0] - 0.014, CA_C[1] + 0.02], "Switzerland", "country", 1.2)] },
  { kind: "where", objective: "Pull out over Lake Lugano", background: "satellite imagery", cam: { at: CA_WIDE, z: 11.6 },
    overlays: [CA_FILL(0.5), L([CA_C[0] - 0.02, CA_C[1] - 0.01], "Lake Lugano", "water", 0.4), L([CA_C[0] + 0.03, CA_C[1] + 0.04], "Switzerland", "country", 0.8)] },
  { kind: "777", objective: "Back down to the town with the year", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.6 },
    overlays: [CA_FILL(0.4), L(CA_C, "777: given to a monastery in Milan", "zone", 0.5, -40)] },
  { kind: "swiss", objective: "The town ringed by Switzerland, with the two refused requests", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.004], z: 13.0 },
    overlays: [CA_FILL(0.45), L(CA_C, "Swiss requests: 1800, 1815", "zone", 0.5, -40), L([CA_C[0] + 0.025, CA_C[1] + 0.02], "Switzerland", "country", 0.9)] },
  { kind: "money", objective: "The town with the population and currency", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.8 },
    overlays: [CA_FILL(0.35), L(CA_C, "About 2,000 people", "zone", 0.4, -40), L([CA_C[0], CA_C[1] - 0.004], "Taxes: Italy · Shopping: Swiss francs", "place", 1.4, 40)] },
  { kind: "casino", objective: "The lakefront with the casino label", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.004], z: 14.2 },
    overlays: [CA_FILL(0.35), L(CA_C, "Casino: bankrupt", "zone", 0.4, -40)] },
  { kind: "end", objective: "Pull back over the lake: Italy's piece inside Switzerland", background: "satellite imagery", cam: { at: CA_WIDE, z: 11.8 },
    overlays: [CA_FILL(0.5), L(CA_C, "EU customs union, 2020", "zone", 0.5, -40), L([CA_C[0] + 0.03, CA_C[1] + 0.04], "Switzerland", "country", 0.9), L([LANZO[0] + 0.03, LANZO[1] + 0.01], "Italy", "country", 1.2)] },
];
const CA_META = {
  title: "This Italian Town Is Surrounded by Switzerland",
  description: "Campione d'Italia is an Italian enclave on Lake Lugano, surrounded by Switzerland. Switzerland asked to annex it in 1800 and 1815 and was refused; its residents paid Italian taxes but shopped in Swiss francs, and in 2020 it joined the EU customs union."
    + credits([CA_SRC.hls.url, CA_SRC.eu.url]) + "\nBoundaries: © OpenStreetMap contributors (ODbL).\n\n#Shorts #geography #maps #Italy #HiddenPast",
  tags: ["Campione d'Italia", "enclave", "Italy", "Switzerland", "Lake Lugano", "border", "geography", "maps", "Hidden Past"],
};

// ---------------------------------------------------------------- Kleinwalsertal, Austria
const KW_SRC = {
  ai: { id: "austria-info-kleinwalsertal", url: "https://www.austria.info/en-gb/recommendations/365-days/kleinwalsertal/", name: "Austrian National Tourist Office (austria.info), Kleinwalsertal" },
  af: { id: "austria-forum-kleinwalsertal", url: "https://austria-forum.org/af/AEIOU/Kleines_Walsertal/Kleines_Walsertal_english", name: "Austria-Forum (TU Graz), AEIOU Austrian lexicon: Kleines Walsertal" },
  ap: { id: "austrian-philately-kleinwalsertal", url: "https://austrianphilately.com/postal-history/kleinwalsertal/", name: "Austrian Philately, The Postal History of Kleinwalsertal" },
  kw: { id: "kleinwalsertal-getting-there", url: "https://kleinwalsertal.com/en/Current-and-Service/Service/Getting-to-Kleinwalsertal", name: "Kleinwalsertal Tourism, Getting to Kleinwalsertal" },
  wi: { id: "wiki-kleinwalsertal", url: "https://en.wikipedia.org/wiki/Kleinwalsertal", api: "Kleinwalsertal" },
};
const kw = mk(KW_SRC);
const KW_CLAIMS = [
  kw("K1", "The Kleinwalsertal is part of Austria but can only be reached by road via Germany, through Oberstdorf in Bavaria.", ["ai", "can only be reached by road via Germany"], ["af", "only access by road via Oberstdorf in Bavaria"], ["wi", "It is accessible only via Oberstdorf, Germany, to the north"]),
  kw("K2", "From the rest of Vorarlberg the valley can be reached only on foot over high passes.", ["ap", "from Vorarlberg the valley can be reached only on foot over a few high passes"]),
  kw("K3", "Oberstdorf is 10 km (about 6 miles) away.", ["kw", "Oberstdorf in Allgäu is 10 km away"]),
  kw("K4", "The valley was settled by emigrants from the Valais in Switzerland, the Walser.", ["af", "settled by emigrants from the Valais, Switzerland"]),
  kw("K5", "From 1891 the valley was part of the German economic area, with the German mark as legal tender.", ["af", "has formed part of the German economic area (with the Deutschmark as legal tender) since 1891"], ["wi", "From 1891 until 1995, the Kleinwalsertal enjoyed a customs union with Germany"]),
  kw("K6", "The valley's three post offices have both an Austrian and a German postcode.", ["ap", "the three post offices of the valley have both an Austrian and a German postcode"]),
];
const MB = GEO_KW.coords["Mittelberg"], OB = GEO_KW.coords["Oberstdorf"], RZ = GEO_KW.coords["Riezlern"];
const KW_C = (() => { const b = GEO_KW.mittelberg_bbox; return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; })(), KW_WIDE = [(KW_C[0] + OB[0]) / 2, (KW_C[1] + OB[1]) / 2];
const KW_ROUTE = GEO_KW.route.coords, KW_MID = KW_ROUTE[Math.floor(KW_ROUTE.length / 2)];
const KW_FILL = (o = 0.5) => ({ k: "fill", geo: "mittelberg", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 });
const KW_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This valley is part of Austria, but the only road into it comes from Germany.", ["K1"]), V("This valley is in Austria, but you can only drive in from Germany.", ["K1"])] },
  { id: "foot", scene: 1, variants: [V("From the rest of Austria, you can only get here on foot, over high mountain passes.", ["K2"]), V("From Austria, you'd have to hike over the mountains.", ["K2"])] },
  { id: "road", scene: 2, variants: [V("Instead, the road runs north about six miles to the German town of Oberstdorf.", ["K1", "K3"]), V("The road runs six miles north to Oberstdorf, Germany.", ["K1", "K3"])] },
  { id: "walser", scene: 3, optional: true, variants: [V("It was settled by emigrants from Switzerland's Valais region, the Walser.", ["K4"])] },
  { id: "money", scene: 4, variants: [V("And from 1891, it was part of Germany's economy, with the German mark as its money.", ["K5"]), V("From 1891, it even used the German mark.", ["K5"])] },
  { id: "end", scene: 5, variants: [V("Even its post offices have two zip codes, one Austrian and one German.", ["K6"]), V("Its post offices have both an Austrian and a German zip code.", ["K6"])] },
];
const KW_SCENES = [
  { kind: "hook", objective: "Kleinwalsertal filled red in its ring of mountains; the road out drawn north to Oberstdorf", background: "satellite imagery", cam: { at: KW_WIDE, z: 12.0 },
    overlays: [KW_FILL(0.5), { k: "line", geo: "kleinwalsertalRoute", color: C.route, width: 7, d: 2.4, t: 0.6, arrow: true }, L(KW_C, "Kleinwalsertal, Austria", "zone", 0.3, -40), L(OB, "Germany", "country", 1.6, -40)] },
  { kind: "foot", objective: "Turn south over the mountains between the valley and the rest of Austria, terrain visible", background: "satellite imagery", cam: { at: [MB[0] - 0.02, MB[1] - 0.03], z: 11.8, pitch: 40 },
    overlays: [KW_FILL(0.4), L([MB[0] - 0.05, MB[1] - 0.06], "Rest of Austria", "country", 0.6), L([MB[0] - 0.02, MB[1] - 0.03], "Foot passes only", "place", 1.2)] },
  { kind: "road", objective: "Follow the computed road north to Oberstdorf", background: "satellite imagery", cam: { at: KW_WIDE, z: 11.7 },
    overlays: [KW_FILL(0.4), { k: "line", geo: "kleinwalsertalRoute", color: C.route, width: 7, d: 2.2, t: 0.2, arrow: true }, L(OB, "Oberstdorf, Germany", "place", 1.2, -36), L([KW_MID[0] + 0.03, KW_MID[1] + 0.01], "About 6 mi (10 km)", "place", 1.8)] },
  { kind: "walser", objective: "Back over the valley floor and its villages", background: "satellite imagery", cam: { at: KW_C, z: 12.4 },
    overlays: [KW_FILL(0.35), L(KW_C, "Settled by the Walser", "zone", 0.5, -40), L(RZ, "Riezlern", "place", 1.0, 30)] },
  { kind: "money", objective: "The valley with the 1891 label", background: "satellite imagery", cam: { at: MB, z: 12.2 },
    overlays: [KW_FILL(0.4), L(MB, "German mark, from 1891", "zone", 0.5, -40)] },
  { kind: "end", objective: "Pull back over the whole valley between Germany and Austria", background: "satellite imagery", cam: { at: KW_WIDE, z: 11.3 },
    overlays: [KW_FILL(0.45), L(KW_C, "Austrian and German zip codes", "zone", 0.4, -40), L([OB[0] + 0.02, OB[1] + 0.01], "Germany", "country", 0.8), L([MB[0] - 0.05, MB[1] - 0.04], "Austria", "country", 1.1)] },
];
const KW_META = {
  title: "The Austrian Valley With No Road to Austria",
  description: "The Kleinwalsertal is part of Austria, but its only road comes in from Germany, through Oberstdorf; from the rest of Austria it can be reached only on foot over high passes. From 1891 it used the German mark, and its post offices have both Austrian and German postcodes."
    + credits([KW_SRC.ai.url, KW_SRC.af.url, KW_SRC.ap.url, KW_SRC.kw.url]) + "\nBoundaries and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route. Terrain: Mapzen terrain tiles (open data).\n\n#Shorts #geography #maps #Austria #HiddenPast",
  tags: ["Kleinwalsertal", "Austria", "Germany", "Oberstdorf", "Vorarlberg", "exclave", "border", "geography", "maps", "Hidden Past"],
};

// ---------------------------------------------------------------- Poland, 1945
const PL_SRC = {
  ya: { id: "avalon-yalta-1945", url: "https://avalon.law.yale.edu/wwii/yalta.asp", name: "Yalta (Crimea) Conference protocol, February 1945, Avalon Project, Yale Law School" },
  po: { id: "ghdi-potsdam-1945", url: "https://germanhistorydocs.org/en/occupation-and-the-emergence-of-two-states-1945-1961/ghdi%3Adocument-2299", name: "Potsdam Agreement, August 2, 1945, German History in Documents and Images (GHI Washington)" },
  os: { id: "ossolineum-wroclaw", url: "https://www.ossolineum.pl/en/historia/ossolineum-is-reconstituted-in-wroclaw/", name: "Ossolineum (National Ossoliński Institute), Ossolineum is reconstituted in Wrocław" },
  rec: { id: "wiki-recovered-territories", url: "https://en.wikipedia.org/wiki/Recovered_Territories", api: "Recovered Territories" },
};
const pl = mk(PL_SRC);
const PL_CLAIMS = [
  pl("P1", "At Yalta the Allied leaders agreed that Poland's eastern frontier should follow the Curzon Line.", ["ya", "the eastern frontier of Poland should follow the Curzon Line"]),
  pl("P2", "They agreed Poland must receive substantial territory in the north and west; Poland was effectively moved westwards.", ["ya", "Poland must receive substantial accessions in territory in the north and west"], ["rec", "Poland was effectively moved westwards"]),
  pl("P3", "At the end of the war, Lwów (Lviv) became part of the Soviet Union.", ["os", "Lwów (Lviv) became part of the Soviet Union"]),
  pl("P4", "At Potsdam, the former German land east of a line from the Baltic just west of Swinemünde, along the Oder and the western Neisse to the Czechoslovak frontier, was put under Polish administration.", ["po", "a line running from the Baltic Sea immediately west of Swinemunde"], ["po", "along the western Neisse to the Czechoslovak frontier"], ["po", "shall be under the administration of the Polish State"]),
  pl("P5", "Wrocław was chosen as the new home of the Ossolineum, the Polish institute from Lwów.", ["os", "was chosen as the new location of the Ossolineum"]),
  pl("P6", "The final delimitation of Poland's western frontier was to await the peace settlement.", ["po", "the final delimitation of the western frontier of Poland should await the peace settlement"]),
];
const LVIV = GEO_PL.coords.Lviv, WRO = GEO_PL.coords["Wrocław"];
// Edge points read from the 1945 outline itself (OpenHistoricalMap), so the labels sit on the real borders: the eastern edge near 52°N (the Curzon Line border)
// and the western edge near 52°N (the Oder) and 51°N (the Neisse).
const PL45 = GEO_PL.poland1945.geometry.coordinates[0];
const edge = (lat, side) => PL45.filter((p) => Math.abs(p[1] - lat) < 0.15).reduce((m, p) => (side * p[0] > side * m[0] ? p : m), [side > 0 ? -999 : 999, lat]);
const PL_EAST = edge(52.0, 1), PL_ODER = edge(52.3, -1), PL_NEISSE = edge(51.0, -1);
const PL_WIDE = { at: [19.4, 52.0], z: 5.45 };
const PL_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This was Poland before World War Two, and this is Poland after it.", ["P2"]), V("This was Poland before the war, and this is Poland after.", ["P2"])] },
  { id: "moved", scene: 0, variants: [V("The whole country moved west.", ["P2"])] },
  { id: "yalta", scene: 1, variants: [V("At Yalta in 1945, the Allies agreed Poland's eastern border would follow the Curzon Line.", ["P1"]), V("At Yalta, the Allies moved its eastern border to the Curzon Line.", ["P1"])] },
  { id: "lost", scene: 2, variants: [V("Everything still orange went to the Soviet Union, including the city of Lwów.", ["P1", "P3"]), V("The orange part went to the Soviet Union, Lwów included.", ["P1", "P3"])] },
  { id: "gain", scene: 3, variants: [V("In return, Poland was promised land in the north and west.", ["P2"])] },
  { id: "potsdam", scene: 3, variants: [V("At Potsdam, that meant German land east of the Oder and Neisse rivers, from the Baltic down to Czechoslovakia.", ["P4"]), V("At Potsdam, that became German land east of the Oder and Neisse rivers.", ["P4"])] },
  { id: "library", scene: 4, optional: true, variants: [V("Lwów's great library, the Ossolineum, was moved here, to Wrocław.", ["P5"])] },
  { id: "end", scene: 5, variants: [V("And on paper, the new western border was only temporary, until a peace settlement.", ["P6"]), V("On paper, that western border was only temporary.", ["P6"])] },
];
const PL_SCENES = [
  { kind: "hook", objective: "Poland in 1938 fills ochre, then Poland of 1945 is laid over it, further west", background: "satellite imagery", cam: PL_WIDE,
    overlays: [{ k: "fill", geo: "poland1938", color: C.lost, outline: C.guide, opacity: 0.8, keep: true, t: 0.05 }, { k: "fill", geo: "poland1945", color: C.gained, outline: C.guide, opacity: 0.88, keep: true, t: 2.0 }, L([24.6, 51.2], "Poland 1938", "place", 0.4, -60), L([18.6, 52.2], "Poland 1945", "place", 2.3)] },
  { kind: "yalta", objective: "Move east to the new eastern border", background: "satellite imagery", cam: { at: [23.4, 52.0], z: 6.2 },
    overlays: [{ k: "point", at: PL_EAST, color: C.route, r: 12, pulse: true, t: 0.5 }, L(PL_EAST, "Curzon Line border", "place", 0.8, -50)] },
  { kind: "lost", objective: "Over the ochre strip in the east, down to Lwów", background: "satellite imagery", cam: { at: [24.4, 50.9], z: 6.0 },
    overlays: [L([26.0, 52.6], "To the Soviet Union", "place", 0.3), { k: "point", at: LVIV, color: C.route, r: 13, pulse: true, t: 1.2 }, L(LVIV, "Lwów", "country", 1.4, -60)] },
  { kind: "west", objective: "One long move west to the Oder and Neisse border", background: "satellite imagery", cam: { at: [16.0, 52.2], z: 5.9 },
    overlays: [{ k: "point", at: PL_ODER, color: C.route, r: 10, t: 1.0 }, L(PL_ODER, "Oder", "water", 1.2, -40, -40), { k: "point", at: PL_NEISSE, color: C.route, r: 10, t: 1.8 }, L(PL_NEISSE, "Neisse", "water", 2.0, 40, -40), L([13.0, 52.4], "Germany", "country", 1.4)] },
  { kind: "library", objective: "Down to Wrocław; the dotted line back to Lwów", background: "satellite imagery", cam: { at: [20.4, 50.6], z: 6.0 },
    overlays: [{ k: "line", coords: [LVIV, WRO], color: C.route, width: 9, dash: [2, 1.4], arrow: true, t: 0.3, d: 1.8 }, { k: "point", at: WRO, color: C.route, r: 13, pulse: true, t: 1.8 }, L(WRO, "Wrocław", "country", 2.0, -60), L(LVIV, "Lwów", "place", 0.4, 60)] },
  { kind: "end", objective: "Pull back to both countries; the western border marked temporary", background: "satellite imagery", cam: PL_WIDE,
    overlays: [L([18.6, 52.2], "Poland 1945", "place", 0.2), L(PL_ODER, "\"Await the peace settlement\"", "place", 1.0, -50, 60)] },
];
const PL_META = {
  title: "In 1945, the Allies Moved a Whole Country West",
  description: "At Yalta the Allies agreed Poland's eastern border would follow the Curzon Line and that Poland would get land in the north and west; at Potsdam that became German land east of the Oder and Neisse, under Polish administration until a peace settlement. Lwów went to the Soviet Union; its Ossolineum library moved to Wrocław."
    + credits([PL_SRC.ya.url, PL_SRC.po.url, PL_SRC.os.url]) + "\nBorders of 1938 and 1945: OpenHistoricalMap (CC0); coastline: Natural Earth (public domain).\n\n#Shorts #history #geography #Poland #HiddenPast",
  tags: ["Poland", "1945", "Yalta", "Potsdam", "Curzon Line", "Oder-Neisse", "Lwów", "Wrocław", "borders", "history", "Hidden Past"],
};

const base = { us: true, edgeVoice: VOICE, voiceStyle: STYLE };
const tag = (S) => `Sources: ${Object.values(S).filter((s) => !s.api).map((s) => s.name).join("; ")}.`;
export const US_STORIES = {
  "northwest-angle": { ...base, topic: "The Northwest Angle: a wrong map left part of Minnesota cut off behind Canada", sources: NWA_SRC, claims: NWA_CLAIMS, slots: NWA_SLOTS, scenes: NWA_SCENES, meta: NWA_META, locator: STORIES["northwest-angle"].locator, sourceTag: tag(NWA_SRC) },
  jungholz: { ...base, topic: "Jungholz: the Austrian village that touches Austria at one point", sources: JU_SRC, claims: JU_CLAIMS, slots: JU_SLOTS, scenes: JU_SCENES, meta: JU_META, locator: STORIES.jungholz.locator, sourceTag: tag(JU_SRC) },
  baarle: { ...base, topic: "Baarle: 22 pieces of Belgium inside the Netherlands", sources: BA_SRC, claims: BA_CLAIMS, slots: BA_SLOTS, scenes: BA_SCENES, meta: BA_META, locator: STORIES.baarle.locator, sourceTag: tag(BA_SRC) },
  campione: { ...base, topic: "Campione d'Italia: the Italian town surrounded by Switzerland", sources: CA_SRC, claims: CA_CLAIMS, slots: CA_SLOTS, scenes: CA_SCENES, meta: CA_META, locator: STORIES.campione.locator, sourceTag: tag(CA_SRC) },
  kleinwalsertal: { ...base, topic: "Kleinwalsertal: the Austrian valley with no road to Austria", sources: KW_SRC, claims: KW_CLAIMS, slots: KW_SLOTS, scenes: KW_SCENES, meta: KW_META, locator: STORIES.kleinwalsertal.locator, sourceTag: tag(KW_SRC) },
  "poland-moved": { ...base, topic: "How the Allies moved Poland west in 1945", sources: PL_SRC, claims: PL_CLAIMS, slots: PL_SLOTS, scenes: PL_SCENES, meta: PL_META, locator: STORIES["poland-moved"].locator, sourceTag: tag(PL_SRC) },
};
