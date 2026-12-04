// Rival Lines long-form, batch 2026-12: "Japan Had 1 Shot at Half-Time. They Beat Germany 2-1." (Germany 1-2 Japan, 2022 World Cup Group E, 23 Nov 2022, Khalifa International Stadium).
// Production reference: Football Made Simple only (structure: a counted figure first, the question, tactical diagrams drawn on the pitch, one callout per scene, honest limits).
// Every number is counted from StatsBomb open data for match 3857284 (events, lineups, 360 freeze-frames) by platform/longform/rival/prepare.mjs, line-depth.mjs (per-half passes and
// shots) and a per-half pass of the events (shots, expected goals, on target, pressures, shot periods) -> data/longform/rival/germany-japan.json. The context facts (date, stadium, scorers,
// coaches, that Doan and Asano were substitutes) come from the ESPN match report, SOURCES.ESPN. Nothing else is a fact source.
// Limits, stated on screen where they apply: 360 frames hold only players inside the broadcast camera view and carry no identities; average positions are on-ball positions; expected
// goals is StatsBomb's model; pass counts are a proxy for possession; the formation change is StatsBomb's Tactical Shift record, not a measurement we made. Minutes are the StatsBomb event
// clock (minute + 1), so Doan's goal shows as 75' where the ESPN match report lists 76'. No broadcast footage is used. The photographs and the two stand-view clips are openly licensed Wikimedia Commons files of this match (ids rl2-* in ATTRIBUTIONS.json); the clips do not show a verified exact moment, so the narration never claims one. Every other beat is a data
// diagram (see docs/batch-2026-12/rights-log.md).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";

const d = JSON.parse(readFileSync(join(ROOT, "data/longform/rival/germany-japan.json"), "utf8"));
const G = "Germany", J = "Japan", GS = d.stats[G], JS = d.stats[J], HS = d.halfStats;
const xi = (team) => d.xi.find((x) => x.team === team), [, gDoan, gAsano] = d.goals;
const FULL = { fx: 60, fy: 40, yaw: 0, tilt: 40, dist: 160, scale: 12.6, cx: 960, cy: 575 };
const att = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json"), "utf8"));
const PH = (id) => `lf2/rival-lines/${att[id].file}`, PC = (id) => att[id].credit_line || `${att[id].author}, ${att[id].licence}, via Wikimedia Commons`;
const NOTE_SEQ = "positions at each event: StatsBomb 360 freeze-frames; movement between events interpolated";
const last = (s) => s.split(" ").slice(-1)[0];
const lastSec = (o) => o.frames[o.frames.length - 1].t;
const spd = (o, vo) => Math.round((lastSec(o) / vo) * 100) / 100;
const sub45 = d.subs.find((s) => s.minute === 45);

export const SOURCES = {
  SB: { title: "StatsBomb open data: Germany v Japan, 23 Nov 2022, match 3857284 (events, lineups, 360)", url: "https://github.com/statsbomb/open-data", note: "Free for public use with attribution to StatsBomb (repository README, Terms & Conditions)" },
  ESPN: { title: "ESPN match report: Germany 1-2 Japan, 23 Nov 2022 (date, Khalifa International Stadium, scorers, coaches Hansi Flick and Hajime Moriyasu, Doan and Asano as substitutes; lists Doan's goal at 76')", url: "https://www.espn.com/soccer/report/_/gameId/633797" },
  PHOTO: { title: "Licensed photographs and stand-view clips of this match via Wikimedia Commons (CC BY 4.0 and CC BY-SA 4.0; authors, files and licences in public/lf2/rival-lines/ATTRIBUTIONS.json, ids rl2-*)", url: "https://commons.wikimedia.org/wiki/Category:2022_FIFA_World_Cup_Match_10,_Germany_v_Japan" },
};

