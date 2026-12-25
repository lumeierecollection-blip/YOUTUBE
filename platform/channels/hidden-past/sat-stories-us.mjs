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
const STYLE = "Brisk, curious and conversational, like an American YouTube geography explainer pointing at a map, in a natural American English accent, brisk at about 185 words a minute, short natural pauses between sentences";
// A claim: its text, then [sourceKey, exact fragment] pairs. The first non-Wikipedia source is recorded as the claim's source.
const mk = (SRC) => (claim_id, text, ...pairs) => {
  const first = SRC[(pairs.find(([k]) => !SRC[k].api) || pairs[0])[0]];
  return { claim_id, claim: text, source_id: first.id, source_url: first.url, published: "2026-12-23", excerpt: pairs.map((p) => p[1]).join(" / "), confidence: "high", context: "", contradictory_evidence: [], editorial_status: "established_fact", musts: pairs.map(([from, t]) => ({ from, text: t })) };
};
const L = (at, text, kind, t, dy = 0, dx = 0, keep = false) => ({ k: "label", at, text, kind, t, dy, dx, keep });
const K = (o, w) => ({ ...o, w });   // appear when the narration says `w` (resolved from the voice track in sat-short-preview.mjs)
const credits = (list) => `\n\nSources: ${list.join(" ; ")}\nImagery: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0, contains modified Copernicus Sentinel data).`;

// ---------------------------------------------------------------- Northwest Angle, Minnesota
const NWA_SRC = {
  mn: { id: "mnopedia-northwest-angle", url: "https://www.mnhs.org/mnopedia/search/index/place/northwest-angle", name: "MNopedia (Minnesota Historical Society), Northwest Angle" },
  paris: { id: "avalon-treaty-of-paris-1783", url: "https://avalon.law.yale.edu/18th_century/paris.asp", name: "Treaty of Paris 1783, Avalon Project, Yale Law School" },
  conv: { id: "avalon-convention-of-1818", url: "https://avalon.law.yale.edu/19th_century/conv1818.asp", name: "Convention of 1818, Avalon Project, Yale Law School" },
  mpr: { id: "mpr-news-northwest-angle-2017", url: "https://mprnews.org/story/2017/03/02/border-crossing-woes-may-trip-tourists-resorts-in-mns-northwest-angle", name: "MPR News, Border crossing woes may trip tourists, resorts in Minnesota's Northwest Angle (2017)" },
  wi: { id: "wiki-northwest-angle", url: "https://en.wikipedia.org/wiki/Northwest_Angle", api: "Northwest Angle" },
};
const nw = mk(NWA_SRC);
const NWA_CLAIMS = [
  nw("N1", "The Northwest Angle is farther north than any other part of the contiguous United States.", ["mn", "farther north than any other part of the contiguous United States"]),
  nw("N2", "To drive to the Angle from the rest of Minnesota you go through Canada and back, entering Manitoba near Roseau and Warroad.", ["mpr", "go through Canada and back"], ["mpr", "enter Manitoba from Minnesota near Roseau and Warroad"]),
  nw("N3", "The negotiators relied on a map by John Mitchell.", ["mn", "They accepted map maker John Mitchell"]),
  nw("N4", "The 1783 Treaty of Paris ran the boundary through the Lake of the Woods to its most northwestern point, then due west to the Mississippi.", ["paris", "thence through the said lake to the most northwesternmost point thereof"], ["paris", "from thence on a due west course to the river Mississippi"]),
  nw("N5", "The map showed an egg-shaped Lake of the Woods with an obvious northwesternmost point.", ["mn", "depiction of an egg-shaped Lake of the Woods that had an obvious northwesternmost point"]),
  nw("N6", "The northernmost source of the Mississippi is south of the Lake of the Woods.", ["mn", "the northernmost source of the Mississippi was south of Lake of the Woods"]),
  nw("N7", "The Convention of 1818 ran the line due north or south from that point to the 49th parallel, then west along it; that shaped the Angle.", ["conv", "due North or South as the Case may be"], ["conv", "the Forty Ninth Parallel of North Latitude"], ["mn", "This treaty completed the shaping of the Northwest Angle diplomatically"]),
];
const NWA_NW = [GEO.angle_bbox[0], GEO.angle_bbox[3]];   // the Angle's northwest corner (OSM boundary), where the 1818 line starts
const NWA_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This piece of Minnesota is farther north than anywhere else in the lower 48, and the only road in runs through Canada.", ["N1", "N2"]), V("This piece of Minnesota is farther north than the rest of the lower 48, and you drive through Canada to get there.", ["N1", "N2"])] },
  { id: "treaty", scene: 1, variants: [V("In 1783, the peace treaty with Britain ran the border through this lake to its northwestern corner, then due west to the Mississippi.", ["N4"]), V("In 1783, a treaty sent the border to this lake's northwest corner, then due west to the Mississippi.", ["N4"])] },
  { id: "south", scene: 2, variants: [V("But the Mississippi starts south of here, so that line could never reach it.", ["N6"]), V("But the Mississippi starts south of here.", ["N6"])] },
  { id: "fix", scene: 3, variants: [V("So in 1818, they ran the border straight down from that corner to the 49th parallel instead.", ["N7"]), V("So in 1818, the border dropped straight down from that corner to the 49th parallel.", ["N7"])] },
  { id: "cut", scene: 4, optional: true, variants: [V("And that one short line cut this corner off from the rest of Minnesota.", ["N7"]), V("That short line cut this corner off.", ["N7"])] },
  { id: "end", scene: 5, variants: [V("So to drive here from the rest of Minnesota, you still have to go through Canada and back.", ["N2"]), V("Driving here still means going through Canada and back.", ["N2"])] },
];
// The road in, drawn as a schematic arrow (not a computed route): north from Warroad into Manitoba, then east into the Angle (MPR News: "go through Canada and back").
const NWA_ROAD = (t, d = 1.6) => ({ k: "line", coords: [[-95.32, 48.91], [-95.33, 49.12], [-95.153, 49.3], [-95.06, 49.345]], color: C.route, width: 7, dash: [2, 1.4], d, t, arrow: true, casing: false });
const NWA_PARALLEL = [[-97.4, 49.0], [-93.4, 49.0]];
const NWA_SCENES = [
  { kind: "hook", objective: "The Angle filled red north of the 49th parallel", background: "satellite imagery", cam: { at: [-94.95, 49.2], z: 9.6 },
    overlays: [{ k: "fill", geo: "angle", color: C.zone, outline: C.guide, opacity: 0.5, keep: true, t: 0.2 }, { k: "line", coords: NWA_PARALLEL, color: C.guide, width: 4, dash: [3, 2], d: 1.4, t: 0.5, casing: false },
      L([-94.95, 49.2], "Northwest Angle", "zone", 0.6), K(L([-95.2, 49.0], "49th parallel", "place", 1.4, 34), "north"), K(L([-95.1, 48.88], "Minnesota", "country", 1.2), "Minnesota"),
      K(NWA_ROAD(0.5), "road"), K(L([-95.6, 49.25], "Canada", "country", 1.0), "Canada")] },
  { kind: "treaty", objective: "The whole lake outlined; a line from its northwest corner runs due west", background: "satellite imagery", cam: { at: [-94.9, 49.25], z: 8.3 },
    overlays: [K({ k: "line", geo: "lakeRing", color: C.water, width: 4, d: 1.2, t: 0.2, casing: false }, "lake"), K(L([-94.55, 49.25], "Lake of the Woods", "water", 0.4), "lake"),
      K({ k: "point", at: NWA_NW, color: C.route, r: 12, pulse: true, t: 1.0 }, "corner"), K({ k: "line", coords: [NWA_NW, [NWA_NW[0] - 1.6, NWA_NW[1]]], color: C.route, width: 7, dash: [2, 1.4], d: 1.6, t: 1.6, arrow: true, casing: false }, "west"),
      K(L([NWA_NW[0] - 0.55, NWA_NW[1]], "1783: due west", "place", 2.2, -34), "west")] },
  { kind: "south", objective: "Pull south to Lake Itasca, the Mississippi's headwaters, well south of the lake", background: "satellite imagery", cam: { at: [-95.0, 47.85], z: 6.9 },
    overlays: [K({ k: "point", at: GEO.coords["Lake Itasca"], color: C.route, r: 12, pulse: true, t: 0.4 }, "Mississippi"), K(L(GEO.coords["Lake Itasca"], "Mississippi headwaters", "place", 0.6, 44), "starts"), { k: "line", coords: [NWA_NW, [NWA_NW[0] - 1.6, NWA_NW[1]]], color: C.route, width: 6, dash: [2, 1.4], d: 0.8, t: 0.2, casing: false }, L([-94.5, 49.1], "Lake of the Woods", "water", 0.8)] },
  { kind: "fix", objective: "The 1818 line drawn straight down from the corner to the 49th parallel, then west", background: "satellite imagery", cam: { at: [-95.3, 49.15], z: 8.8 },
    overlays: [K({ k: "line", coords: [NWA_NW, [NWA_NW[0], 49.0], [-97.4, 49.0]], color: C.zone, width: 8, d: 2.0, t: 0.3, keep: true }, "straight"), K(L([-95.9, 49.0], "49th parallel", "place", 1.4, 34), "49th"), L([-95.3, 49.5], "Canada", "country", 0.6), L([-95.6, 48.8], "Minnesota", "country", 0.9)] },
  { kind: "cut", objective: "The piece east of the line fills red: cut off", background: "satellite imagery", cam: { at: [-94.95, 49.2], z: 9.5 },
    overlays: [{ k: "fill", geo: "angle", color: C.zone, outline: C.guide, opacity: 0.55, keep: true, t: 0.1 }, L([-94.93, 49.2], "Cut off", "zone", 0.6), L([-94.5, 49.55], "Canada", "country", 0.4), L([-95.3, 48.85], "Minnesota", "country", 0.5)] },
  { kind: "end", objective: "Pull back: the Angle against Canada, the road in from the north", background: "satellite imagery", cam: { at: [-95.0, 49.3], z: 8.7 },
    overlays: [L([-94.95, 49.2], "Northwest Angle", "zone", 0.3), L([-95.5, 49.6], "Canada", "country", 0.4), L([-95.4, 48.85], "Minnesota", "country", 0.5), K(NWA_ROAD(0.6, 1.4), "through"), K(L([-95.5, 49.2], "Through Canada and back", "place", 1.2, -60), "through")] },
];
const NWA_META = {
  title: "Why You Drive Through Canada to Reach This Part of Minnesota",
  description: "The Northwest Angle is farther north than any other part of the lower 48, and the only road in runs through Canada. The 1783 treaty sent the border from the northwest corner of Lake of the Woods due west to the Mississippi, but the river starts farther south; the 1818 fix ran the line straight down to the 49th parallel and cut the Angle off."
    + credits([NWA_SRC.mn.url, NWA_SRC.paris.url, NWA_SRC.conv.url, NWA_SRC.mpr.url]) + "\nBoundaries: © OpenStreetMap contributors (ODbL). The road shown is a schematic arrow, not a surveyed route.\n\n#Shorts #geography #maps #Minnesota #HiddenPast",
  tags: ["Northwest Angle", "Minnesota", "Lake of the Woods", "border", "49th parallel", "Treaty of Paris 1783", "Convention of 1818", "maps", "geography", "Hidden Past"],
};

