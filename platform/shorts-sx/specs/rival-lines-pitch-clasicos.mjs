// Rival Lines pitch Short (claude/rl-pitch-shorts, 13 Dec 2026): "Two Clasicos, 11 goals from 5.04 xG" rebuilt so every scene is an
// animated 2D pitch (src/skills/remotion-render/channels/sx-pitch/compositions.jsx), not a text card. The 12-12 attempt (branch
// claude/ai-tested-short-88, specs/rival-lines-eleven-goals.mjs) was 100% text cards ("11", "5-0", "5.04", "Why?") and was rejected for it.
// Facts ONLY from data/rival-lines/clasicos-shots.json (fetched 2026-12-13 from raw.githubusercontent.com/statsbomb/open-data master,
// events 69299 and 69249; re-derived by docs/channel-studies/next-video/rival-lines/fetch_shots.py; totals cross-checked against the
// existing docs/channel-studies/next-video/rival-lines/stats.json computed independently by compute_stats.py - both agree exactly).
// LIMITS, stated in the script itself: xG is StatsBomb's model, not a measurement; two matches cannot show why Barcelona was this
// clinical. StatsBomb's logo (Media Pack) is not obtained, so attribution here is text only; monetised use needs owner confirmation
// (PACKAGE.md section 18, same as the original package). No club crests are drawn - only plain colour-and-initial discs, as rival.jsx's
// Flag/ClubDisc already does for any team other than a flag country - colours are Barcelona/Real Madrid's own brand colours, added to
// config/longform-v2.json's rival-lines.teams (never hard-coded in this spec file - CHECK-REGISTER.md SCR-13 / DEL-30).
export const KIND = "pitch";   // tells build-pitch.mjs / render-pitch.mjs which builder+renderer this spec needs (vs. the card-based SX ones)
export const STYLE = "pitch1";
export const VOICE_STYLE = "Say it like an upbeat, curious football analyst on a British-leaning explainer: brisk and clear, about 168 words a minute, light emphasis on club names, player names and every number. Never hyped, never slow.";
export const EDGE_VOICE = "en-GB-RyanNeural";   // Rival Lines' own long-form voice (render-episode.mjs VOICE["rival-lines"]), not the SX default US voice
// v2 (run 49164172605): v1 measured 32.7s of real narration against the 30s hard cap (edge-tts has no pace control - the per-match xG
// figures were cut, not just re-worded, to actually shorten what gets spoken; the combined totals, both scorelines and both named
// scorers are kept, since those are the strongest facts).
// v3 (owner, 2026-12-14: "the voice starts too late"): v2 opened with "Barcelona. Real Madrid." as two one-word sentences, and the first
// full sentence landed about 5 s in (audio-listen run 49224880872: first speech 5.53 s). The claim now comes in the first sentence.
export const SCRIPT = "Barcelona scored eleven goals in two Clasicos from chances worth about five. Camp Nou, twenty ten: five nil, David Villa twice. The Bernabeu, two thousand nine: six two, Messi twice. Across both matches: eleven goals from five point oh four expected goals. Real Madrid: two goals, from nought point eight. Two matches can't say why. Data: StatsBomb open data.";
export const SOURCES = {
  SB1: { title: "StatsBomb open data, event file 69299 (2010-11-29 Barcelona 5-0 Real Madrid, La Liga 2010/2011, Camp Nou)", url: "https://github.com/statsbomb/open-data/blob/master/data/events/69299.json", retrieved: "2026-12-13" },
  SB2: { title: "StatsBomb open data, event file 69249 (2009-05-02 Real Madrid 2-6 Barcelona, La Liga 2008/2009, Bernabeu)", url: "https://github.com/statsbomb/open-data/blob/master/data/events/69249.json", retrieved: "2026-12-13" },
};
// scene anchors: the exact script words that mark where each pitch scene starts (build-pitch.mjs finds these in the aligned transcript,
// the same anchor mechanism platform/shorts-sx/build.mjs uses for its SHOTS, reused here for scenes instead of cards).
// Camera v2 (orchestrator review of run 49166981570: "most frames show the whole pitch with the action packed in one small corner" -
// zoom tight on the box in every scene, hook included, instead of the old wide establishing shot (cx 60, zoom 0.92) that left most
// frames mostly empty grass. Both teams' shots sit between x~65-120 (checked in build-pitch.mjs's own log), so cx~95-98 with zoom
// ~1.9-2.2 keeps the whole cluster on screen, large.
export const SCENES = [
  { id: "hook", at: null, matchId: null, label: "TWO CLASICOS", cx: 98, cy: 40, zoom: 1.85 },
  { id: "m1", at: "Nou,", matchId: "69299", label: "CAMP NOU · 29 NOV 2010", cx: 95, cy: 38, zoom: 2.0 },
  { id: "m2", at: "Bernabeu,", matchId: "69249", label: "BERNABEU · 2 MAY 2009", cx: 97, cy: 42, zoom: 2.15 },
  { id: "payoff", at: "Across", matchId: "combined", label: "BOTH MATCHES COMBINED", cx: 96, cy: 40, zoom: 1.9 },
];
// the match 1 opening goal (earliest by minute), used as the hook's teaser dot (orchestrator: "the first frame must already show the
// hook - e.g. a goal shot dot landing, scoreline drawn on the pitch" instead of an empty pitch under a caption)
export const HOOK_TEASER = { matchId: "69299", player: "Xavier Hernández Creus", minute: 9 };
export const HOOK_SCORELINE = { line1: "5-0 · CAMP NOU 2010", line2: "6-2 · BERNABEU 2009" };
// named-goal anchors: a scorer's name in the script locks that exact shot's reveal frame to the word (others in that scene fill in
// evenly across the scene window, in minute order, which is the real reveal order either way)
export const PLAYER_ANCHORS = [
  { at: "Villa", matchId: "69299", player: "David Villa Sánchez" },
  { at: "Messi", matchId: "69249", player: "Lionel Andrés Messi Cuccittini" },
];
export const CREDIT = "Data: StatsBomb open data · events 69299, 69249";
