/**
 * World View satellite-map Short: the Svalbard Treaty.
 * Facts: ONLY the English Wikipedia article "Svalbard Treaty", re-fetched on every run; each claim carries the exact text the run must find in it before anything renders.
 * Geometry: data/geo/phase-b/wv-geo-svalbard.json (OpenStreetMap island outlines, Wikipedia settlement coordinates, a computed 370 km ring), built by scripts/phase-b/build-wv-geo-svalbard.mjs.
 * Limits stated on screen or in the package: one secondary source; the fishery ring is computed from the four big islands' outlines (the official zone is charted differently and also counts
 * Bjornoya and Hopen); Norway's and Russia's readings of Article 9 and of the fishery zone are attributed to each side, not decided.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const GEO = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/wv-geo-svalbard.json"), "utf8"));
export const PALETTE = JSON.parse(readFileSync(join(here, "../../../config/wv-geo-palette.json"), "utf8"));
const C = PALETTE.overlay;
const V = (text, claim_ids = []) => ({ text, claim_ids });
const NR = { allow_no_claim: true, editorial: "question to the viewer, not a factual claim" };
const SRC = { id: "wiki-svalbard-treaty", url: "https://en.wikipedia.org/wiki/Svalbard_Treaty", api: "Svalbard Treaty" };
const claim = (id, text, status, ...musts) => ({ claim_id: id, claim: text, source_id: SRC.id, source_url: SRC.url, published: "2026-12-04", excerpt: musts.join(" / "), confidence: "high", context: "", contradictory_evidence: [], editorial_status: status, musts: musts.map((t) => ({ from: "wi", text: t })) });

const LYB = GEO.coords.Longyearbyen, BAR = GEO.coords.Barentsburg, PYR = GEO.coords.Pyramiden;
const ALL = [19.4, 78.5];

const CLAIMS = [
  claim("W1", "The Svalbard Treaty recognises the sovereignty of Norway over the Arctic archipelago of Svalbard.", "established_fact", "recognises the sovereignty of Norway over the Arctic archipelago of Svalbard"),
  claim("W2", "The treaty was signed on 9 February 1920.", "established_fact", "The treaty was signed on 9 February 1920"),
  claim("W3", "All citizens and companies of every treaty nation may become residents and have access to Svalbard.", "established_fact", "All citizens and all companies of every nation under the treaty are allowed to become residents and to have access to Svalbard"),
  claim("W4", "Under the treaty the archipelago is an entirely visa-free zone.", "established_fact", "the archipelago is an entirely visa-free zone under the terms of the Svalbard Treaty"),
  claim("W5", "As of 2026 there are 49 parties to the treaty.", "established_fact", "As of 2026, there are 49 parties to the treaty"),
  claim("W6", "Russia has exercised the right of residency and has a presence at Barentsburg and Pyramiden.", "established_fact", "Russia has exercised this right of residency", "its presence at Barentsburg and Pyramiden"),
  claim("W7", "Article 9 prohibits naval bases and fortifications.", "established_fact", "Article 9 prohibits naval bases and fortifications"),
  claim("W8", "Norway interprets Article 9 as still permitting access by the Norwegian Armed Forces; certain other signatories, particularly Russia, dispute this interpretation.", "political_claim", "Norway interprets this provision as still permitting access to the territory by the Norwegian Armed Forces", "certain other signatory states, particularly Russia, dispute this interpretation"),
  claim("W9", "In 1977 Norway established a regulated fishery in a 200 nautical mile (370 km) zone around Svalbard.", "established_fact", "In 1977, Norway established a regulated fishery in a 200 nautical miles (370 km) zone around Svalbard"),
  claim("W10", "Norway argues the treaty's equal economic access applies only to the islands and their territorial waters; Russia considers the treaty to apply to the entire zone.", "political_claim", "apply only to the islands and their territorial waters", "consider the Spitsbergen Treaty to apply to the entire zone"),
];

const SLOTS = [
  { id: "hook", scene: 0, variants: [V("Norway governs this Arctic archipelago, yet it is a visa-free zone.", ["W1", "W4"]), V("Norway governs this archipelago, yet it is visa-free.", ["W1", "W4"])] },
  { id: "treaty", scene: 1, variants: [V("The Svalbard Treaty, signed in 1920, recognises Norwegian sovereignty here.", ["W1", "W2"]), V("A 1920 treaty recognises Norwegian sovereignty here.", ["W1", "W2"])] },
  { id: "rights", scene: 2, optional: true, variants: [V("Citizens and companies of every treaty nation may live and work here, and there are forty-nine parties.", ["W3", "W5"]), V("Citizens of every treaty nation may live here.", ["W3"])] },
  { id: "russia", scene: 3, optional: true, variants: [V("Russia uses that right, with a presence at Barentsburg and Pyramiden.", ["W6"]), V("Russia uses that right at Barentsburg and Pyramiden.", ["W6"])] },
  { id: "navy", scene: 4, optional: true, variants: [V("Article nine bans naval bases and fortifications.", ["W7"])] },
  { id: "readings", scene: 4, variants: [V("Norway reads that as still allowing its own forces, but Russia disputes that reading.", ["W8"]), V("Norway and Russia read that article differently.", ["W8"])] },
  { id: "waters", scene: 5, variants: [V("They also disagree about the waters around it: Norway limits the treaty to the islands and their territorial waters, while Russia applies it to the whole zone.", ["W9", "W10"]), V("They also disagree about the surrounding waters.", ["W10"])] },
  { id: "cta", scene: 6, ...NR, variants: [V("Should the treaty change?"), V("Should it change?")] },
];

const FILLS = (o = 0.5) => ["spitsbergen", "nordaustlandet", "edgeoya", "barentsoya"].map((g) => ({ k: "fill", geo: g, color: C.zone, outline: C.guide, opacity: o, keep: true, t: 0.1 }));
const SCENES = [
  { kind: "hook", objective: "The whole archipelago filled, named", background: "satellite imagery", cam: { at: ALL, z: 5.1 }, tag: "Svalbard: Norwegian, and visa-free",
    overlays: [...FILLS(0.45), { k: "label", at: [14.3, 79.2], text: "Svalbard", kind: "zone", t: 0.6, keep: false }] },
  { kind: "treaty", objective: "Same view, the 1920 figure and Norway named", background: "satellite imagery", cam: { at: ALL, z: 5.3 }, tag: "Treaty of 1920: Norwegian sovereignty",
    overlays: [...FILLS(0.45), { k: "label", at: LYB, text: "Norway", kind: "country", dy: -6, t: 0.5 }],
    stat: { color: C.zone, t: 0.5, rows: [{ value: "1920", label: "treaty signed, 9 February" }], source: "Source: Wikipedia, Svalbard Treaty" } },
  { kind: "rights", objective: "Closer on Longyearbyen, the 49 parties figure", background: "satellite imagery", cam: { at: LYB, z: 8.4 }, tag: "Residents of every treaty nation",
    overlays: [{ k: "point", at: LYB, color: C.route, r: 12, pulse: true, t: 0.3 }, { k: "label", at: LYB, text: "Longyearbyen", kind: "place", dy: -8, t: 0.4 }],
    stat: { color: C.zone, t: 0.6, rows: [{ value: "49", label: "parties to the treaty, 2026" }], source: "Source: Wikipedia, Svalbard Treaty" } },
  { kind: "russia", objective: "Barentsburg and Pyramiden marked beside Longyearbyen", background: "satellite imagery", cam: { at: [15.3, 78.38], z: 7.5 }, tag: "Russian presence: Barentsburg, Pyramiden",
    overlays: [{ k: "point", at: BAR, color: C.route, r: 11, pulse: true, t: 0.3 }, { k: "point", at: PYR, color: C.route, r: 11, pulse: true, t: 0.7 }, { k: "point", at: LYB, color: C.guide, r: 9, t: 0.2 },
      { k: "label", at: BAR, text: "Barentsburg", kind: "place", dy: -8, t: 0.4 }, { k: "label", at: PYR, text: "Pyramiden", kind: "place", dy: -8, t: 0.8 }, { k: "label", at: LYB, text: "Longyearbyen", kind: "place", dy: 30, t: 0.2 }] },
  { kind: "article9", objective: "Back to the whole archipelago, the two readings of Article 9 side by side", background: "satellite imagery", cam: { at: ALL, z: 5.2 }, tag: "Article 9: two readings",
    overlays: [...FILLS(0.4)],
    stat: { color: C.zone, t: 0.9, rows: [{ value: "Norway", label: "reads it as allowing its own forces" }, { value: "Russia", label: "disputes that reading" }], source: "Source: Wikipedia, Svalbard Treaty" } },
  { kind: "zone", objective: "Wide view, the 200 nautical mile ring drawn around the islands", background: "satellite imagery", cam: { at: [19.5, 79.6], z: 3.9 }, tag: "The waters: also contested",
    overlays: [...FILLS(0.55), { k: "line", geo: "zoneRing", color: C.guide, width: 5, dash: [3, 2], d: 2.2, t: 0.3, casing: false }, { k: "label", at: [19, 83.15], text: "200 nautical miles", kind: "water", t: 1.0 }],
    stat: { color: C.zone, t: 1.4, rows: [{ value: "Norway", label: "treaty covers the islands and their territorial waters" }, { value: "Russia", label: "treaty applies to the whole zone" }], source: "Source: Wikipedia, Svalbard Treaty" } },
  { kind: "close", objective: "Close on the archipelago and the question", background: "satellite imagery", cam: { at: ALL, z: 5.0 }, tag: "Should the treaty change?",
    overlays: [...FILLS(0.4)] },
];

const META = {
  title: "Why Norway's Arctic Archipelago Needs No Visa #Shorts",
  description: "Svalbard belongs to Norway under the 1920 Svalbard Treaty, yet the treaty gives citizens and companies of every party nation the right to live and work there, and the archipelago is visa-free. Russia keeps a presence at Barentsburg and Pyramiden. Norway and Russia read Article 9 and the waters around the islands differently; the film attributes each reading to its side and does not decide between them.\n\nSource: https://en.wikipedia.org/wiki/Svalbard_Treaty (secondary source; the treaty text itself was not consulted). The fishery ring on the map is computed as 370 km from the island outlines, not the official charted zone.\n\nImagery: Sentinel-2 by EOX (CC BY 4.0), (c) OpenStreetMap contributors (ODbL).\n\n#Shorts #geopolitics #Svalbard",
  tags: ["Svalbard", "Svalbard Treaty", "Spitsbergen", "Norway", "Russia", "Arctic", "geopolitics", "World View"],
};

export const STORY = {
  name: "svalbard", edgeVoice: "en-GB-SoniaNeural", formatPrefix: "world_view_satellite_short",
  voiceStyle: "Calm, neutral and precise, like a news analyst describing a map; short sentences, no long pauses",
  topic: "The Svalbard Treaty: Norwegian sovereignty, a visa-free archipelago, and two contested readings",
  sources: { wi: SRC }, claims: CLAIMS, slots: SLOTS, scenes: SCENES, meta: META,
  locator: { countries: GEO.countries, flagData: {}, bbox: [-6, 66, 48, 82.5], roles: { Norway: "home", Russia: "neighbor", Sweden: "other", Finland: "other" }, flags: [], labels: [{ text: "Norway", at: [14, 68.5] }, { text: "Russia", at: [38, 69.5] }], marker: LYB, place: "Svalbard, Arctic Ocean" },
  sourceTag: "Source: Wikipedia, Svalbard Treaty. Ring: computed 370 km from the island outlines, not the official chart.",
  geo: { spitsbergen: GEO.spitsbergen, nordaustlandet: GEO.nordaustlandet, edgeoya: GEO.edgeoya, barentsoya: GEO.barentsoya, zoneRing: GEO.zoneRing },
  palette: PALETTE,
};