// ---------------------------------------------------------------- Jungholz, Austria
const JU_SRC = {
  tt: { id: "tannheimertal-jungholz", url: "https://www.tannheimertal.com/en/my-valley/villages/jungholz", name: "Tannheimer Tal Tourism, Jungholz" },
  he: { id: "hidden-europe-jungholz", url: "https://hiddeneurope.eu/divided-loyalties-jungholz", name: "hidden europe magazine, Divided loyalties: Jungholz" },
  wi: { id: "wiki-jungholz", url: "https://en.wikipedia.org/wiki/Jungholz", api: "Jungholz" },
};
const ju = mk(JU_SRC);
const JU_CLAIMS = [
  ju("J1", "Jungholz meets the rest of Austria at a single point, the summit of the Sorgschrofen.", ["he", "no connection with the rest of Austria"], ["wi", "connected to the rest of Austria by a single point"], ["wi", "at the summit of the mountain Sorgschrofen"]),
  ju("J2", "Jungholz is surrounded by the Allgau in Germany, so access is only via Germany.", ["tt", "surrounded by the Allg"], ["he", "no connection with the rest of Austria"], ["wi", "access is only possible via Germany"]),
  ju("J5", "About 300 people live in Jungholz (population 311), a piece of Tyrol surrounded by the Allgau.", ["tt", "Population: 311"], ["tt", "surrounded by the Allg"]),
  ju("J6", "Before the euro, Jungholz did most of its business in German marks.", ["he", "did most of its business in German marks"], ["wi", "used the Deutsche Mark instead of the Austrian schilling"]),
  ju("J7", "Jungholz has both German and Austrian postal codes.", ["he", "both German and Austrian postal codes"], ["wi", "Letters to Jungholz can be addressed with either a German or an Austrian postal code"]),
];
const JU = GEO_JU.coords["Jungholz"], SUMMIT = GEO_JU.coords["Sorgschrofen"], SCHW = GEO_JU.coords["Schattwald"];
const JU_ROUTE = GEO_JU.route.coords, JU_MID = JU_ROUTE[Math.floor(JU_ROUTE.length / 2)], JU_CENTRE = [(JU[0] + SCHW[0]) / 2, (JU[1] + SCHW[1]) / 2];
const JU_FILLS = (o = 0.5) => [{ k: "fill", geo: "jungholz", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 }, { k: "fill", geo: "schattwald", color: C.water, outline: C.guide, opacity: o * 0.6, keep: true, t: 0.2 }];
const JU_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This village in Austria only touches the rest of Austria at one single point, the top of this mountain.", ["J1"]), V("This Austrian village touches the rest of Austria at just one point, this mountaintop.", ["J1"])] },
  { id: "people", scene: 1, variants: [V("Only about 300 people live here.", ["J5"])] },
  { id: "mark", scene: 2, optional: true, variants: [V("Before the euro, the village did most of its business in German marks.", ["J6"])] },
  { id: "zip", scene: 3, variants: [V("It even has two zip codes, one German and one Austrian.", ["J7"]), V("It even has a German and an Austrian zip code.", ["J7"])] },
  { id: "road", scene: 4, variants: [V("And to reach the rest of their own country, every road out of the village runs through Germany.", ["J2"]), V("And every road home to Austria runs through Germany.", ["J2"])] },
];
const JU_SCENES = [
  { kind: "hook", objective: "Close on the Sorgschrofen summit: Jungholz (red) and the rest of Austria (blue) touching at one point", background: "satellite imagery", cam: { at: [SUMMIT[0], SUMMIT[1] + 0.004], z: 12.6 },
    overlays: [...JU_FILLS(0.5), L(JU, "Jungholz, Austria", "zone", 0.4, -40), K(L([SCHW[0], SCHW[1] + 0.012], "Rest of Austria", "zone", 1.2, 0), "rest"), K({ k: "point", at: SUMMIT, color: C.route, pulse: true, t: 0.6 }, "point"), K(L(SUMMIT, "Sorgschrofen summit", "place", 0.9, 44, -150), "mountain"), L([SUMMIT[0] + 0.045, SUMMIT[1] + 0.016], "Germany", "country", 1.6)] },
  { kind: "people", objective: "The village close up through a light tint, with its population", background: "satellite imagery", cam: { at: JU, z: 12.9 },
    overlays: [JU_FILLS(0.3)[0], K(L(JU, "About 300 people", "zone", 0.4, -60), "300"), L([JU[0] + 0.035, JU[1] - 0.012], "Germany", "country", 1.0)] },
  { kind: "mark", objective: "Closer on the village with the currency label", background: "satellite imagery", cam: { at: [JU[0] - 0.004, JU[1] + 0.003], z: 13.2 },
    overlays: [JU_FILLS(0.3)[0], K(L(JU, "Paid in German marks", "zone", 0.4, -60), "business")] },
  { kind: "zip", objective: "Pull back to Jungholz between Germany and Austria, with the two postal codes", background: "satellite imagery", cam: { at: [JU_CENTRE[0], JU_CENTRE[1] + 0.012], z: 11.9 },
    overlays: [...JU_FILLS(0.3), K(L(JU, "German and Austrian zip codes", "zone", 0.4, 70), "zip"), L([JU[0] + 0.015, JU[1] + 0.03], "Germany", "country", 0.8), L([SCHW[0] + 0.03, SCHW[1] - 0.02], "Austria", "country", 1.0)] },
  { kind: "road", objective: "The computed road from Jungholz to the rest of Austria drawn through Germany", background: "satellite imagery", cam: { at: [JU_CENTRE[0], JU_CENTRE[1] + 0.014], z: 11.7 },
    overlays: [...JU_FILLS(0.3), K({ k: "line", geo: "jungholzRoute", color: C.route, width: 7, d: 2.2, t: 0.2, arrow: true }, "road"), K(L([JU_MID[0] - 0.03, JU_MID[1]], "Through Germany", "place", 0.6), "road"), L([SCHW[0], SCHW[1] + 0.012], "Rest of Austria", "zone", 0.4)] },
];
const JU_META = {
  title: "This Village Touches Its Own Country at One Point",
  description: "Jungholz, in Austria's Tyrol, touches the rest of Austria at a single point, the summit of the Sorgschrofen, so the way out runs through Germany. About 300 people live there, and it has both German and Austrian postal codes."
    + credits([JU_SRC.he.url, JU_SRC.tt.url]) + "\nBoundaries and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route.\n\n#Shorts #geography #maps #Austria #HiddenPast",
  tags: ["Jungholz", "Austria", "Germany", "Tyrol", "Sorgschrofen", "border", "exclave", "geography", "maps", "Hidden Past"],
};

