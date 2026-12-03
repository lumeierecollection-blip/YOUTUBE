// Rival Lines long-form, fresh cycle 3 Dec 2026: "Bayern Had 713 Passes. Leverkusen Won 3-0." (Bayer Leverkusen 3-0 Bayern Munich, Bundesliga, 10 Feb 2024).
// Production reference: Football Made Simple only (structure: a counted figure first, the question, tactical diagrams drawn on the pitch, one callout per scene, honest limits).
// Every number is counted from StatsBomb open data for match 3895232 (events, lineups, 360 freeze-frames) by platform/longform/rival/prepare.mjs ->
// data/longform/rival/leverkusen-bayern.json, plus the season record counted from the competition's match list (competition 9, season 281). Nothing else is a fact source.
// Limits, stated on screen where they apply: 360 frames carry no player identities (dots between events are linked by nearest position), average positions are
// on-ball positions, "passes per period" is a proxy for possession, and expected goals is StatsBomb's model, not a measurement. Only the match footage of the owner's
// choosing may ever be added.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";
import { vid } from "../autocut.mjs";

const d = JSON.parse(readFileSync(join(ROOT, "data/longform/rival/leverkusen-bayern.json"), "utf8"));
const L = "Bayer Leverkusen", B = "Bayern Munich", LS = d.stats[L], BS = d.stats[B];
const xi = (team) => d.xi.find((x) => x.team === team), [g1, g2, g3] = d.goals;
const FULL = { fx: 60, fy: 40, yaw: 0, tilt: 40, dist: 160, scale: 12.6, cx: 960, cy: 575 };
const att = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json"), "utf8"));
const PH = (id) => `lf2/rival-lines/${att[id].file}`, PC = (id) => `${att[id].author}, ${att[id].licence}, via Wikimedia Commons`;
const NOTE_SEQ = "positions at each event: StatsBomb 360 freeze-frames; movement between events interpolated; player links estimated";
const SHORT = { "Gustavo Adolfo Puerta Molano": "Puerta", "Eric Maxim Choupo-Moting": "Choupo-Moting" };
const late = d.quarters.find((q) => q.from === 75);
const last = (s) => SHORT[s] || s.split(" ").slice(-1)[0];

export const SOURCES = {
  SB: { title: "StatsBomb open data: Bayer Leverkusen v Bayern Munich, 10 Feb 2024, match 3895232 (events, lineups, 360)", url: "https://github.com/statsbomb/open-data", note: "Free for public use with attribution to StatsBomb (repository README, Terms & Conditions)" },
  SBM: { title: "StatsBomb open data: Bundesliga 2023/24 match list (competition 9, season 281): all 34 Bayer Leverkusen league matches with scores", url: "https://github.com/statsbomb/open-data/blob/master/data/matches/9/281.json" },
  CRESTS: { title: "Club crests via Wikimedia: FC Bayern Munich logo (2017), Commons, public domain (trademarked); Bayer 04 Leverkusen logo, English Wikipedia (non-free, shown to identify the club)", url: "https://commons.wikimedia.org/wiki/File:FC_Bayern_M%C3%BCnchen_logo_(2017).svg" },
  PHOTO: { title: "Licensed photographs via Wikimedia Commons (CC BY-SA): public/lf2/rival-lines/ATTRIBUTIONS.json", url: "https://commons.wikimedia.org/" },
};

