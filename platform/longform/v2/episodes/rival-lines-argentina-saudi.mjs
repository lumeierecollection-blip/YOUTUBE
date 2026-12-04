// Rival Lines long-form, batch 2026-12: "Argentina Had 10 Offsides. Saudi Arabia Won 2-1." (Argentina 1-2 Saudi Arabia, 2022 World Cup Group C, 22 Nov 2022, Lusail Stadium).
// Production reference: Football Made Simple only (structure: a counted figure first, the question, tactical diagrams drawn on the pitch, one callout per scene, honest limits).
// Every number is counted from StatsBomb open data for match 3857300 (events, lineups, 360 freeze-frames) by platform/longform/rival/prepare.mjs (EXTRA_SEQ=offside) and
// platform/longform/rival/line-depth.mjs -> data/longform/rival/argentina-saudi.json. The context facts (date, stadium, scorers, the 36-match unbeaten run, the coach, the three
// first-half goals ruled out) come from the Wikipedia match article, SOURCES.WIKI. Nothing else is a fact source.
// Limits, stated on screen where they apply: 360 frames hold only players inside the broadcast camera view and carry no identities; the drawn offside line is the deepest VISIBLE
// defender, so it can be shallower than the true line; "Pass Offside" counts passes whose receiver was flagged offside (it includes the passes behind the three disallowed goals, but
// the data does not say which they were); expected goals is StatsBomb's model; pass counts are a proxy for possession. No match footage is used in this episode: broadcast footage of
// this match was not sourced, so every beat is a data diagram (see docs/batch-2026-12/rights-log.md).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";

const d = JSON.parse(readFileSync(join(ROOT, "data/longform/rival/argentina-saudi.json"), "utf8"));
const A = "Argentina", S = "Saudi Arabia", AS = d.stats[A], SS = d.stats[S], H = d.halves;
const xi = (team) => d.xi.find((x) => x.team === team), [, g2, g3] = d.goals;
const off = (clock) => d.offsides.find((o) => o.clock === clock);
const FULL = { fx: 60, fy: 40, yaw: 0, tilt: 40, dist: 160, scale: 12.6, cx: 960, cy: 575 };
const att = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json"), "utf8"));
const PH = (id) => `lf2/rival-lines/${att[id].file}`, PC = (id) => att[id].credit_line || `${att[id].author}, ${att[id].licence}, via Wikimedia Commons`;
const NOTE_SEQ = "positions at each event: StatsBomb 360 freeze-frames; movement between events interpolated";
const NOTE_OFF = "red line = deepest VISIBLE Saudi defender at the moment of the pass (the camera view holds only some players); positions interpolated";
const last = (s) => s.split(" ").slice(-1)[0];
const lastSec = (o) => o.frames[o.frames.length - 1].t;
// speed so a sequence of s seconds plays out over roughly vo seconds, then holds on the final frame
const spd = (o, vo) => Math.round((lastSec(o) / vo) * 100) / 100;
const o24 = off("24'"), o35 = off("35'");

export const SOURCES = {
  SB: { title: "StatsBomb open data: Argentina v Saudi Arabia, 22 Nov 2022, match 3857300 (events, lineups, 360)", url: "https://github.com/statsbomb/open-data", note: "Free for public use with attribution to StatsBomb (repository README, Terms & Conditions)" },
  WIKI: { title: "Wikipedia: 2022 FIFA World Cup Group C, Argentina v Saudi Arabia (date, stadium, scorers, 36-match unbeaten run, three first-half goals ruled out, coach)", url: "https://en.wikipedia.org/wiki/Argentina_v_Saudi_Arabia_(2022_FIFA_World_Cup)" },
  PHOTO: { title: "Licensed photographs via Wikimedia Commons (CC BY / CC BY-SA): public/lf2/rival-lines/ATTRIBUTIONS.json", url: "https://commons.wikimedia.org/" },
};