// ---------------------------------------------------------------- Baarle, Belgium and the Netherlands
const BA_SRC = {
  bt: { id: "brussels-times-baarle", url: "https://www.brusselstimes.com/art-culture/1987760/hidden-belgium-the-house-with-a-border-running-through-the-front-door/", name: "The Brussels Times, Hidden Belgium: the house with a border through the front door" },
  vb: { id: "visit-baarle-history", url: "https://www.visitbaarle.com/informatie/geschiedenis", name: "Visit Baarle (tourist office), Geschiedenis" },
  wi: { id: "wiki-baarle-hertog", url: "https://en.wikipedia.org/wiki/Baarle-Hertog", api: "Baarle-Hertog" },
};
const ba = mk(BA_SRC);
const BA_CLAIMS = [
  ba("A1", "There are 22 Belgian enclaves inside the Netherlands.", ["bt", "22 tiny Belgian enclaves are located within the Netherlands"], ["wi", "there are 22 Belgian exclaves fully within the Netherlands"]),
  ba("A2", "Seven Dutch enclaves sit inside the Belgian enclaves.", ["bt", "seven Dutch enclaves sitting inside the Belgian enclaves"], ["wi", "There are also seven Dutch enclaves within the Belgian exclaves"]),
  ba("A3", "The split goes back to 1198, when the lord of Breda sided with the Duke of Brabant; that seeded the enclaves.", ["vb", "kiest in 1198 de zijde van de hertog van Brabant"], ["vb", "bebouwde gronden houdt hij in eigen beheer"], ["vb", "kiem van de enclavesituatie"], ["wi", "land-swaps and sales between the Lords of Breda and the Dukes of Brabant"]),
  ba("A4", "The border between the Netherlands and Belgium was set in 1843, around the cluster of enclaves.", ["vb", "in 1843 de grens tussen Nederland en Belgi"], ["vb", "Daar bevond zich immers een cluster van enclaves"], ["vb", "Een gat in de grens"], ["wi", "the Treaty of Maastricht in 1843"]),
  ba("A5", "The border runs straight through a front door.", ["bt", "runs straight through the front door"]),
  ba("A6", "At one house there is a Belgian flag on one side of the door and a Dutch flag on the other.", ["bt", "a Belgian flag on one side of the door and a Dutch flag on the other"]),
];
const BA_TOWN = GEO_BA.coords["Baarle-Hertog"];
const BA_BIG = (() => { const p = [...GEO_BA.belgianExclaves.geometry.coordinates].sort((a, b) => b[0].length - a[0].length)[0][0]; return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; })();
const BA_ALL = [BA_TOWN[0] - 0.004, BA_TOWN[1] - 0.004];
const BA_FILLS = (o = 0.5) => [{ k: "fill", geo: "baarleBE", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 }, { k: "fill", geo: "baarleNL", color: C.water, outline: C.guide, opacity: Math.min(0.75, o + 0.2), keep: true, t: 0.4 }];
const BA_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This red patch is Belgium, completely surrounded by the Netherlands, and it's one of twenty-two.", ["A1"]), V("This red patch is Belgium, surrounded by the Netherlands, and there are twenty-two of them.", ["A1"])] },
  { id: "holes", scene: 1, variants: [V("Those blue holes inside them are the Netherlands again, seven Dutch pieces sitting inside the Belgian ones.", ["A2"]), V("And the blue holes inside them are Dutch again, seven of them.", ["A2"])] },
  { id: "why", scene: 2, variants: [V("It goes back to 1198, when a local lord and a duke began carving up the land between them.", ["A3"]), V("It goes back to 1198, when a lord and a duke split the land.", ["A3"])] },
  { id: "treaty", scene: 3, variants: [V("When the border was finally set in 1843, it simply skipped this cluster.", ["A4"]), V("In 1843 the new border skipped the whole patchwork.", ["A4"])] },
  { id: "end", scene: 4, variants: [V("At one house, there's a Belgian flag on one side of the door and a Dutch flag on the other.", ["A6"]), V("One door here has a Belgian flag on one side and a Dutch flag on the other.", ["A6"])] },
];
const BA_NL = (() => { const p = [...GEO_BA.dutchCounterEnclaves.geometry.coordinates].sort((a, b) => b[0].length - a[0].length)[0][0]; return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; })();
const BA_DUTCH = [BA_TOWN[0] + 0.02, BA_TOWN[1] - 0.03], BA_MAINLAND = [4.92, 51.385];   // open Dutch farmland south-east of the cluster; mainland Belgium (Weelde/Merksplas side)
const BA_SCENES = [
  { kind: "hook", objective: "Close on the largest Belgian enclave: red Belgium with blue Dutch holes inside", background: "satellite imagery", cam: { at: BA_BIG, z: 13.2 },
    overlays: [...BA_FILLS(0.35), L(BA_BIG, "Belgium", "zone", 0.4, -40), K(L(BA_DUTCH, "Netherlands", "country", 1.0), "Netherlands"), K(L(BA_BIG, "22 Belgian pieces", "zone", 2.0, -110), "twenty-two")] },
  { kind: "holes", objective: "Pull out to all 22 Belgian pieces with the Dutch holes inside", background: "satellite imagery", cam: { at: BA_ALL, z: 12.9 },
    overlays: [...BA_FILLS(0.35), K(L(BA_NL, "7 Dutch pieces inside", "place", 0.9, 120), "seven"), L(BA_BIG, "22 Belgian pieces", "zone", 0.1, -110)] },
  { kind: "why", objective: "Higher view of the town and the countryside around it", background: "satellite imagery", cam: { at: BA_ALL, z: 12.4 },
    overlays: [...BA_FILLS(0.35), K(L(BA_TOWN, "1198: land split up", "zone", 0.5, -40), "1198")] },
  { kind: "treaty", objective: "Pull south: mainland Belgium below, the cluster left out of the 1843 border", background: "satellite imagery", cam: { at: [BA_TOWN[0] - 0.01, BA_TOWN[1] - 0.03], z: 11.6 },
    overlays: [...BA_FILLS(0.35), K(L(BA_MAINLAND, "Belgium", "country", 0.4), "border"), K(L(BA_TOWN, "1843: the border skips it", "zone", 0.5, -40), "1843") ] },
  { kind: "end", objective: "Slide across the centre, the front-door rule", background: "satellite imagery", cam: { at: [BA_TOWN[0] + 0.004, BA_TOWN[1] + 0.002], z: 13.2 },
    overlays: [...BA_FILLS(0.3), K({ k: "point", at: BA_TOWN, color: C.route, r: 12, pulse: true, t: 0.3 }, "house"), K(L(BA_TOWN, "One door, two flags", "zone", 0.5, -50), "door")] },
];
const BA_META = {
  title: "Why Belgium Is Scattered Inside the Netherlands",
  description: "Baarle-Hertog is made of 22 Belgian enclaves inside the Netherlands, with seven Dutch enclaves inside those. The patchwork goes back to 1198, when the lord of Breda and the Duke of Brabant began dividing the land; when the border was set in 1843 it skipped the cluster. At one house there is a Belgian flag on one side of the door and a Dutch flag on the other."
    + credits([BA_SRC.vb.url, BA_SRC.bt.url]) + "\nBoundaries: © OpenStreetMap contributors (ODbL).\n\n#Shorts #geography #maps #Belgium #HiddenPast",
  tags: ["Baarle-Hertog", "Baarle-Nassau", "enclave", "Belgium", "Netherlands", "border", "geography", "maps", "Hidden Past"],
};