export const EPISODE = {
  channel: "rival-lines", slug: "leverkusen-bayern", title: "Bayern Had 713 Passes. Leverkusen Won 3-0.", target_minutes: 5,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "R01", part: "cold open", ref: "N8PZt_9_adI 0:00: a counted number alone on black", src: ["SB"], frames: [8, 50],
      vo: "Seven hundred and thirteen passes. That is how many Bayern Munich played away at Leverkusen in February 2024. Leverkusen played four hundred and fifty-three. Leverkusen won three-nil.",
      scene: { type: "number", value: BS.passes, countFrom: 0, unit: "Bayern passes", sub: `Leverkusen: ${LS.passes} · 10 February 2024 · data: StatsBomb` } },
    { id: "R02", part: "cold open", ref: "oZaPKaIVIA0 / KC2Vgjw282s: crest scoreline card with the minute and scorers", src: ["SB", "CRESTS"], frames: [40],
      vo: "Bayer Leverkusen, coached by Xabi Alonso, beat Bayern Munich three-nil at the BayArena. Bayern had the ball. Leverkusen had the shots that mattered. Here is what the event data of that match shows.",
      scene: { type: "scorecard", home: L, away: B, crests: { home: "lf2/rival-lines/crest-bayer-leverkusen.svg", away: "lf2/rival-lines/crest-bayern-munich.svg" }, score: "3 – 0", minute: "FULL TIME", title: "Bundesliga", date: "MATCHDAY 21 · 10 FEBRUARY 2024 · BAYARENA", scorers: d.goals.map((g) => ({ team: L, text: `${last(g.scorer)} ${g.clock}` })) } },
    { id: "R03", part: "cold open", ref: "Football Made Simple cuts to a real picture between graphics; ours is a credited still", src: ["SBM", "PHOTO"], frames: [60],
      vo: "It was match twenty-one of Leverkusen's league season. Before kick-off they had played twenty, won sixteen, drawn four and lost none. This win made it seventeen wins in twenty-one.",
      scene: { type: "photo", image: PH("bayarena-2020"), credit: PC("bayarena-2020"), kicker: "BAYARENA · LEVERKUSEN", callout: "21 matches\nunbeaten" } },
    { id: "R04", part: "the set-up", ref: "Football Made Simple: formation dots on the dark pitch, both teams", src: ["SB"], frames: [120],
      vo: "Both teams started in the same shape: three centre-backs, two wing-backs, two attacking midfielders and one player up front. For Bayern that was Harry Kane. In the lineup data, Leverkusen's central attacker is Florian Wirtz.",
      scene: { type: "formation", cam: FULL, sides: [{ team: L, players: xi(L).players }, { team: B, players: xi(B).players, mirror: true }], labelAll: false, callout: "Both 3-4-2-1", note: "dots = average on-ball position, first half · Bayern shown attacking right to left" } },
    { id: "R05", part: "the set-up", ref: "Nx8h403Sj_s: player links drawn on the pitch; one callout", src: ["SB"], frames: [120],
      vo: "Bayern's busiest passing link in the first half was between two of their three centre-backs, Eric Dier and Dayot Upamecano: thirty-three completed passes. Those three centre-backs made two hundred and sixty-five of Bayern's seven hundred and thirteen passes in the match.",
      scene: { type: "network", cam: FULL, side: xi(B), pairs: d.network[B], callout: "Dier – Upamecano:\n33 passes" } },
    { id: "R06", part: "the set-up", ref: "Nx8h403Sj_s: the same drawing for the other team, for contrast", src: ["SB"], frames: [120],
      vo: "In the same half, Leverkusen's busiest links had twelve completed passes each, about a third of Bayern's busiest.",
      scene: { type: "network", cam: FULL, side: xi(L), pairs: d.network[L], callout: "Busiest link:\n12 passes, 1st half" } },
    { id: "R07", part: "the set-up", ref: "Football Made Simple: pressure shown as zones on the pitch", src: ["SB"], frames: [100],
      vo: "Without the ball, Leverkusen made two hundred and nineteen pressures to Bayern's one hundred and eighty-one. Seventy-five were in their own defensive third, ninety-one in the middle third and fifty-three in Bayern's half.",
      scene: { type: "press", cam: FULL, grid: d.pressGrid[L], team: L, callout: "219 pressures,\n53 high up" } },
    { id: "R08", part: "the first goal", ref: "Football Made Simple: the chance on the pitch with its quality", src: ["SB"], frames: [120],
      vo: "Seventeen minutes and thirty-five seconds in, Robert Andrich found Josip Stanišić, the right wing-back, and Stanišić shot and scored. The model rates that chance at point three three expected goals, the best chance either team had all match.",
      scene: { type: "shots", cam: FULL, shots: d.shots.filter((x) => x.minute <= 17), home: L, away: B, callout: "Stanišić 17:35\nxG 0.33" } },
    { id: "R09", part: "the second goal", ref: "Football Made Simple: the move animated, callout on the finish", src: ["SB"], frames: [120, 420],
      vo: "The second goal began with the goalkeeper. Lukáš Hrádecký passed to Tapsoba, then Wirtz, Stanišić, Adli and Tella were involved, and Tella and Grimaldo exchanged passes before Grimaldo shot. Seven Leverkusen players were involved, and from the goalkeeper's pass to the shot it took twenty seconds.",
      scene: { type: "sequence", seq: g2, teamName: L, oppName: B, cam: { ...FULL, scale: 19, tilt: 50, cy: 600 }, follow: 0.7, speed: 1.2, callout: "Keeper to finish:\n7 players, 20 s", calloutAt: 260, note: NOTE_SEQ } },
    { id: "R10", part: "the third goal", ref: "KC2Vgjw282s: substitution as a turning point", src: ["SB"], frames: [70],
      vo: "In the sixty-fourth minute Jeremie Frimpong came on for Nathan Tella. Leverkusen took three more shots after that, and all three were his: one off target, one saved onto the post, and one goal.",
      scene: { type: "sub", cam: FULL, minute: 64, team: L, off: "Tella", on: "Frimpong", fact: "Leverkusen's last three shots were all his: off target, saved onto the post, and a goal." } },
    { id: "R11", part: "the third goal", ref: "Football Made Simple: the move animated", src: ["SB"], frames: [180],
      vo: "In the ninety-fifth minute Tapsoba passed to Frimpong, who carried the ball, dribbled and shot. From that pass to the shot it took under eight seconds. The model rated that chance at point nought nought nine, less than one percent.",
      scene: { type: "sequence", seq: g3, teamName: L, oppName: B, cam: { ...FULL, scale: 22, tilt: 52, cy: 600 }, follow: 0.85, speed: 1, callout: "Under 8 seconds.\nxG 0.009", calloutAt: 120, note: NOTE_SEQ } },
    { id: "R12", part: "bayern's ball", ref: "Football Made Simple: half-by-half comparison", src: ["SB"], frames: [120],
      vo: "Bayern had far more of the ball late on. From the seventy-fifth minute to the end they played one hundred and forty-seven passes to Leverkusen's thirty-six. They took three shots in that time, worth about a tenth of a goal together.",
      scene: { type: "bars", home: L, away: B, title: "FROM THE 75TH MINUTE", rows: [{ label: "Passes", a: late[L], b: late[B] }, { label: "Shots", a: d.shots.filter((x) => x.team === L && x.minute >= 75).length, b: d.shots.filter((x) => x.team === B && x.minute >= 75).length }] } },
    { id: "R13", part: "bayern's ball", ref: "Football Made Simple: one player's contribution, isolated", src: ["SB"], frames: [120],
      vo: "Harry Kane, Bayern's striker, completed fifteen ball receipts all match and took one shot. It was blocked, in the seventy-eighth minute, and was worth three hundredths of a goal.",
      scene: { type: "shots", cam: FULL, shots: d.shots.filter((x) => x.player.includes("Kane")), home: L, away: B, callout: "Kane: 1 shot\nxG 0.03" } },
    { id: "R14", part: "the numbers", ref: "Football Made Simple shot maps: circle size = chance quality", src: ["SB"], frames: [120],
      vo: `Over the match Leverkusen had fourteen shots and nine were on target. Bayern had nine shots and one on target: Noussair Mazraoui, in the twenty-sixth minute, worth three hundredths of a goal. Leverkusen's shots were worth one point oh three expected goals in total, Bayern's point six two.`,
      scene: { type: "shots", cam: FULL, shots: d.shots, home: L, away: B, callout: `${LS.shots} shots to ${BS.shots}` } },
    { id: "R15", part: "the numbers", ref: "Football Made Simple: head-to-head stat bars", src: ["SB"], frames: [120],
      vo: "Leverkusen had nine shots on target to Bayern's one, and one point oh three expected goals to point six two. Bayern completed more passes, six hundred and fifteen to three hundred and seventy-two, and more of them in the final third, a hundred and forty-six to eighty-one. Leverkusen made more pressures, two hundred and nineteen to a hundred and eighty-one. Passing volume was not the same as threat.",
      scene: { type: "bars", home: L, away: B, title: "THE MATCH IN NUMBERS", rows: [{ label: "Shots on target", a: LS.on_target, b: BS.on_target }, { label: "Expected goals (xG)", a: LS.xg, b: BS.xg, dec: 2 }, { label: "Completed passes", a: LS.passes_completed, b: BS.passes_completed }, { label: "Completed passes into the final third", a: LS.final_third_passes, b: BS.final_third_passes }, { label: "Pressures", a: LS.pressures, b: BS.pressures }] } },
    { id: "R16", part: "ending", ref: "Dki5tjN0rDE: a timeline spine with the turning points on it", src: ["SB"], frames: [100],
      vo: "Three goals, in the eighteenth, fiftieth and ninety-fifth minutes, and nine substitutions between the two teams.",
      scene: { type: "timeline", home: L, away: B, title: "The match, minute by minute", focus: 2, events: [
        ...d.goals.map((g) => ({ minute: g.minute, kind: "goal", team: g.team, text: `${last(g.scorer)} ${g.clock}` })),
        ...d.subs.map((s) => ({ minute: s.minute, kind: "sub", team: s.team, text: `${last(s.on)} on` }))].sort((a, b) => a.minute - b.minute) } },
    { id: "R17", part: "ending", ref: "Licensed photograph, credit on screen", src: ["SB", "SBM", "PHOTO"], frames: [60],
      vo: "Two honest limits. Expected goals is a model, and Leverkusen scored three from about one expected goal; the third came in stoppage time, when Bayern were making most of the passes. And this is one match, so it shows what happened that night, not how Leverkusen always play. What it does show is that seven hundred and thirteen passes did not become shots on target. Leverkusen finished the league season with twenty-eight wins and six draws, and no defeats in thirty-four matches.",
      scene: { type: "photo", image: PH("bayarena-inside"), credit: PC("bayarena-inside"), kicker: "28 WINS · 6 DRAWS · 0 DEFEATS", callout: "The ball is not\nthe threat" } },
  ],
  transitions: [
    { name: "tx1-number-to-score", a: "R01", b: "R02", kind: "push", dir: "up", dur: 14, aAt: 60, note: "number card pushed up by the scoreline" },
    { name: "tx2-sub-to-move", a: "R10", b: "R11", kind: "blurwhip", dir: "left", dur: 14, aAt: 80, note: "directional blur whip from the sub card into the move" },
  ],
  thumbs: [
    { name: "thumb1-passes", big: "713\nvs 453", small: "Bayern lost 3-0", seq: g2, teamName: L, oppName: B, at: 18, cam: { ...FULL, fx: 78, scale: 19, tilt: 50, cx: 1300 } },
    { name: "thumb2-frimpong", big: "0.009", small: "xG of the 3rd goal", seq: g3, teamName: L, oppName: B, at: 6, cam: { ...FULL, fx: 90, scale: 21, tilt: 50, cx: 1300 } },
  ],
};

