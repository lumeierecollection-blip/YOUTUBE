// Rival Lines long-form, batch 2026-12 (footage-led rebuild): "Barcelona Had 645 Passes to Real Madrid's 279. Madrid Won the Clasico." (Barcelona 1-2 Real Madrid, La Liga 2015/16 matchweek 31, 2 Apr 2016, Camp Nou).
// Match numbers are counted from StatsBomb open data for match 267533 (events, lineups) by platform/longform/rival/prepare.mjs and half-stats.mjs -> data/longform/rival/clasico-2016.json.
// Date, stadium, matchweek and the two managers come from the StatsBomb matches file (competition 11, season 27). Nothing else is a fact source.
// Footage: Real Madrid's own highlights video of the match (O_fisnpZzI4), published on the club's official YouTube channel under the YouTube Creative Commons Attribution licence; trimmed to 0-308 s, no audio,
// id rl3-clasico-2016 in ATTRIBUTIONS.json. It is the club's own selection, so the narration says so. Footage beats start at the source time shown in the comment above each beat and the narration only
// claims what those seconds show (checked on timestamped contact sheets): the broadcast goal graphics, the goalmouth scramble before the first goal, the reactions, the replays.
// Limits, stated on screen where they apply: no 360 freeze-frame data exists for this match, so no movement diagram is drawn; expected goals is StatsBomb's model; pass counts are a proxy for possession;
// minutes are the StatsBomb event clock (minute + 1), which matches the broadcast lower-thirds (Pique 56, Benzema 62).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";

const d = JSON.parse(readFileSync(join(ROOT, "data/longform/rival/clasico-2016.json"), "utf8"));
const B = "Barcelona", R = "Real Madrid", BS = d.stats[B], RS = d.stats[R], HS = d.halfStats;
const xi = (team) => d.xi.find((x) => x.team === team);
const FULL = { fx: 60, fy: 40, yaw: 0, tilt: 40, dist: 160, scale: 12.6, cx: 960, cy: 575 };
const att = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json"), "utf8"));
const PH = (id) => `lf2/rival-lines/${att[id].file}`, PC = (id) => att[id].credit_line;
const CLIP = "rl3-clasico-2016";

export const SOURCES = {
  SB: { title: "StatsBomb open data: Barcelona v Real Madrid, 2 Apr 2016, match 267533 (events, lineups; matches file for date, stadium, matchweek and managers)", url: "https://github.com/statsbomb/open-data", note: "Free for public use with attribution to StatsBomb (repository README, Terms & Conditions)" },
  FOOT: { title: "Real Madrid official YouTube channel: highlights of Barcelona 1-2 Real Madrid, 2 Apr 2016, used under the YouTube Creative Commons Attribution licence (id rl3-clasico-2016 in ATTRIBUTIONS.json); the club's own selection of the match", url: "https://www.youtube.com/watch?v=O_fisnpZzI4" },
};