// ---------------------------------------------------------------- Campione d'Italia
const CA_SRC = {
  // The Local passed the claim check at 12:5x UTC on 2026-12-23 (run 51339135685), then refused GitHub Actions (403) twice; Malay Mail's copy of the
  // same AFP report refused too. Not worked around any further: rerun later.
  tl: { id: "the-local-campione-2019", url: "https://www.thelocal.it/20190526/high-stakes-for-enclave-as-europes-biggest-casino-goes-bust", name: "The Local Italy (AFP), High stakes for enclave as Europe's biggest casino goes bust (2019)" },
  gg: { id: "ggb-casino-campione-2022", url: "https://ggbmagazine.com/articles/casino-di-campione-reopens-with-novomatic-products/", name: "Global Gaming Business, Casino di Campione reopens (2022)" },
  lu: { id: "luxembourg-logistics-campione-2020", url: "https://logistics.public.lu/en/actualites/2020/campione-italia-waters-lake-lugano-eu-1-jan-2020.html", name: "Luxembourg government logistics portal, Campione d'Italia in the EU customs union (2020)" },
  wi: { id: "wiki-campione", url: "https://en.wikipedia.org/wiki/Campione_d%27Italia", api: "Campione d'Italia" },
};
const ca = mk(CA_SRC);
const CA_CLAIMS = [
  ca("C1", "Campione d'Italia is an Italian enclave inside Switzerland, in the canton of Ticino.", ["tl", "sovereign Italian territory inside southern Switzerland"], ["wi", "it is an enclave surrounded by the Swiss canton of Ticino"]),
  ca("C2", "It is a tiny Italian enclave on the shores of Lake Lugano.", ["tl", "a tiny Italian enclave on the shores of Switzerland's Lake Lugano"], ["wi", "Located on the shores of Lake Lugano"]),
  ca("C5", "Its roughly 2,000 inhabitants pay taxes to Italy, but almost everything else is Swiss, including the currency.", ["tl", "1,961 inhabitants"], ["tl", "Inhabitants pay taxes to Italy, but almost everything else is Swiss"], ["tl", "including the currency"]),
  ca("C6", "Its main source of income, a giant casino, went bankrupt and a court in Como ordered it to close.", ["tl", "its main source of income"], ["tl", "went bankrupt"], ["tl", "a local Italian court in Como ordered the casino to close"], ["gg", "the abrupt closure in 2018"]),
  ca("C7", "In May 2019 it was due to join the EU customs area the next year; on 1 January 2020 it formally became part of the EU customs territory.", ["tl", "Next year, the enclave is due to become part of the European Union customs area"], ["lu", "Since 1 January 2020"], ["lu", "included in the customs territory of the European Union"], ["wi", "on 1 January 2020"], ["wi", "it formally became part of the EU customs territory"]),
];
const CA_C = (() => { const b = GEO_CA.campione_bbox; return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; })(), LANZO = GEO_CA.coords["Lanzo d'Intelvi"];
const CA_WIDE = [(CA_C[0] + LANZO[0]) / 2, (CA_C[1] + LANZO[1]) / 2];
const CA_FILL = (o = 0.5) => ({ k: "fill", geo: "campione", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 });
const CA_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This town is completely surrounded by Switzerland, but it's actually part of Italy.", ["C1"]), V("This town is surrounded by Switzerland, but it's part of Italy.", ["C1"])] },
  { id: "where", scene: 1, variants: [V("It's a tiny Italian enclave on the shore of Lake Lugano.", ["C2"])] },
  { id: "money", scene: 2, variants: [V("Its roughly 2,000 residents pay taxes to Italy, but almost everything else is Swiss, even the money.", ["C5"]), V("Its 2,000 residents pay Italian taxes, but almost everything else is Swiss.", ["C5"])] },
  { id: "casino", scene: 3, variants: [V("Its main source of income was a giant casino, until it went bankrupt and shut in 2018.", ["C6"]), V("Its giant casino paid the bills, until it went bankrupt in 2018.", ["C6"])] },
  { id: "end", scene: 4, variants: [V("Then in 2020, it joined the EU's customs area, while still surrounded by Switzerland.", ["C7", "C1"]), V("In 2020 it joined the EU customs area, still inside Switzerland.", ["C7", "C1"])] },
];
const CA_SCENES = [
  { kind: "hook", objective: "Close on Campione filled red on the lake shore, Switzerland labelled around it", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.4 },
    overlays: [CA_FILL(0.35), L(CA_C, "Campione d'Italia, Italy", "zone", 0.3, -40), K(L([CA_C[0] + 0.02, CA_C[1] - 0.014], "Switzerland", "country", 0.9), "Switzerland"), L([CA_C[0] - 0.014, CA_C[1] + 0.02], "Switzerland", "country", 1.2)] },
  { kind: "where", objective: "Pull out over Lake Lugano", background: "satellite imagery", cam: { at: CA_WIDE, z: 11.6 },
    overlays: [CA_FILL(0.35), K(L([CA_C[0] - 0.035, CA_C[1] - 0.02], "Lake Lugano", "water", 0.4), "Lugano"), K(L(CA_C, "Tiny Italian enclave", "zone", 1.2, -40), "tiny"), L([CA_C[0] + 0.03, CA_C[1] + 0.04], "Switzerland", "country", 0.8)] },
  { kind: "money", objective: "The town with the population and currency", background: "satellite imagery", cam: { at: [CA_C[0], CA_C[1] + 0.006], z: 13.8 },
    overlays: [CA_FILL(0.3), K(L(CA_C, "About 2,000 people", "zone", 0.4, -40), "2000"), K(L([CA_C[0], CA_C[1] - 0.004], "Taxes: Italy · Money: Swiss", "place", 1.4, 40), "Swiss")] },
  { kind: "casino", objective: "Slide along the lakefront with the casino label", background: "satellite imagery", cam: { at: [CA_C[0] + 0.004, CA_C[1] - 0.002], z: 13.2 },
    overlays: [CA_FILL(0.3), K(L(CA_C, "Giant casino", "zone", 0.4, -40), "casino"), K(L([CA_C[0], CA_C[1] - 0.004], "Bankrupt, shut in 2018", "place", 1.4, 40), "bankrupt")] },
  { kind: "end", objective: "Pull back over the lake: Italy's piece inside Switzerland", background: "satellite imagery", cam: { at: CA_WIDE, z: 11.8 },
    overlays: [CA_FILL(0.35), K(L(CA_C, "EU customs area, 2020", "zone", 0.5, -40), "customs"), L([CA_C[0] + 0.03, CA_C[1] + 0.04], "Switzerland", "country", 0.9), L([LANZO[0] + 0.03, LANZO[1] + 0.01], "Italy", "country", 1.2)] },
];
const CA_META = {
  title: "This Italian Town Is Surrounded by Switzerland",
  description: "Campione d'Italia is an Italian enclave on Lake Lugano, surrounded by Switzerland. Its residents pay taxes to Italy but almost everything else is Swiss; its giant casino went bankrupt and shut in 2018 (it reopened in 2022), and in 2020 it joined the EU customs area."
    + credits([CA_SRC.tl.url, CA_SRC.lu.url, CA_SRC.gg.url, CA_SRC.wi.url]) + "\nBoundaries: © OpenStreetMap contributors (ODbL).\n\n#Shorts #geography #maps #Italy #HiddenPast",
  tags: ["Campione d'Italia", "enclave", "Italy", "Switzerland", "Lake Lugano", "border", "geography", "maps", "Hidden Past"],
};

