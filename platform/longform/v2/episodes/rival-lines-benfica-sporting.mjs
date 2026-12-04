// Rival Lines long-form, batch 2026-12 (footage-led rebuild): "Benfica 2, Sporting 2, and Benfica Were Out." (Taca de Portugal semi-final, second leg, Estadio da Luz, 2 Apr 2024).
// No event data exists for this match (StatsBomb open data does not cover it), so there is no shot map, pass count or expected-goals figure here, and none is invented.
// Fact sources: the Wikipedia page "2023-24 Taca de Portugal" (scorers, minutes, attendance 59,113, referee, the first-leg result and the aggregate) and the SL Benfica English match report.
// Where a web summary of the Benfica report disagreed with Wikipedia (Rafa Silva 56' vs 64'), the footage's own match clock decides: the on-screen clock reads about 63 minutes as the aggregate flips to 3-4 (contact sheet, clip time 2:36-2:48).
// Footage: SL Benfica's official YouTube channel, highlights video AkQY9UBfvFA, used under the YouTube Creative Commons Attribution licence, trimmed and muted: id rl3-benfica-sporting-2024-a (source 45-105 s, first half)
// and rl3-benfica-sporting-2024-b (source 280-485 s, second half; clip time = source time - 280). It is the home club's own selection, and the narration says so.
// Every footage beat claims only what the inspected frames show: the corner graphic (match score and aggregate), the match clock, the goalmouth play, a Sporting player celebrating, a Benfica player's fist raised.
// The footage does not identify who scored at 52' or 64'; those names come from the written sources, and the narration says "per the written record" where the picture alone would not show it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";

const att = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json"), "utf8"));
const PH = (id) => `lf2/rival-lines/${att[id].file}`, PC = (id) => att[id].credit_line;
const A = "rl3-benfica-sporting-2024-a", B = "rl3-benfica-sporting-2024-b";

export const SOURCES = {
  WIKI: { title: "Wikipedia, 2023-24 Taca de Portugal: semi-final second leg, Benfica 2-2 Sporting CP, 2 April 2024 (scorers and minutes, attendance 59,113, referee, aggregate 4-3 to Sporting after a 2-1 first-leg win)", url: "https://en.wikipedia.org/wiki/2023%E2%80%9324_Ta%C3%A7a_de_Portugal" },
  BENF: { title: "SL Benfica, match report (English), Benfica-Sporting, Taca de Portugal semi-final, 2 April 2024", url: "https://www.slbenfica.pt/en-us/agora/noticias/2024/04/02/futebol-cronica-benfica-sporting-2-mao-meia-final-taca-de-portugal" },
  FOOT: { title: "SL Benfica official YouTube channel: highlights of Benfica 2-2 Sporting CP, 2 April 2024, used under the YouTube Creative Commons Attribution licence (ids rl3-benfica-sporting-2024-a and -b in ATTRIBUTIONS.json); the home club's own selection of the match", url: "https://www.youtube.com/watch?v=AkQY9UBfvFA" },
};