export const EPISODE = {
  channel: "rival-lines", slug: "germany-japan", title: "Japan Had 1 Shot at Half-Time. They Beat Germany 2-1.", target_minutes: 6,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "R01", part: "cold open", ref: "N8PZt_9_adI 0:00: a counted number alone on black", src: ["SB"], frames: [8, 50],
      vo: `One. That is how many shots Japan took in the first half against Germany at the 2022 World Cup. It came in stoppage time, and it missed the target. Germany took fourteen. Japan won two-one.`,
      scene: { type: "number", value: 1, countFrom: 0, unit: "Japan shot in the first half", sub: `Germany: ${HS[G][1].shots} · 23 November 2022 · data: StatsBomb` } },
    { id: "R02", part: "cold open", ref: "oZaPKaIVIA0 / KC2Vgjw282s: scoreline card with the minute and scorers", src: ["SB", "ESPN"], frames: [40],
      vo: "Germany, coached by Hansi Flick, led from a penalty in the thirty-third minute. Japan, coached by Hajime Moriyasu, scored twice in the second half. Ritsu Doan and Takuma Asano, both substitutes, scored the goals. Here is what the event data of that match shows.",
      scene: { type: "scorecard", home: G, away: J, score: "1 – 2", minute: "FULL TIME", title: "Group E", date: "23 NOVEMBER 2022 · KHALIFA INTERNATIONAL STADIUM", scorers: [{ team: G, text: "Gündoğan 33' (pen)" }, { team: J, text: "Doan 75'" }, { team: J, text: "Asano 83'" }] } },
    { id: "R03", part: "cold open", ref: "Football Made Simple cuts to real match footage between graphics; ours is a credited stand-side clip of this match", src: ["ESPN", "PHOTO"], frames: [60],
      vo: "The match was played at the Khalifa International Stadium, in Doha. The clip is from the stand at this match, filmed for Mehr News. The first half and the second half look like two different matches, so we take them one at a time.",
      scene: { type: "photo", video: PH("rl2-germans-stand"), credit: PC("rl2-germans-stand"), kicker: "KHALIFA INTERNATIONAL STADIUM · GERMANY V JAPAN, 23 NOV 2022 · STAND VIEW", callout: "Two halves,\ntwo matches", pos: "50% 50%" } },
    { id: "R04", part: "the set-up", ref: "Football Made Simple: formation dots on the dark pitch, both teams", src: ["SB"], frames: [120],
      vo: "Both teams started in a four-two-three-one. Look at where the dots sit. Germany's outfield players averaged seventy of the pitch's hundred and twenty units from their own goal line, well into Japan's half. Japan's averaged fifty-one, in their own.",
      scene: { type: "formation", cam: FULL, sides: [{ team: G, players: xi(G).players }, { team: J, players: xi(J).players, mirror: true }], labelAll: false, callout: "Germany sits\nhigher up", note: "dots = average on-ball position, whole match · Japan shown attacking right to left" } },
    { id: "R05", part: "the first half", ref: "Football Made Simple shot maps: circle size = chance quality", src: ["SB"], frames: [120],
      vo: `The first half. Germany took ${HS[G][1].shots} shots and scored once, from the penalty. Japan took one shot, in stoppage time. Germany's fourteen shots were worth one point five seven expected goals, and the penalty alone was point seven eight. They played ${HS[G][1].passes} passes to Japan's ${HS[J][1].passes}.`,
      scene: { type: "shots", cam: FULL, shots: d.shots.filter((x) => x.period === 1), home: G, away: J, callout: "1st half: 14 shots\nto 1" } },
    { id: "R06", part: "the change", ref: "Football Made Simple: one change, one callout", src: ["SB"], frames: [120],
      vo: "At half-time Japan changed. Takefusa Kubo came off, and Takehiro Tomiyasu came on. The event data records Japan's shape changing from a four-two-three-one to a three-four-three, a back three. Germany kept the ball. But what Japan did with it changed.",
      scene: { type: "sub", cam: FULL, minute: 45, team: J, off: last(sub45.off), on: last(sub45.on), fact: "StatsBomb records Japan's formation changing to 3-4-3 from this minute. A second substitution pair came at 56 minutes." } },
    { id: "R07", part: "the second half", ref: "N8PZt_9_adI: a counted number alone on black", src: ["SB"], frames: [60],
      vo: `In the second half Japan took eleven shots. One shot before the break, eleven after it. Their passes went from ${HS[J][1].passes} in the first half to ${HS[J][2].passes} in the second, so they passed more, and shot far more.`,
      scene: { type: "number", value: HS[J][2].shots, unit: "Japan shots in the second half", sub: `1st half: ${HS[J][1].shots} · expected goals ${HS[J][1].xg} → ${HS[J][2].xg}` } },
    { id: "R08", part: "the second half", ref: "Football Made Simple: half-by-half comparison", src: ["SB"], frames: [120],
      vo: `Germany still had more of the ball. ${HS[G][2].passes} passes to Japan's ${HS[J][2].passes}. But look at the shots. Germany took twelve, worth one point two expected goals. Japan took eleven, worth one point one seven. And Japan made eighty-eight pressures to Germany's forty-eight. The second half was nearly even.`,
      scene: { type: "bars", home: G, away: J, title: "SECOND HALF", rows: [{ label: "Shots", a: HS[G][2].shots, b: HS[J][2].shots }, { label: "Expected goals (xG)", a: HS[G][2].xg, b: HS[J][2].xg, dec: 2 }, { label: "Passes", a: HS[G][2].passes, b: HS[J][2].passes }, { label: "Pressures", a: HS[G][2].pressures, b: HS[J][2].pressures }] } },
    { id: "R09", part: "the goals", ref: "Football Made Simple: the move animated, callout on the finish", src: ["SB", "ESPN"], frames: [120, 420],
      vo: `The seventy-fifth minute on the event clock. Takumi Minamino shoots and the shot is saved. One point three seconds later, Ritsu Doan shoots from close range and scores. The model rates Minamino's shot at point oh one expected goals, and Doan's at point four eight, about forty-eight percent.`,
      scene: { type: "sequence", seq: gDoan, teamName: J, oppName: G, cam: { ...FULL, scale: 19, tilt: 50, cy: 600 }, follow: 0.7, speed: spd(gDoan, 22), callout: "Doan 75'\nxG 0.48", calloutAt: 520, note: NOTE_SEQ } },
    { id: "R10", part: "the goals", ref: "Football Made Simple: the move animated", src: ["SB", "ESPN"], frames: [120],
      vo: `The eighty-third minute. Ko Itakura plays the ball forward. Takuma Asano receives it, carries it and shoots, about six seconds after that first pass. He scores. The model rates the chance at point oh three, about three percent. It was Japan's second goal in eight minutes.`,
      scene: { type: "sequence", seq: gAsano, teamName: J, oppName: G, cam: { ...FULL, scale: 22, tilt: 52, cy: 600 }, follow: 0.85, speed: spd(gAsano, 14), callout: "Asano 83'\nxG 0.03", calloutAt: 200, note: NOTE_SEQ } },
    { id: "R10b", part: "the goals", ref: "Football Made Simple: the scorer on screen", src: ["ESPN", "PHOTO"], frames: [90],
      vo: "That is Takuma Asano, who scored Japan's winner in the eighty-third minute. Beside him, a stand-side clip from the same match.",
      scene: { type: "cards", title: "Takuma Asano, 83'", cards: [{ image: PH("rl2-asano"), credit: PC("rl2-asano"), pos: "50% 22%" }, { video: PH("rl2-japan-stand"), credit: PC("rl2-japan-stand"), pos: "50% 50%" }], callout: "Asano scored the winner" } },
    { id: "R11a", part: "the second half", ref: "Football Made Simple: the named players on screen", src: ["SB", "PHOTO"], frames: [90],
      vo: "Germany did not stop shooting. Two of the shooters were Serge Gnabry and Jonas Hofmann.",
      scene: { type: "cards", title: "Germany's second-half shooters", cards: [{ image: PH("rl2-gnabry"), credit: PC("rl2-gnabry"), pos: "50% 30%" }, { image: PH("rl2-hofmann"), credit: PC("rl2-hofmann"), pos: "50% 25%" }], callout: "Gnabry and Hofmann,\nboth denied" } },
    { id: "R11", part: "the second half", ref: "Football Made Simple shot maps: circle size = chance quality", src: ["SB"], frames: [120],
      vo: `Twelve second-half shots, four on target, and no goal. Gnabry and Hofmann were both denied, and Germany hit the post twice. Germany finished the match with twenty-six shots to Japan's twelve, and lost.`,
      scene: { type: "shots", cam: FULL, shots: d.shots.filter((x) => x.period === 2), home: G, away: J, callout: "2nd half: Germany 12,\nJapan 11" } },
    { id: "R12", part: "the numbers", ref: "Football Made Simple: head-to-head stat bars", src: ["SB"], frames: [120],
      vo: `Over the whole match Germany had ${GS.shots} shots, ${GS.on_target} on target, worth two point seven seven expected goals. Japan had ${JS.shots}, ${JS.on_target} on target, worth one point two five. Germany completed ${GS.passes_completed} passes to ${JS.passes_completed}, and ${GS.final_third_passes} passes into the final third to Japan's ${JS.final_third_passes}. But Japan made a hundred and eighty-four pressures to Germany's eighty-six.`,
      scene: { type: "bars", home: G, away: J, title: "THE MATCH IN NUMBERS", rows: [{ label: "Shots on target", a: GS.on_target, b: JS.on_target }, { label: "Expected goals (xG)", a: GS.xg, b: JS.xg, dec: 2 }, { label: "Completed passes", a: GS.passes_completed, b: JS.passes_completed }, { label: "Completed passes into the final third", a: GS.final_third_passes, b: JS.final_third_passes }, { label: "Pressures", a: GS.pressures, b: JS.pressures }] } },
    { id: "R13", part: "ending", ref: "Dki5tjN0rDE: a timeline spine with the turning points on it", src: ["SB"], frames: [100],
      vo: "Three goals, in the thirty-third, seventy-fifth and eighty-third minutes, and ten substitutions. Japan made their first change at half-time and their last at the seventy-third minute. Germany made their first at sixty-six.",
      scene: { type: "timeline", home: G, away: J, title: "The match, minute by minute", focus: 1, to: 100, events: [
        ...d.subs.map((s) => ({ minute: s.minute, kind: "sub", team: s.team, text: `${last(s.on)} on` })),
        { minute: 32, kind: "goal", team: G, text: "Gündoğan 33' (pen)" }, { minute: 74, kind: "goal", team: J, text: "Doan 75'" }, { minute: 82, kind: "goal", team: J, text: "Asano 83'" }].sort((a, b) => a.minute - b.minute) } },
    { id: "R14", part: "ending", ref: "Licensed photograph, credit on screen", src: ["SB", "ESPN", "PHOTO"], frames: [60],
      vo: "Two honest limits. The data shows that Japan's shots went from one to eleven when they changed shape, and that the second half was close. It does not show why. Japan's two goals came from shots worth about half a goal between them, so chance quality was only part of it, and expected goals is a model, not a measurement. And this is one match. What the numbers do show is that fourteen first-half shots against one did not decide it.",
      scene: { type: "photo", video: PH("rl2-japan-stand"), credit: PC("rl2-japan-stand"), kicker: "JAPAN V GERMANY, 23 NOV 2022 · STAND VIEW", callout: "The first half\ndid not decide it", pos: "50% 30%" } },
  ],
  transitions: [
    { name: "tx1-number-to-score", a: "R01", b: "R02", kind: "push", dir: "up", dur: 14, aAt: 60, note: "number card pushed up by the scoreline" },
    { name: "tx2-goal-to-goal", a: "R09", b: "R10", kind: "blurwhip", dir: "left", dur: 14, aAt: 80, note: "directional blur whip from the first Japan goal into the second" },
  ],
  thumbs: [
    { name: "thumb1-one-shot", big: "1 SHOT", small: "Japan at half-time", seq: gDoan, teamName: J, oppName: G, at: lastSec(gDoan), cam: { ...FULL, fx: 90, scale: 19, tilt: 50, cx: 1300 } },
    { name: "thumb2-doan", big: "14 v 1", small: "and Germany lost", seq: gAsano, teamName: J, oppName: G, at: lastSec(gAsano), cam: { ...FULL, fx: 95, scale: 21, tilt: 50, cx: 1300 } },
  ],
};