// ---------------------------------------------------------------- Kleinwalsertal, Austria
const KW_SRC = {
  ai: { id: "austria-info-kleinwalsertal", url: "https://www.austria.info/en-gb/recommendations/365-days/kleinwalsertal/", name: "Austrian National Tourist Office (austria.info), Kleinwalsertal" },
  af: { id: "austria-forum-kleinwalsertal", url: "https://austria-forum.org/af/AEIOU/Kleines_Walsertal/Kleines_Walsertal_english", name: "Austria-Forum (TU Graz), AEIOU Austrian lexicon: Kleines Walsertal" },
  ap: { id: "austrian-philately-kleinwalsertal", url: "https://austrianphilately.com/postal-history/kleinwalsertal/", name: "Austrian Philately, The Postal History of Kleinwalsertal" },
  wi: { id: "wiki-kleinwalsertal", url: "https://en.wikipedia.org/wiki/Kleinwalsertal", api: "Kleinwalsertal" },
};
const kw = mk(KW_SRC);
const KW_CLAIMS = [
  kw("K1", "The Kleinwalsertal is part of Austria but can only be reached by road via Germany, through Oberstdorf in Bavaria.", ["ai", "can only be reached by road via Germany"], ["af", "only access by road via Oberstdorf in Bavaria"], ["wi", "It is accessible only via Oberstdorf, Germany, to the north"]),
  kw("K2", "From the rest of Vorarlberg the valley can be reached only on foot over high passes.", ["ap", "from Vorarlberg the valley can be reached only on foot over a few high passes"]),
  kw("K4", "The valley was settled by emigrants from the Valais in Switzerland, the Walser.", ["af", "settled by emigrants from the Valais, Switzerland"]),
  kw("K5", "From 1891 the valley was part of the German economic area, with the German mark as legal tender.", ["af", "has formed part of the German economic area (with the Deutschmark as legal tender) since 1891"], ["wi", "From 1891 until 1995, the Kleinwalsertal enjoyed a customs union with Germany"]),
  kw("K6", "The valley's three post offices have both an Austrian and a German postcode.", ["ap", "the three post offices of the valley have both an Austrian and a German postcode"]),
];
const MB = GEO_KW.coords["Mittelberg"], OB = GEO_KW.coords["Oberstdorf"], RZ = GEO_KW.coords["Riezlern"];
const KW_BB = GEO_KW.mittelberg_bbox, KW_C = [(KW_BB[0] + KW_BB[2]) / 2, (KW_BB[1] + KW_BB[3]) / 2], KW_WIDE = [(KW_C[0] + OB[0]) / 2, (KW_C[1] + OB[1]) / 2];
const KW_ROUTE = GEO_KW.route.coords, KW_MID = KW_ROUTE[Math.floor(KW_ROUTE.length / 2)];
const KW_FILL = (o = 0.5) => ({ k: "fill", geo: "mittelberg", color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 });
const KW_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This valley is part of Austria, but the only road into it comes from Germany, through Oberstdorf.", ["K1"]), V("This valley is in Austria, but you can only drive in from Germany.", ["K1"])] },
  { id: "foot", scene: 1, variants: [V("From the rest of Austria, you can only get here on foot, over high mountain passes.", ["K2"]), V("From Austria, you'd have to hike over the mountains.", ["K2"])] },
  { id: "walser", scene: 2, variants: [V("It was settled by emigrants from Switzerland's Valais region, the Walser.", ["K4"])] },
  { id: "money", scene: 3, variants: [V("And from 1891, it was part of Germany's economy, with the German mark as its money.", ["K5"]), V("From 1891, it even used the German mark.", ["K5"])] },
  { id: "end", scene: 4, variants: [V("Even its post offices have two zip codes, one Austrian and one German.", ["K6"]), V("Its post offices have both an Austrian and a German zip code.", ["K6"])] },
];
const KW_SCENES = [
  { kind: "hook", objective: "Kleinwalsertal through a light tint in its ring of mountains; the road out drawn north to Oberstdorf", background: "satellite imagery", cam: { at: KW_WIDE, z: 11.2 },
    overlays: [KW_FILL(0.35), L(KW_C, "Kleinwalsertal, Austria", "zone", 0.3, -40), K({ k: "line", geo: "kleinwalsertalRoute", color: C.route, width: 7, d: 2.4, t: 0.6, arrow: true }, "road"), K(L([KW_MID[0] + 0.04, KW_MID[1] + 0.01], "Germany", "country", 1.6), "Germany"), K(L(OB, "Oberstdorf", "place", 1.6, -36), "Oberstdorf")] },
  { kind: "foot", objective: "Turn south over the mountains between the valley and the rest of Austria, terrain visible", background: "satellite imagery", cam: { at: [KW_C[0] - 0.01, KW_C[1] - 0.02], z: 11.2, pitch: 30 },
    overlays: [KW_FILL(0.3), K(L([KW_BB[0] - 0.02, KW_BB[1] - 0.03], "Rest of Austria", "country", 0.6), "Austria"), K(L([KW_BB[0] + 0.01, KW_BB[1] + 0.005], "Foot passes only", "place", 1.2, 30), "foot")] },
  { kind: "walser", objective: "Down over the valley floor and its villages", background: "satellite imagery", cam: { at: [KW_C[0] + 0.01, KW_C[1] + 0.01], z: 11.8 },
    overlays: [KW_FILL(0.3), K(L(KW_C, "Settled by the Walser", "zone", 0.5, -40), "Walser"), K(L(RZ, "Riezlern", "place", 1.0, 30), "settled")] },
  { kind: "money", objective: "Pull north along the road to the German side: the valley in Germany's economic area from 1891", background: "satellite imagery", cam: { at: KW_WIDE, z: 11.0 },
    overlays: [KW_FILL(0.3), K({ k: "line", geo: "kleinwalsertalRoute", color: C.gained || C.route, width: 9, d: 1.2, t: 0.2 }, "1891"), K(L(KW_C, "1891: Germany's economic area", "zone", 0.5, -40), "1891"), K(L(OB, "German mark", "place", 1.4, -36), "mark")] },
  { kind: "end", objective: "Pull back over the whole valley between Germany and Austria", background: "satellite imagery", cam: { at: [KW_WIDE[0] - 0.02, KW_WIDE[1] - 0.01], z: 10.8 },
    overlays: [KW_FILL(0.35), K(L(KW_C, "Austrian and German zip codes", "zone", 0.4, -40), "zip"), L([OB[0] + 0.03, OB[1] + 0.03], "Germany", "country", 0.8), L([MB[0] - 0.07, MB[1] - 0.05], "Austria", "country", 1.1)] },
];
const KW_META = {
  title: "The Austrian Valley With No Road to Austria",
  description: "The Kleinwalsertal is part of Austria, but its only road comes in from Germany, through Oberstdorf; from the rest of Austria it can be reached only on foot over high passes. From 1891 it used the German mark, and its post offices have both Austrian and German postcodes."
    + credits([KW_SRC.ai.url, KW_SRC.af.url, KW_SRC.ap.url]) + "\nBoundaries and route: © OpenStreetMap contributors (ODbL); the road shown is a computed route. Terrain: Mapzen terrain tiles (open data).\n\n#Shorts #geography #maps #Austria #HiddenPast",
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
const PL_WIDE = { at: [20.6, 52.1], z: 5.0 };
const GEO_PLG = J("hp-geo-poland-gained.json");   // poland1945 minus poland1938 (built from hp-geo-poland.json with shapely)
const PL_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This was Poland before World War Two, and this is Poland after it.", ["P2"]), V("This was Poland before the war, and this is Poland after.", ["P2"])] },
  { id: "moved", scene: 0, variants: [V("The whole country moved west.", ["P2"])] },
  { id: "yalta", scene: 1, variants: [V("At Yalta in 1945, the Allies agreed Poland's eastern border would follow the Curzon Line.", ["P1"]), V("At Yalta, the Allies moved its eastern border to the Curzon Line.", ["P1"])] },
  { id: "lost", scene: 2, variants: [V("Everything still orange went to the Soviet Union, including the city of Lwów.", ["P1", "P3"]), V("The orange part went to the Soviet Union, Lwów included.", ["P1", "P3"])] },
  { id: "gain", scene: 3, variants: [V("To make up for it, Poland was promised land in the north and west.", ["P2"])] },
  { id: "potsdam", scene: 3, variants: [V("At Potsdam, that meant German land east of the Oder and Neisse rivers, from the Baltic down to Czechoslovakia.", ["P4"]), V("At Potsdam, that became German land east of the Oder and Neisse rivers.", ["P4"])] },
  { id: "library", scene: 4, optional: true, variants: [V("Lwów's great library, the Ossolineum, was moved here, to Wrocław.", ["P5"])] },
  { id: "end", scene: 5, variants: [V("And on paper, the new western border was only temporary, until a peace settlement.", ["P6"]), V("On paper, that western border was only temporary.", ["P6"])] },
];
const PL_SCENES = [
  { kind: "hook", objective: "Poland in 1938 fills ochre, then Poland of 1945 is laid over it, further west", background: "satellite imagery", cam: PL_WIDE,
    overlays: [{ k: "fill", geo: "poland1938", color: C.lost, outline: C.guide, opacity: 0.5, keep: true, t: 0.05 }, K({ k: "fill", geo: "poland1945", color: C.gained, outline: C.guide, opacity: 0.55, keep: true, t: 2.0 }, "after"), L([25.4, 52.6], "Poland 1938", "place", 0.4, -60), K(L([17.4, 51.4], "Poland 1945", "place", 2.3, 40), "after")] },
  { kind: "yalta", objective: "Move east to the new eastern border", background: "satellite imagery", cam: { at: [23.0, 51.9], z: 5.8 },
    overlays: [K({ k: "point", at: PL_EAST, color: C.route, r: 12, pulse: true, t: 0.5 }, "eastern"), K(L(PL_EAST, "Curzon Line border", "place", 0.8, -50), "Curzon")] },
  { kind: "lost", objective: "Over the ochre strip in the east, down to Lwów", background: "satellite imagery", cam: { at: [24.2, 51.0], z: 5.6 },
    overlays: [K(L([26.0, 52.6], "To the Soviet Union", "place", 0.3), "Soviet"), K({ k: "point", at: LVIV, color: C.route, r: 13, pulse: true, t: 1.2 }, "Lwów"), K(L(LVIV, "Lwów", "country", 1.4, -60), "Lwów")] },
  { kind: "west", objective: "One long move west; the land gained from Germany fills its own colour, then the Oder and Neisse border", background: "satellite imagery", cam: { at: [16.6, 52.7], z: 5.5 },
    overlays: [K({ k: "fill", geo: "polandGained", color: C.zone, outline: C.guide, opacity: 0.6, keep: true, t: 0.4 }, "north"), K(L([16.8, 53.6], "Gained from Germany", "zone", 0.6), "north"), K(L([11.6, 51.6], "Germany", "country", 1.4), "German"),
      K({ k: "point", at: PL_ODER, color: C.route, r: 10, t: 1.0 }, "Oder"), K(L(PL_ODER, "Oder", "water", 1.2, -10, 70), "Oder"), K({ k: "point", at: PL_NEISSE, color: C.route, r: 10, t: 1.8 }, "Neisse"), K(L(PL_NEISSE, "Neisse", "water", 2.0, 10, 80), "Neisse"), K(L([16.0, 54.6], "Baltic Sea", "water", 0.6), "Baltic")] },
  { kind: "library", objective: "Down to Wrocław; the dotted line back to Lwów", background: "satellite imagery", cam: { at: [20.4, 50.6], z: 6.0 },
    overlays: [K({ k: "line", coords: [LVIV, WRO], color: C.route, width: 9, dash: [2, 1.4], arrow: true, t: 0.3, d: 1.8 }, "moved"), K({ k: "point", at: WRO, color: C.route, r: 13, pulse: true, t: 1.8 }, "Wrocław"), K(L(WRO, "Wrocław", "country", 2.0, -60), "Wrocław"), L(LVIV, "Lwów", "place", 0.4, 60)] },
  { kind: "end", objective: "Pull back to both countries; the western border marked temporary", background: "satellite imagery", cam: PL_WIDE,
    overlays: [L([20.6, 52.4], "Poland 1945", "place", 0.2, -60), K(L([PL_ODER[0] + 0.4, PL_ODER[1] - 1.0], "Temporary border", "place", 1.0, 0, 0), "temporary")] },
];
const PL_META = {
  title: "In 1945, the Allies Moved a Whole Country West",
  description: "At Yalta the Allies agreed Poland's eastern border would follow the Curzon Line and that Poland would get land in the north and west; at Potsdam that became German land east of the Oder and Neisse, under Polish administration until a peace settlement. Lwów went to the Soviet Union; its Ossolineum library moved to Wrocław."
    + credits([PL_SRC.ya.url, PL_SRC.po.url, PL_SRC.os.url]) + "\nBorders of 1938 and 1945: OpenHistoricalMap (CC0); coastline: Natural Earth (public domain).\n\n#Shorts #history #geography #Poland #HiddenPast",
  tags: ["Poland", "1945", "Yalta", "Potsdam", "Curzon Line", "Oder-Neisse", "Lwów", "Wrocław", "borders", "history", "Hidden Past"],
};