// Broadcast cut-ins (Bundesliga official highlights, fetched at render time by platform/longform/stills/fetch-episode-footage.mjs, never committed).
// Used transformatively: 2.5-3.6 s under our own data, diagrams and commentary, and only where the narration is about that moment.
// at = seconds into the beat (beat length estimated at 2.45 words/s); ss = where in the clip to start.
const CUT = {
  R01: [{ at: 7.5, dur: 2.6, id: "lb-play1", ss: 1.0 }],
  R03: [{ at: 6.5, dur: 2.6, id: "lb-play2", ss: 1.0 }],
  R07: [{ at: 8.5, dur: 2.6, id: "lb-play3", ss: 2.0 }],
  R08: [{ at: 7.5, dur: 3.4, id: "lb-g1", ss: 4.5 }],
  R09: [{ at: 14.0, dur: 3.6, id: "lb-g2", ss: 3.8 }],
  R11: [{ at: 11.0, dur: 3.6, id: "lb-g3", ss: 3.6 }],
  R12: [{ at: 9.5, dur: 2.6, id: "lb-celeb", ss: 1.0 }],
  R15: [{ at: 7.0, dur: 2.6, id: "lb-play1", ss: 4.0 }, { at: 19.0, dur: 2.6, id: "lb-play3", ss: 4.0 }],
  R17: [{ at: 16.0, dur: 3.0, id: "lb-end", ss: 1.0 }, { at: 26.0, dur: 2.6, id: "lb-celeb", ss: 3.5 }],
};
for (const b of EPISODE.beats) if (CUT[b.id]) b.scene.cutaways = CUT[b.id].map((c, i) => ({ at: c.at, dur: c.dur, video: vid(c.id), ss: c.ss, zoom: i % 2 ? [1.12, 1.0] : [1.0, 1.1], pos: "50% 50%", credit: "Match footage: Bundesliga / DFL highlights" }));