export const EPISODE = {
  channel: "rival-lines", slug: "benfica-sporting", title: "Benfica 2, Sporting 2, and Benfica Were Out.", target_minutes: 4,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "R01", part: "cold open", ref: "a counted number alone on black", src: ["WIKI"], frames: [8, 50],
      vo: "Fifty-nine thousand, one hundred and thirteen people were in the Estádio da Luz on the second of April, 2024. They saw Benfica score twice against Sporting. Benfica still went out of the cup.",
      scene: { type: "number", value: 59113, countFrom: 0, unit: "in the Estádio da Luz", sub: "Benfica 2 · Sporting CP 2 · Taça de Portugal semi-final, second leg · 2 April 2024" } },
    { id: "R02", part: "cold open", ref: "scoreline card with the minute and scorers", src: ["WIKI"], frames: [40],
      vo: "It was the second leg of the Taça de Portugal semi-final. Sporting had won the first leg two-one, so Benfica started the night a goal behind on the tie. Hjulmand scored for Sporting in the forty-seventh minute, Otamendi equalised in the fifty-second, Paulinho put Sporting ahead in the fifty-fifth, and Rafa Silva made it two-two in the sixty-fourth. Sporting went through four-three on aggregate.",
      scene: { type: "scorecard", home: "Benfica", away: "Sporting CP", score: "2 – 2", minute: "FULL TIME", title: "Taça de Portugal · semi-final, second leg", date: "2 APRIL 2024 · ESTÁDIO DA LUZ", scorers: [{ team: "Sporting CP", text: "Hjulmand 47'" }, { team: "Benfica", text: "Otamendi 52'" }, { team: "Sporting CP", text: "Paulinho 55'" }, { team: "Benfica", text: "Rafa Silva 64'" }] } },
    // clip a 0:00-0:12: first half, bug reads 0-0 and the aggregate (1-2); Benfica attack in red, Sporting in green. No named moment is claimed.
    { id: "R03", part: "cold open", ref: "first-half play from the club's own highlights, credit on screen", src: ["FOOT"], frames: [60],
      vo: "The pictures here are Benfica's own highlights of the match, published on the club's official channel under a Creative Commons licence. That makes them the home club's selection. The first half they show is goalless. The corner graphic carries two scores: the match, and the tie, which Benfica trailed one-two.",
      scene: { type: "photo", video: PH(A), start: 0, credit: PC(A), kicker: "BENFICA V SPORTING CP, 2 APR 2024 · FIRST HALF, 0-0 · BENFICA'S OWN HIGHLIGHTS", callout: "Two scores on screen:\nthe match and the tie", pos: "50% 50%" } },
    // clip b 0:06-0:21: second-half kick-off graphic, then the corner graphic's aggregate goes 1-2 -> 1-3 (frames at 0:09 and 0:24); Sporting #9 on the ball at 0:12; close-up 0:21
    { id: "R04", part: "the second half", ref: "broadcast clip of the first goal, credit on screen", src: ["WIKI", "FOOT"], frames: [60],
      vo: "Two minutes into the second half, Sporting scored. Per the written record, Morten Hjulmand, in the forty-seventh minute. In the footage, look at the corner graphic: the tie goes from one-two to one-three. Benfica were now two behind on the tie.",
      scene: { type: "photo", video: PH(B), start: 6, credit: PC(B), kicker: "47' · BENFICA 0-1 SPORTING CP · HJULMAND", callout: "0-1: the tie\nnow 1-3", pos: "50% 50%" } },
    // clip b 0:51-1:06: Benfica attack, the ball in the Sporting goal area; the corner graphic changes to 1-1 / (2-3) at about 0:58; #4 close-up 0:57; replays and a raised fist 1:09-1:27 with the graphic at 1-1
    { id: "R05", part: "the equaliser", ref: "broadcast clip of the equaliser, credit on screen", src: ["WIKI", "FOOT"], frames: [60],
      vo: "Five minutes later Benfica were level. The written record gives the goal to Nicolás Otamendi, in the fifty-second minute. The footage shows the attack in front of the Sporting goal, then the graphic reads one-one, and the tie two-three, and the replays follow.",
      scene: { type: "photo", video: PH(B), start: 51, credit: PC(B), kicker: "52' · BENFICA 1-1 SPORTING CP · OTAMENDI", callout: "1-1: back in it,\ntwo down on the tie", pos: "50% 50%" } },
    { id: "R06", part: "the equaliser", ref: "a timeline spine with the four goals", src: ["WIKI"], frames: [100],
      vo: "Three minutes after Benfica equalised, Sporting scored again. Between the forty-seventh minute and the sixty-fourth, the match changed score four times.",
      scene: { type: "timeline", home: "Benfica", away: "Sporting CP", title: "The second half, goal by goal", lo: 44, hi: 66, to: 66, credit: "Source: Wikipedia, 2023-24 Taça de Portugal (scorers and minutes)", events: [
        { minute: 47, kind: "goal", team: "Sporting CP", text: "Hjulmand 47'" }, { minute: 52, kind: "goal", team: "Benfica", text: "Otamendi 52'" },
        { minute: 55, kind: "goal", team: "Sporting CP", text: "Paulinho 55'" }, { minute: 64, kind: "goal", team: "Benfica", text: "Rafa Silva 64'" }] } },
    // clip b 1:28-1:41: the match clock reads 54:14 at 1:28 and 54:24 at 1:38; a Benfica box scramble with the goalkeeper on the ground (1:33-1:37), then a Sporting #20 celebrates (1:38); the graphic reads 1-2 and (2-4) at 1:39
    { id: "R07", part: "the third goal", ref: "broadcast clip of the third goal, credit on screen", src: ["WIKI", "FOOT"], frames: [60],
      vo: "Sporting scored again in the fifty-fifth minute, per the written record Paulinho. The footage shows a scramble in front of the Benfica goal, the goalkeeper on the ground, and then a Sporting player running away with his arms out. The graphic reads one-two, and the tie two-four.",
      scene: { type: "photo", video: PH(B), start: 88, credit: PC(B), kicker: "55' · BENFICA 1-2 SPORTING CP · PAULINHO", callout: "1-2: down again,\n2-4 on the tie", pos: "50% 50%" } },
    // clip b 2:36-3:09: Benfica attack at 2:39-2:51, the graphic flips to 2-2 and the tie to (3-4) at about 2:45, a Benfica player's celebration 2:42-2:45, replays 2:57-3:06, a Benfica player with arms spread 3:09
    { id: "R08", part: "the third goal", ref: "broadcast clip of the fourth goal, credit on screen", src: ["WIKI", "FOOT"], frames: [60],
      vo: "Benfica got one back in the sixty-fourth minute: Rafa Silva, per the written record. The footage shows the attack, the goal, and the graphic changing to two-two and, on the tie, three-four. It was as close as Benfica got. Sporting kept the one-goal lead on aggregate.",
      scene: { type: "photo", video: PH(B), start: 156, credit: PC(B), kicker: "64' · BENFICA 2-2 SPORTING CP · RAFA SILVA", callout: "2-2, and the tie\nstill 3-4", pos: "50% 50%" } },
    { id: "R09", part: "the ending", ref: "the tie in four numbers", src: ["WIKI"], frames: [60],
      vo: "First leg, Sporting two, Benfica one. Second leg, two-two. Four goals to three over the two matches, Sporting through.",
      scene: { type: "scorecard", home: "Benfica", away: "Sporting CP", score: "3 – 4", minute: "ON AGGREGATE", title: "Taça de Portugal · semi-final", date: "FIRST LEG 1-2 · SECOND LEG 2-2", scorers: [{ team: "Sporting CP", text: "Sporting through" }] } },
    // clip b 3:00-3:25: replays of the fourth goal, a Benfica player with arms spread 3:09, open play at 2-2 / (3-4) from 3:12; the narration claims no moment
    { id: "R10", part: "ending", ref: "honest limits over open play from the highlights", src: ["WIKI", "BENF", "FOOT"], frames: [60],
      vo: "Two honest limits. This video has no shot data for this match, because no open dataset used here covers it. It counts goals and cannot say who had the better chances. And the pictures are Benfica's own highlights, the match as the home club chose to show it.",
      scene: { type: "photo", video: PH(B), start: 180, credit: PC(B), kicker: "AFTER THE 2-2 · BENFICA'S OWN HIGHLIGHTS", callout: "Goals, not chances:\nthe limit of this record", pos: "50% 50%" } },
  ],
  transitions: [],
  thumbs: [],
};