// ---------------------------------------------------------------- Hotel Arbez, La Cure (France / Switzerland). Daily Short, 2026-12-25.
// Picked from the most-watched niche Shorts of the last 7 days (YouTube search, US, run 51706653660): "This Hotel Is in Two Countries", about 530,000 views in 3 days.
// Built for the channel's measured weak spot: on every Short with data the steepest loss is seconds 3 to 8, so second 3 shows the proof (bed and bathroom) and the history waits.
const GEO_AR = J("hp-geo-arbez.json");
const AR_SRC = {
  // Mental Floss's article on the hotel now answers 410 (gone), so it is not cited.
  // Amusing Planet refused the claim check from GitHub Actions (403), so it is not cited either.
  sw: { id: "swissinfo-hotel-arbez", url: "https://www.swissinfo.ch/eng/border-hotel-offers-a-taste-of-two-cultures/3968792", name: "swissinfo.ch (Swiss Broadcasting Corporation), Border hotel offers a taste of two cultures" },
  hp: { id: "huffpost-hotel-arbez", url: "https://www.huffingtonpost.com/entry/hotel-arbeze-sleep-in-two-countries-at-once_us_57991e3be4b0d3568f85cc20", name: "HuffPost, This Hotel Lets You Sleep in Two Different Countries at the Same Time" },
  fr: { id: "frommers-hotel-arbez", url: "https://www.frommers.com/blogs/passportable/this-hotel-is-in-two-countries-at-once/", name: "Frommer's, This Hotel Is in Two Countries at Once" },
  wi: { id: "wiki-hotel-arbez", url: "https://en.wikipedia.org/wiki/Hotel_Arbez", api: "Hotel Arbez" },
};
const ar = mk(AR_SRC);
const AR_CLAIMS = [
  ar("H1", "The bed in the hotel's honeymoon suite is split by the France-Switzerland border.", ["fr", "bed in the honeymoon suite is bisected by an international border"], ["sw", "the border runs right across the bed"], ["wi", "is bisected by the border, with half in France and half in Switzerland"]),
  ar("H2", "In another room you sleep in Switzerland but go to France to use the bathroom.", ["fr", "you sleep in Switzerland but have to go to France to use the bathroom"], ["sw", "the toilet is on one side of the border"]),
  ar("H3", "In 1862 France and Switzerland agreed to redraw the border (treaty signed December 1862). The hotel is in La Cure.", ["hp", "France and Switzerland came to an agreement in 1862 to redraw the border"], ["sw", "to redraw the border"], ["sw", "the Arbez Hotel in La Cure"], ["wi", "At the time of the signing of the treaty in December 1862"]),
  ar("H4", "Once a house existed it could not be demolished, so Ponthus built a store directly over where the new border was to be.", ["sw", "once the house existed, it could not be demolished"], ["hp", "built a store directly over where the new border was to be"], ["wi", "any already existing structure bisected by the border was to be left undisturbed"]),
  ar("H5", "In World War II German soldiers could not enter the neutral territory, and the only stairway to the second floor crossed into Switzerland halfway up.", ["hp", "only stairway to the second floor crossed into Switzerland halfway up"], ["hp", "German soldiers could not enter the neutral territory"], ["sw", "where the German troops were not allowed to go"], ["wi", "the Germans were not permitted to access any of the upper rooms"]),
  ar("H6", "The hotel became a hotbed of resistance activity in World War II; activists plotted above the heads of the occupiers.", ["sw", "became a hotbed of resistance activity during the Second World War"], ["fr", "literally plotted above the heads of Nazi occupiers"]),
];
const AR_H = GEO_AR.coords["Hotel Arbez"], AR_FR = [AR_H[0] - 0.016, AR_H[1] + 0.003], AR_CH = [AR_H[0] + 0.017, AR_H[1] - 0.003], GVA = GEO_AR.coords.Geneva;
const AR_BORDER = { k: "line", geo: "arbezBorder", color: C.zone, width: 7, d: 1.2, t: 0.2, keep: true, casing: false };
const AR_PIN = (t = 0.4) => ({ k: "point", at: AR_H, color: C.route, r: 13, pulse: true, t });
const AR_SLOTS = [
  { id: "hook", scene: 0, variants: [V("This hotel sits in two countries, and the border runs right through the honeymoon bed.", ["H1"]), V("This hotel is in two countries, and the border splits the honeymoon bed.", ["H1"])] },
  { id: "proof", scene: 1, variants: [V("In another room, you sleep in Switzerland but walk to France to use the bathroom.", ["H2"]), V("In one room, you sleep in Switzerland and use the bathroom in France.", ["H2"])] },
  { id: "why", scene: 2, variants: [V("In 1862, France and Switzerland agreed to redraw the border through this little town.", ["H3"]), V("In 1862, the two countries agreed to redraw the border here.", ["H3"])] },
  { id: "rush", scene: 3, variants: [V("A house already standing couldn't be torn down, so a local trader rushed to put up a store right where the new line would run.", ["H4"]), V("Standing houses couldn't be torn down, so a trader rushed to build on the new line.", ["H4"])] },
  { id: "war", scene: 4, variants: [V("In World War Two, German soldiers couldn't go upstairs, because the stairs crossed into neutral Switzerland.", ["H5"]), V("In World War Two, the stairs crossed into Switzerland, so German soldiers couldn't go up.", ["H5"])] },
  { id: "end", scene: 5, optional: true, variants: [V("So the Resistance hid upstairs, right above their heads.", ["H6"])] },
];
const AR_SCENES = [
  { kind: "hook", objective: "Close on La Cure: the border line drawn through the village, the hotel pinned, France and Switzerland either side", background: "satellite imagery", cam: { at: AR_H, z: 13.2 },
    overlays: [AR_BORDER, AR_PIN(0.3), L(AR_H, "Hotel Arbez", "zone", 0.5, -70), K(L(AR_FR, "France", "country", 1.0), "two"), K(L(AR_CH, "Switzerland", "country", 1.3), "countries"), K(L(AR_H, "Border through the bed", "place", 1.6, 70), "bed")] },
  { kind: "proof", objective: "Slide along the border at the hotel: sleep on the Swiss side, bathroom on the French side", background: "satellite imagery", cam: { at: [AR_H[0] + 0.003, AR_H[1] - 0.002], z: 13.2 },
    overlays: [AR_BORDER, AR_PIN(0.1), K(L(AR_CH, "Sleep: Switzerland", "place", 0.4, 60), "sleep"), K(L(AR_FR, "Bathroom: France", "place", 1.0, -60), "bathroom")] },
  { kind: "why", objective: "Pull out over the Jura and Lake Geneva: the border, La Cure pinned, Geneva for scale", background: "satellite imagery", cam: { at: [6.15, 46.38], z: 10.2 },
    overlays: [{ k: "line", geo: "arbezNeBorder", color: C.zone, width: 6, d: 1.4, t: 0.2, casing: false }, AR_PIN(0.3), K(L(AR_H, "La Cure, 1862", "zone", 0.6, -60), "1862"), L(GVA, "Geneva", "place", 0.8, 40), L([5.95, 46.30], "France", "country", 1.0), L([6.35, 46.47], "Switzerland", "country", 1.2), K(L(AR_H, "Border redrawn", "place", 1.6, 60), "redraw")] },
  { kind: "rush", objective: "Back down to the hotel on the line", background: "satellite imagery", cam: { at: AR_H, z: 13.2 },
    overlays: [AR_BORDER, AR_PIN(0.2), K(L(AR_H, "Standing houses stay", "place", 0.4, 70), "house"), K(L(AR_H, "Store built on the new line", "zone", 1.2, -70), "store")] },
  { kind: "war", objective: "Hold on the hotel: the upper floors on the Swiss side", background: "satellite imagery", cam: { at: [AR_H[0] - 0.003, AR_H[1] + 0.002], z: 13.2 },
    overlays: [AR_BORDER, AR_PIN(0.1), K(L(AR_H, "World War Two", "zone", 0.3, -70), "War"), K(L(AR_CH, "Stairs into Switzerland", "place", 1.0, 60), "stairs"), K(L(AR_FR, "German soldiers", "place", 1.4, -60), "German")] },
  { kind: "end", objective: "Slow pull back over the village and the border", background: "satellite imagery", cam: { at: [AR_H[0], AR_H[1] - 0.004], z: 12.6 },
    overlays: [AR_BORDER, AR_PIN(0.1), K(L(AR_H, "Resistance upstairs", "zone", 0.4, -70), "Resistance"), L(AR_FR, "France", "country", 0.2), L(AR_CH, "Switzerland", "country", 0.2)] },
];
const AR_META = {
  title: "The Hotel Where the Border Runs Through the Bed",
  description: "Hotel Arbez in La Cure sits on the border between France and Switzerland: the honeymoon bed is split between the two countries. In 1862 the two countries agreed to redraw the border, a trader built a store where the new line would run before the treaty took effect, and in World War II German soldiers couldn't go upstairs because the stairs crossed into Switzerland."
    + credits([AR_SRC.sw.url, AR_SRC.hp.url, AR_SRC.fr.url, AR_SRC.wi.url]) + "\nBoundaries: © OpenStreetMap contributors (ODbL); wide shot: Natural Earth (public domain).\n\n#Shorts #geography #maps #France #Switzerland #HiddenPast",
  tags: ["Hotel Arbez", "La Cure", "France", "Switzerland", "border", "World War II", "French Resistance", "geography", "maps", "Hidden Past"],
};