export const EPISODE = {
  channel: "rival-lines", slug: "argentina-saudi", title: "Argentina Had 10 Offsides. Saudi Arabia Won 2-1.", target_minutes: 6,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "R01", part: "cold open", ref: "N8PZt_9_adI 0:00: a counted number alone on black", src: ["SB"], frames: [8, 50],
      vo: "Ten. That is how many times an Argentina pass against Saudi Arabia ended with the receiver flagged offside at the 2022 World Cup. Seven of them came in the first half. Argentina lost two-one.",
      scene: { type: "number", value: 10, countFrom: 0, unit: "Argentina passes ended offside", sub: `Saudi Arabia: 1 · 22 November 2022 · data: StatsBomb` } },
    { id: "R02", part: "cold open", ref: "oZaPKaIVIA0 / KC2Vgjw282s: scoreline card with the minute and scorers", src: ["SB", "WIKI"], frames: [40],
      vo: "Argentina, with Lionel Messi, had not lost in thirty-six matches. At Lusail Stadium, Saudi Arabia, coached by Hervé Renard, beat them two-one. Messi scored a penalty in the tenth minute. Saudi Arabia answered twice in five minutes after half-time. Here is what the event data of that match shows.",
      scene: { type: "scorecard", home: A, away: S, score: "1 – 2", minute: "FULL TIME", title: "Group C", date: "22 NOVEMBER 2022 · LUSAIL STADIUM", scorers: [{ team: A, text: "Messi 10' (pen)" }, { team: S, text: "Al Shehri 48'" }, { team: S, text: "Al Dawsari 53'" }] } },
    { id: "R03", part: "cold open", ref: "Football Made Simple cuts to a real picture between graphics; ours is a credited still", src: ["WIKI", "PHOTO"], frames: [60],
      vo: "It ended Argentina's unbeaten run of thirty-six matches, which went back to 2019. It was also their first loss in a World Cup opening match since 1990. The data shows one pattern that stands out, and it is about a line.",
      scene: { type: "photo", image: PH("sa-team-2022"), credit: PC("sa-team-2022"), kicker: "SAUDI ARABIA · 2022 WORLD CUP SQUAD", callout: "36 matches\nunbeaten, ended", pos: "50% 40%" } },
    { id: "R04", part: "the set-up", ref: "Football Made Simple: formation dots on the dark pitch, both teams", src: ["SB"], frames: [120],
      vo: "Argentina lined up in a four-four-two. Saudi Arabia lined up in a four-one-four-one, with a line of four defenders and one holding midfielder in front of them.",
      scene: { type: "formation", cam: FULL, sides: [{ team: A, players: xi(A).players }, { team: S, players: xi(S).players, mirror: true }], labelAll: false, callout: "4-4-2 against\n4-1-4-1", note: "dots = average on-ball position, first half · Saudi Arabia shown attacking right to left" } },
    { id: "R05", part: "the line", ref: "Football Made Simple: the move animated on the pitch, one callout", src: ["SB"], frames: [120, 360],
      vo: "This is the twenty-fourth minute. Papu Gómez, Leandro Paredes and Rodrigo De Paul pass it forward, Messi plays it wide to Nahuel Molina, and Molina's pass goes behind the Saudi back line. The red line marks the deepest Saudi defender in view when he plays it. The receiver is flagged offside.",
      scene: { type: "sequence", seq: o24, teamName: A, oppName: S, cam: { ...FULL, scale: 19, tilt: 50, cy: 600 }, follow: 0.7, speed: spd(o24, 14), freezeAt: lastSec(o24), offside: true, callout: "24th minute:\noffside", calloutAt: 340, note: NOTE_OFF } },
    { id: "R06", part: "the line", ref: "Football Made Simple: the same drawing on a second moment", src: ["SB"], frames: [120, 360],
      vo: "Eleven minutes later, the thirty-fifth, it happens again. This time Messi receives the ball, carries it and plays the pass himself, and again the receiver is flagged offside. Same drawing, same red line, a different attack.",
      scene: { type: "sequence", seq: o35, teamName: A, oppName: S, cam: { ...FULL, scale: 19, tilt: 50, cy: 600 }, follow: 0.7, speed: spd(o35, 13), freezeAt: lastSec(o35), offside: true, callout: "35th minute:\noffside again", calloutAt: 320, note: NOTE_OFF } },
    { id: "R07", part: "the line", ref: "Football Made Simple shot maps: circle size = chance quality", src: ["SB"], frames: [120],
      vo: `By half-time Argentina had played ${H[A][1].passes} passes to Saudi Arabia's ${H[S][1].passes}, taken ${H[A][1].shots} shots to none, and had ${H[A][1].offsidePasses} passes end offside. The shot data records one goal in the half, Messi's penalty. Wikipedia adds that Argentina had three more first-half goals ruled out for marginal offsides, once from Messi and twice from Lautaro Martínez.`,
      scene: { type: "shots", cam: FULL, shots: d.shots.filter((x) => x.minute <= 45), home: A, away: S, callout: "1st half: 5 shots,\n7 offside passes" } },
    { id: "R08", part: "the line", ref: "Football Made Simple: one measured figure on a plain card", src: ["SB"], frames: [60],
      vo: `How high did Saudi Arabia stand? Take every Argentina pass that began in Saudi Arabia's half, and measure the deepest Saudi outfield player the camera could see. In the first half the median was ${d.lineDepth.h1.median} units from their own goal line, on a pitch the data draws one hundred and twenty units long. In the second half it was ${d.lineDepth.h2.median}. That is seven units deeper. And a limit: the camera sees only part of the pitch, so this is the deepest defender we can see, not always the last.`,
      scene: { type: "number", value: d.lineDepth.h1.median, unit: "units from own goal line, 1st half", sub: `median, ${d.lineDepth.h1.n} Argentina passes · 2nd half: ${d.lineDepth.h2.median} · pitch = 120 units` } },
    { id: "R09", part: "the goals", ref: "Football Made Simple: the move animated, callout on the finish", src: ["SB"], frames: [120, 420],
      vo: `The forty-eighth minute. Saudi Arabia's first shot of the match. Firas Albirakan receives, passes to Saleh Al Shehri, and Al Shehri shoots and scores. From the start of that move to the shot it took twenty-five seconds. The model rates the chance at point oh eight expected goals, about eight percent.`,
      scene: { type: "sequence", seq: g2, teamName: S, oppName: A, cam: { ...FULL, scale: 19, tilt: 50, cy: 600 }, follow: 0.7, speed: spd(g2, 22), callout: "Al Shehri 48'\nxG 0.08", calloutAt: 560, note: NOTE_SEQ } },
    { id: "R10", part: "the goals", ref: "Football Made Simple: the move animated", src: ["SB"], frames: [120],
      vo: `The fifty-third minute. Nawaf Al Abid shoots and it is blocked. Eight seconds later Salem Al Dawsari shoots with his right foot and scores. The model rates that chance at point oh three, about three percent. Saudi Arabia's three shots all match long were worth ${SS.xg} expected goals, and two of them were goals.`,
      scene: { type: "sequence", seq: g3, teamName: S, oppName: A, cam: { ...FULL, scale: 22, tilt: 52, cy: 600 }, follow: 0.85, speed: spd(g3, 20), callout: "Al Dawsari 53'\nxG 0.03", calloutAt: 480, note: NOTE_SEQ } },
    { id: "R11", part: "the second half", ref: "Football Made Simple: half-by-half comparison", src: ["SB"], frames: [120],
      vo: `The second half was different. Argentina took ten shots to Saudi Arabia's three, and they played ${H[A][2].passes} passes to Saudi Arabia's ${H[S][2].passes}, but only three of those passes ended offside. Seven passes had ended offside before half-time, and three did after it.`,
      scene: { type: "bars", home: A, away: S, title: "SECOND HALF", rows: [{ label: "Shots", a: H[A][2].shots, b: H[S][2].shots }, { label: "Passes", a: H[A][2].passes, b: H[S][2].passes }, { label: "Passes ending offside", a: H[A][2].offsidePasses, b: H[S][2].offsidePasses }] } },
    { id: "R12", part: "the numbers", ref: "Football Made Simple: head-to-head stat bars", src: ["SB"], frames: [120],
      vo: `Over the whole match Argentina had fifteen shots and six on target. Saudi Arabia had three and two on target. Argentina's shots were worth two point four nine expected goals, and that includes the penalty at point seven eight. Saudi Arabia's were worth point one five. Argentina completed ${AS.passes_completed} passes to ${SS.passes_completed}. But Saudi Arabia made more pressures, a hundred and forty-one to a hundred and seven.`,
      scene: { type: "bars", home: A, away: S, title: "THE MATCH IN NUMBERS", rows: [{ label: "Shots on target", a: AS.on_target, b: SS.on_target }, { label: "Expected goals (xG)", a: AS.xg, b: SS.xg, dec: 2 }, { label: "Completed passes", a: AS.passes_completed, b: SS.passes_completed }, { label: "Completed passes into the final third", a: AS.final_third_passes, b: SS.final_third_passes }, { label: "Pressures", a: AS.pressures, b: SS.pressures }] } },
    { id: "R13", part: "ending", ref: "Dki5tjN0rDE: a timeline spine with the turning points on it", src: ["SB"], frames: [100],
      vo: "Three goals, in the tenth, forty-eighth and fifty-third minutes, and nine substitutions. After the second goal, Argentina made three changes in one go in the fifty-eighth minute.",
      scene: { type: "timeline", home: A, away: S, title: "The match, minute by minute", focus: 2, to: 100, events: [
        ...d.subs.map((s) => ({ minute: s.minute, kind: "sub", team: s.team, text: `${last(s.on)} on` })),
        { minute: 9, kind: "goal", team: A, text: "Messi 10' (pen)" }, { minute: 47, kind: "goal", team: S, text: "Al Shehri 48'" }, { minute: 52, kind: "goal", team: S, text: "Al Dawsari 53'" }].sort((a, b) => a.minute - b.minute) } },
    { id: "R14", part: "ending", ref: "Licensed photograph, credit on screen", src: ["SB", "WIKI", "PHOTO"], frames: [60],
      vo: "Two honest limits. The offside line explains why Argentina's first half produced one goal from five shots. It does not explain Saudi Arabia's two goals, which came from three shots worth about a seventh of a goal in total. That is a small sample, and expected goals is a model, not a measurement. And this is one match. What it does show is that Argentina's ten offside passes, seven in the first half, were part of how a team with fifteen shots lost.",
      scene: { type: "photo", image: PH("ps-messi-2022"), credit: PC("ps-messi-2022"), kicker: "FILE PHOTO: 2022 FINAL PENALTY, NOT THIS MATCH", callout: "The line stopped\nthe first half", pos: "50% 40%" } },
  ],
  transitions: [
    { name: "tx1-number-to-score", a: "R01", b: "R02", kind: "push", dir: "up", dur: 14, aAt: 60, note: "number card pushed up by the scoreline" },
    { name: "tx2-offside-to-offside", a: "R05", b: "R06", kind: "blurwhip", dir: "left", dur: 14, aAt: 80, note: "directional blur whip from the first offside moment into the second" },
  ],
  thumbs: [
    { name: "thumb1-offsides", big: "10\nOFFSIDES", small: "Argentina lost 2-1", seq: o24, teamName: A, oppName: S, at: lastSec(o24), cam: { ...FULL, fx: 78, scale: 19, tilt: 50, cx: 1300 } },
    { name: "thumb2-line", big: "7 in 45", small: "the line that beat Messi", seq: o35, teamName: A, oppName: S, at: lastSec(o35), cam: { ...FULL, fx: 90, scale: 21, tilt: 50, cx: 1300 } },
  ],
};
