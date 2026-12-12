// Rival Lines Short (pre-production build, 12 Dec 2026): "11 goals from 5.04 xG" — two Clásicos.
// Facts ONLY from docs/channel-studies/next-video/rival-lines/stats.json (computed by compute_stats.py from StatsBomb open data,
// matches 69299 = 2010-11-29 Barcelona 5-0 Real Madrid and 69249 = 2009-05-02 Real Madrid 2-6 Barcelona). No footage, photos, people or crests.
// LIMITS: xG is StatsBomb's model, not a measurement; two matches cannot show why. Event-file hashes were not pinned. StatsBomb's logo (Media Pack) is NOT obtained,
// so attribution is text only; monetised use needs owner confirmation (see PACKAGE.md section 18). Colours here are the SX renderer's, not ch-04's channels.json palette.
export const STYLE = "v3";
export const CALM = true, FILL = false;
export const VOICE_STYLE = "Say it like a calm, precise explainer: brisk and tight, about 180 words a minute, every number clear, no hype.";
export const ENTITIES = [];
export const CUTOUTS = [];
export const SCRIPT = "Eleven goals. Barcelona scored that many in two Clásicos. Their shots were worth five point oh four expected goals. Real Madrid scored two from shots worth point eight. Two matches can't say why. Data: StatsBomb.";
export const KEYS = {};
export const SOURCES = { R: { title: "StatsBomb open data, events 69299 and 69249, computed in docs/channel-studies/next-video/rival-lines/stats.json", url: "https://github.com/statsbomb/open-data", retrieved: "2026-12-12" } };
export const FOOTAGE_REQUIRE = null;
export const FOOTAGE = [];
export const PHOTOS = [];
export const CAPTURES = [];
export const TAG = null;
export const CTA = null;
export const SHOTS = [   // v2: v1 contact sheet showed "5–0 · 6–2" wrapping over its caption and both closing pages overflowing the frame
  { at: "Eleven", kind: "stat", value: "11", unit: "Barcelona goals, two Clásicos" },
  { at: "Barcelona", kind: "stat", value: "5–0", unit: "Barcelona v Real Madrid, 29 Nov 2010" },
  { at: "Clásicos.", kind: "stat", value: "6–2", unit: "Real Madrid v Barcelona, 2 May 2009" },
  { at: "Their", kind: "stat", value: "5.04", unit: "expected goals (StatsBomb model)" },
  { at: "Real", kind: "stat", value: "2", unit: "Real Madrid goals, from 0.80 xG" },
  { at: "matches", kind: "stat", value: "Why?", unit: "two matches can't say" },
  { at: "Data:", kind: "stat", value: "Data", unit: "StatsBomb open data" },
];