export const EPISODE = {
  channel: "rival-lines", slug: "clasico-2016", title: "Barcelona Had 645 Passes to Real Madrid's 279. Madrid Won the Clasico.", target_minutes: 6,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "R01", part: "cold open", ref: "a counted number alone on black", src: ["SB"], frames: [8, 50],
      vo: `Six hundred and forty-five. That is how many passes Barcelona completed against Real Madrid at the Camp Nou on the second of April, 2016. Real Madrid completed ${RS.passes_completed}. Real Madrid won, two-one.`,
      scene: { type: "number", value: BS.passes_completed, countFrom: 0, unit: "completed passes by Barcelona", sub: `Real Madrid: ${RS.passes_completed} · 2 April 2016 · data: StatsBomb` } },
    { id: "R02", part: "cold open", ref: "scoreline card with the minute and scorers", src: ["SB"], frames: [40],
      vo: "Barcelona, coached by Luis Enrique, against Real Madrid, coached by Zinedine Zidane, in matchweek thirty-one of La Liga. Gerard Piqué put Barcelona ahead in the fifty-sixth minute. Karim Benzema equalised in the sixty-second. Cristiano Ronaldo scored the winner in the eighty-fifth.",
      scene: { type: "scorecard", home: B, away: R, score: "1 – 2", minute: "FULL TIME", title: "La Liga · Matchweek 31", date: "2 APRIL 2016 · CAMP NOU", scorers: [{ team: B, text: "Piqué 56'" }, { team: R, text: "Benzema 62'" }, { team: R, text: "Ronaldo 85'" }] } },
    // source 0:00 shows the title card BARCELONA - REAL MADRID, JORNADA 31
    { id: "R03", part: "cold open", ref: "the club's own highlights, credit on screen", src: ["FOOT"], frames: [60],
      vo: "The pictures in this video are Real Madrid's own highlights of the match, published on the club's official channel under a Creative Commons licence. That makes them the club's selection, not a neutral record. The numbers are StatsBomb's, counted from every event of the match.",
      scene: { type: "photo", video: PH(CLIP), start: 0, credit: PC(CLIP), kicker: "BARCELONA V REAL MADRID, 2 APR 2016 · REAL MADRID'S OWN HIGHLIGHTS", callout: "One match,\ntwo kinds of evidence", pos: "50% 50%" } },
    { id: "R04", part: "the set-up", ref: "both line-ups on the dark pitch", src: ["SB"], frames: [120],
      vo: "StatsBomb lists both starting line-ups as a four-three-three. The dots are each player's average position when he touched the ball. The shapes look alike. The match was not.",
      scene: { type: "formation", cam: FULL, sides: [{ team: B, players: xi(B).players }, { team: R, players: xi(R).players, mirror: true }], labelAll: false, callout: "Same shape,\nvery different match", note: "dots = average on-ball position, whole match · Real Madrid shown attacking right to left" } },
    { id: "R05", part: "the first half", ref: "shot map, circle size = chance quality", src: ["SB"], frames: [120],
      vo: `The first half ended goalless. Barcelona took ${HS[B][1].shots} shots, worth point two seven expected goals. Real Madrid took ${HS[R][1].shots}, worth point three three. Barcelona completed ${HS[B][1].passes} passes in those forty-five minutes to Madrid's ${HS[R][1].passes}, and Madrid pressed Barcelona ${HS[R][1].pressures} times to Barcelona's ${HS[B][1].pressures}.`,
      scene: { type: "shots", cam: FULL, shots: d.shots.filter((x) => x.period === 1), home: B, away: R, callout: "0-0: the ball with Barcelona,\nthe chances even" } },
    // source 1:52 to 2:09: the attack and goalmouth scramble, then the 1-0 PIQUE (MIN 56) graphic at about 2:04
    { id: "R06", part: "the second half", ref: "broadcast clip of the first goal, credit on screen", src: ["SB", "FOOT"], frames: [60],
      vo: "In the fifty-sixth minute Gerard Piqué scored from Ivan Rakitić's pass. It was a header, worth point one expected goals. The footage shows the scramble in front of the Madrid goal, and then the broadcast graphic reads one-nil. Piqué.",
      scene: { type: "photo", video: PH(CLIP), start: 112, credit: PC(CLIP), kicker: "56' · BARCELONA 1-0 REAL MADRID · PIQUÉ", callout: "1-0, a header\nfrom a scramble", pos: "50% 50%" } },
    { id: "R07", part: "the second half", ref: "shot map, second half", src: ["SB"], frames: [120],
      vo: `Then the match turned. In the second half Real Madrid took ${HS[R][2].shots} shots to Barcelona's ${HS[B][2].shots}. Five of Madrid's were on target, worth point nine nine expected goals. Barcelona kept the ball, three hundred and sixty-one passes to a hundred and seventy-five, but their eight shots were worth point four five.`,
      scene: { type: "shots", cam: FULL, shots: d.shots.filter((x) => x.period === 2), home: B, away: R, callout: `2nd half: Madrid ${HS[R][2].shots} shots,\nBarcelona ${HS[B][2].shots}` } },
    // source 2:18 to 2:40: the attack, the 1-1 BENZEMA (MIN 62) graphic at about 2:29, Benzema close-ups 2:30-2:34, replays from 2:35
    { id: "R08", part: "the second half", ref: "broadcast clip of the equaliser, credit on screen", src: ["SB", "FOOT"], frames: [60],
      vo: "Six minutes later Real Madrid were level. Karim Benzema scored with his right foot, a chance worth point three four expected goals, the best chance of the whole match by that measure. The footage shows the move, the graphic that reads one-one, Benzema, and then his reaction and the replays.",
      scene: { type: "photo", video: PH(CLIP), start: 138, credit: PC(CLIP), kicker: "62' · BARCELONA 1-1 REAL MADRID · BENZEMA", callout: "1-1: the best chance\nof the match", pos: "50% 50%" } },
    // source 4:17 to 4:40: Madrid's move 4:21-4:29, the 1-2 CRISTIANO RONALDO graphic 4:30-4:32, the Madrid bench 4:33-4:34, replays from 4:39
    { id: "R09", part: "the winner", ref: "broadcast clip of the winning goal, credit on screen", src: ["SB", "FOOT"], frames: [60],
      vo: "The winner came in the eighty-fifth minute. Gareth Bale passed, Cristiano Ronaldo shot with his right foot. StatsBomb gives that shot a value of point zero eight expected goals, about one chance in thirteen. The footage shows Madrid's move, the graphic that reads one-two, Ronaldo, and the Madrid bench celebrating.",
      scene: { type: "photo", video: PH(CLIP), start: 257, credit: PC(CLIP), kicker: "85' · BARCELONA 1-2 REAL MADRID · RONALDO", callout: "1-2: a one-in-thirteen\nchance", pos: "50% 50%", high: true } },
    { id: "R10", part: "the numbers", ref: "head-to-head stat bars", src: ["SB"], frames: [120],
      vo: `Over the whole match Barcelona completed ${BS.passes_completed} passes to Madrid's ${RS.passes_completed}, and ${BS.final_third_passes} passes into the final third to ${RS.final_third_passes}. But Real Madrid took ${RS.shots} shots to ${BS.shots}, ${RS.on_target} on target to ${BS.on_target}, worth one point three two expected goals to point seven three. Madrid also pressed ${RS.pressures} times to ${BS.pressures}.`,
      scene: { type: "bars", home: B, away: R, title: "THE MATCH IN NUMBERS", rows: [{ label: "Completed passes", a: BS.passes_completed, b: RS.passes_completed }, { label: "Completed passes into the final third", a: BS.final_third_passes, b: RS.final_third_passes }, { label: "Shots on target", a: BS.on_target, b: RS.on_target }, { label: "Expected goals (xG)", a: BS.xg, b: RS.xg, dec: 2 }, { label: "Pressures", a: BS.pressures, b: RS.pressures }] } },
    { id: "R11", part: "the numbers", ref: "a timeline spine with the turning points", src: ["SB"], frames: [100],
      vo: "Three goals, all in the last thirty-five minutes, and three substitutions. Barcelona replaced Rakitić with Arda Turan in the seventy-third minute. Real Madrid replaced Benzema with Jesé in the seventy-seventh, and Bale with Lucas Vázquez in the ninetieth.",
      scene: { type: "timeline", home: B, away: R, title: "The match, minute by minute", focus: 1, to: 100, events: [
        ...d.subs.map((s) => ({ minute: s.minute, kind: "sub", team: s.team, text: `${s.on.split(" ").slice(-1)[0]} on` })),
        { minute: 55, kind: "goal", team: B, text: "Piqué 56'" }, { minute: 61, kind: "goal", team: R, text: "Benzema 62'" }, { minute: 84, kind: "goal", team: R, text: "Ronaldo 85'" }].sort((a, b) => a.minute - b.minute) } },
    // source 3:34 to 4:01: open play between the goals (wide shots, a Ronaldo close-up at 3:46, a free kick at 3:48); the narration claims no moment
    { id: "R12", part: "ending", ref: "honest limits over open play from the highlights", src: ["SB", "FOOT"], frames: [60],
      vo: "Two honest limits. The data shows that Barcelona had most of the ball and Real Madrid had most of the dangerous shots. It does not show why, and expected goals is a model, not a measurement. And this is one match, seen through the highlights of the team that won it. What the numbers do show is that six hundred and forty-five passes to two hundred and seventy-nine did not decide it.",
      scene: { type: "photo", video: PH(CLIP), start: 214, credit: PC(CLIP), kicker: "OPEN PLAY IN REAL MADRID'S HIGHLIGHTS · 2 APR 2016", callout: "The passes did\nnot decide it", pos: "50% 50%" } },
    // source 4:58 to 5:08: the final graphic BARCELONA 1-2 REAL MADRID at about 5:04
    { id: "R13", part: "ending", ref: "the final graphic", src: ["SB", "FOOT"], frames: [30],
      vo: "Full time at the Camp Nou. Barcelona one, Real Madrid two.",
      scene: { type: "photo", video: PH(CLIP), start: 298, credit: PC(CLIP), kicker: "FULL TIME · BARCELONA 1-2 REAL MADRID", callout: "1-2", pos: "50% 50%" } },
  ],
  transitions: [],
  thumbs: [],
};