const base = { us: true, edgeVoice: VOICE, voiceStyle: STYLE };
const tag = (S) => `Sources: ${Object.values(S).filter((s) => !s.api).map((s) => s.name).join("; ")}.`;
const capZoom = (scenes) => scenes.map((sc) => ({ ...sc, cam: { ...sc.cam, z: Math.min(sc.cam.z, 13.2) } }));
export const US_STORIES = {
  "northwest-angle": { ...base, topic: "The Northwest Angle: a wrong map left part of Minnesota cut off behind Canada", sources: NWA_SRC, claims: NWA_CLAIMS, slots: NWA_SLOTS, scenes: capZoom(NWA_SCENES), meta: NWA_META, locator: STORIES["northwest-angle"].locator, sourceTag: tag(NWA_SRC) },
  jungholz: { ...base, topic: "Jungholz: the Austrian village that touches Austria at one point", sources: JU_SRC, claims: JU_CLAIMS, slots: JU_SLOTS, scenes: capZoom(JU_SCENES), meta: JU_META, locator: STORIES.jungholz.locator, sourceTag: tag(JU_SRC) },
  baarle: { ...base, voiceStyle: STYLE.replace("about 185 words a minute", "about 155 words a minute"), topic: "Baarle: 22 pieces of Belgium inside the Netherlands", sources: BA_SRC, claims: BA_CLAIMS, slots: BA_SLOTS, scenes: capZoom(BA_SCENES), meta: BA_META, locator: STORIES.baarle.locator, sourceTag: tag(BA_SRC) },
  campione: { ...base, voiceStyle: STYLE.replace("about 185 words a minute", "about 165 words a minute"), topic: "Campione d'Italia: the Italian town surrounded by Switzerland", sources: CA_SRC, claims: CA_CLAIMS, slots: CA_SLOTS, scenes: capZoom(CA_SCENES), meta: CA_META, locator: STORIES.campione.locator, sourceTag: tag(CA_SRC) },
  kleinwalsertal: { ...base, topic: "Kleinwalsertal: the Austrian valley with no road to Austria", sources: KW_SRC, claims: KW_CLAIMS, slots: KW_SLOTS, scenes: capZoom(KW_SCENES), meta: KW_META, locator: STORIES.kleinwalsertal.locator, sourceTag: tag(KW_SRC) },
  arbez: { ...base, voiceStyle: STYLE.replace("about 185 words a minute", "about 165 words a minute"), geo: { arbezBorder: GEO_AR.border, arbezNeBorder: GEO_AR.neBorder }, topic: "Hotel Arbez: the hotel where the France-Switzerland border runs through the bed", sources: AR_SRC, claims: AR_CLAIMS, slots: AR_SLOTS, scenes: capZoom(AR_SCENES), meta: AR_META, locator: STORIES.campione.locator, sourceTag: tag(AR_SRC) },
  "poland-moved": { ...base, voiceStyle: STYLE.replace("about 185 words a minute", "about 165 words a minute"), geo: { polandGained: GEO_PLG.gained }, topic: "How the Allies moved Poland west in 1945", sources: PL_SRC, claims: PL_CLAIMS, slots: PL_SLOTS, scenes: capZoom(PL_SCENES), meta: PL_META, locator: STORIES["poland-moved"].locator, sourceTag: tag(PL_SRC) },
};
