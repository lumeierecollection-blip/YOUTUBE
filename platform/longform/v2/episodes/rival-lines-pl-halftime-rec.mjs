// Rival Lines recovery long-form (Dec 2026), built for the uploaded "Why Do Home Teams Win So Much?" renderer (ix* scenes, commit 9eb557c5e).
// Topic: can a Premier League team win after trailing at half-time? Every number is OUR OWN COUNT of football-data.co.uk results
// (data/longform/rival/pl-more.json, made by pl-more-compute.py). Half-time scores exist from 1995/96. Nothing else is claimed:
// the data holds scores, not minutes, shots or substitutions, so the video says it cannot explain WHY teams come back.
// Photos: only entries in public/lf2/rival-lines/ATTRIBUTIONS.json (CC0 / CC BY / CC BY-SA), credited on screen. No match clips.
import { readFileSync } from "node:fs";

const J = JSON.parse(readFileSync(new URL("../../../../data/longform/rival/pl-more.json", import.meta.url), "utf8"));
const att = JSON.parse(readFileSync(new URL("../../../../src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json", import.meta.url), "utf8"));
const PH = (id) => `lf2/rival-lines/${att[id].file}`, PC = (id) => att[id].credit_line;
const H = J.ht;
const FDSRC = "Our count of 11,780 Premier League matches with a half-time score, 1995/96 to 2025/26 · football-data.co.uk";

export const SOURCES = {
  FD: { title: "football-data.co.uk, England Premier League results 1993/94 to 2025/26 (our own count; half-time scores from 1995/96: 11,780 matches)", url: "https://www.football-data.co.uk/englandm.php", retrieved: "2026-12-07" },
  PHOTO: { title: "Licensed photographs via Wikimedia Commons (credits on screen; public/lf2/rival-lines/ATTRIBUTIONS.json)", url: "https://commons.wikimedia.org/", retrieved: "2026-12-07" },
};

export const FOOTAGE = [];

export const EPISODE = {
  channel: "rival-lines", slug: "pl-halftime-rec", title: "Can a Team Win After Trailing 3-0 at Half-Time? 11,780 Premier League Matches", target_minutes: 6,
  blurb: [
    "Premier League teams that are losing at half-time win only 7.4% of the time: 510 comebacks from 6,931 teams. We counted every Premier League result with a half-time score, from 1995/96 to 2025/26, to find out how bad the half-time scoreline really is, and when a comeback becomes almost impossible.",
    "",
    "In this video: the odds at 1-0, 2-0 and 3-0 down, whether home teams come back more often than away teams, and the three times a team won from three goals behind.",
    "",
    "Data: football-data.co.uk (results and half-time scores). Every figure is our own count; the data holds scores only, so the video does not explain why teams come back. The narration is a synthetic voice; no fact or figure in this video is generated.",
  ],
  sound: { bed: null, dip_scenes: [] },
  beats: [
    { id: "T01", part: "the number", ref: "figure with its subject in sentence one", src: ["FD", "PHOTO"],
      vo: "Three times, a Premier League team has been three goals down at half-time and still won the match. But most teams that are losing at half-time never get close. They win just seven point four percent of the time: five hundred and ten comebacks, out of six thousand, nine hundred and thirty-one teams.",
      scene: { type: "ixstat", bg: "teal", value: 3, decimals: 0, label: "times a team has won after trailing by three at half-time", sub: { value: "7.4%", caption: "of teams losing at half-time won: 510 of 6,931" }, cut: { src: "lf2/rival-lines/ha-fulham-3-cutout.png", x: 180, bottom: 70, h: 700, px: 560, py: 560, tx: 1180, ty: 300, px2: 900, py2: 700, tx2: 1180, ty2: 640 }, source: `${FDSRC} · photo: Fulham players, Craven Cottage, 10 May 2025, Timmy96, CC0` } },
    { id: "T02", part: "the number", ref: "the stake: what the viewer will learn", src: ["FD"],
      vo: "So when your team walks off behind, how bad is it really? We counted every result since nineteen ninety-five. By the end you will know the odds at one, two and three goals down, and where hoping stops being worth it.",
      scene: { type: "ixdots", bg: "paper", title: "Losing At Half-Time: Every 100 Teams", bold: "Losing", groups: [{ n: 7, color: "home", label: "win · 7.4%" }, { n: 17, color: "draw", label: "draw · 16.7%" }, { n: 76, color: "away", label: "lose · 76.0%" }], source: FDSRC } },
    { id: "T03", part: "the data", ref: "what was counted, said plainly", src: ["FD"],
      vo: "Here is what we counted. Every Premier League match from the nineteen ninety-five, ninety-six season to twenty twenty-five, twenty-six that has a half-time score: eleven thousand, seven hundred and eighty matches. We compare the score at half-time with the score at full time. That is all the data holds.",
      scene: { type: "ixquote", bg: "paper", text: "11,780 matches. two scores each.", bold: "two scores", sub: "the half-time score and the full-time score · 31 seasons, 1995/96 to 2025/26", source: "football-data.co.uk" } },
    { id: "T04", part: "the baseline", ref: "the mirror case first", src: ["FD"],
      vo: "Start with the teams in front. A team leading at half-time wins seventy-six percent of the time, draws sixteen point seven percent and loses seven point four. It is the mirror image of the losing teams, because every match has one side ahead.",
      scene: { type: "ixbars", bg: "teal", title: "Leading At Half-Time", bold: "Leading", max: 100, items: [{ label: "Win", sub: `${H.teams_leading.n.toLocaleString("en-GB")} teams`, value: H.teams_leading.win, color: "home" }, { label: "Draw", value: H.teams_leading.draw, color: "draw" }, { label: "Lose", value: H.teams_leading.loss, color: "away" }], source: FDSRC } },
    { id: "T05", part: "the baseline", ref: "level is not even close to behind", src: ["FD", "PHOTO"],
      vo: "Level at half-time, the result splits almost evenly. Thirty-one point three percent win, thirty-seven point four draw and thirty-one point three lose. So the half-time score matters. Being behind is worth far less than being level.",
      scene: { type: "ixclip", bg: "plum", image: PH("ha-crowd-cincinnati"), head: "Level At Half-Time: 31 · 37 · 31", bold: "Level", credit: `${PC("ha-crowd-cincinnati")} · FC Cincinnati v Harrisburg City Islanders, 2016 (not the Premier League)` } },
    { id: "T06", part: "how far behind", ref: "the size of the deficit", src: ["FD"],
      vo: "Now the margin. A team one goal down at half-time wins nine point four percent of the time and draws twenty-one point four. A team two or more goals down wins two percent and draws four point five.",
      scene: { type: "ixbars", bg: "teal", title: "How Far Behind?", bold: "Behind", max: 30, items: [{ label: "One down", sub: "win", value: H.trailing_by_one.win, color: "home" }, { label: "One down", sub: "draw", value: H.trailing_by_one.draw, color: "draw" }, { label: "Two+ down", sub: "win", value: H.trailing_by_two_plus.win, color: "home" }, { label: "Two+ down", sub: "draw", value: H.trailing_by_two_plus.draw, color: "draw" }], source: `${FDSRC} · 4,985 teams one down, 1,946 two or more down` } },
    { id: "T07", part: "how far behind", ref: "a small percentage made concrete", src: ["FD"],
      vo: "Two percent sounds like nothing. In thirty-one seasons, a team that was two or more goals down at half-time won the match thirty-nine times. In one thousand, nine hundred and forty-six attempts.",
      scene: { type: "ixstat", bg: "plum", value: 39, decimals: 0, label: "wins from two or more goals down at half-time, in 1,946 attempts", source: FDSRC } },
    { id: "T08", part: "how far behind", ref: "the named extreme cases, read from the rows", src: ["FD"],
      vo: "Three of those wins came from three goals down. Tottenham against Manchester United, in September two thousand and one: three-nil at half-time, five-three to United at full time. Wolves against Leicester, in October two thousand and three. And Bournemouth against Luton, in March two thousand and twenty-four. Never more than three.",
      scene: { type: "ixquote", bg: "teal", text: "three goals down. three comebacks.", bold: "three comebacks", sub: "Tottenham 3-5 Man United, 29 Sep 2001 · Wolves 4-3 Leicester, 25 Oct 2003 · Bournemouth 4-3 Luton, 13 Mar 2024 · half-time 3-0, 0-3 and 0-3", source: "Match results as recorded in football-data.co.uk" } },
    { id: "T09", part: "home or away", ref: "the split by venue", src: ["FD", "PHOTO"],
      vo: "Does it matter where you are? A home team behind at half-time wins ten point two percent of the time. An away team in the same position, five point four. Nearly twice as often at home.",
      scene: { type: "ixbars", bg: "teal", title: "Behind At Half-Time: Home Or Away?", bold: "Home Or Away", max: 20, items: [{ label: "Home team", sub: `${H.home_trailing.n.toLocaleString("en-GB")} teams`, value: H.home_trailing.win, color: "home" }, { label: "Away team", sub: `${H.away_trailing.n.toLocaleString("en-GB")} teams`, value: H.away_trailing.win, color: "away" }], source: FDSRC } },
    { id: "T10", part: "home or away", ref: "the limit of the data, said plainly", src: ["FD"],
      vo: "Why? Our results cannot say. They hold the two scores, not the minutes, not the shots, not who came off the bench. The crowd, a half-time team talk, a change of tactics: those would all be guesses, and we would rather tell you that than guess.",
      scene: { type: "ixquote", bg: "paper", text: "why? our data cannot say.", bold: "cannot say", sub: "scores only: no minutes, no shots, no substitutions", source: "" } },
    { id: "T11", part: "over time", ref: "is it changing", src: ["FD"],
      vo: "Is it changing? Here is the share of losing teams that came back, season by season. For most of the thirty-one seasons it sits between four and nine percent. The three highest are the last three: ten point six, eleven point eight and nine point seven.",
      scene: { type: "ixline", bg: "paper", title: "Comebacks, Season By Season", bold: "Season By Season", xs: J.ht_trail_seasons, xstep: 4, ymin: 0, ymax: 14, unit: "%", series: [{ name: "losing teams that won", color: "home", vals: J.ht_trail_win_by_season }], source: `${FDSRC} · about 220 losing teams per season` } },
    { id: "T12", part: "over time", ref: "the honest caution on the trend", src: ["FD"],
      vo: "Be careful with that. About two hundred and twenty teams are behind at half-time in a season, so one season can swing by a point or two by chance. Three high seasons in a row are worth watching. They do not prove a change.",
      scene: { type: "ixquote", bg: "teal", text: "worth watching. not proof.", bold: "not proof", sub: "about 220 teams trail at half-time each season; a small sample moves a lot", source: "" } },
    { id: "T13", part: "the other side", ref: "the surprise: leading is not safe", src: ["FD", "PHOTO"],
      vo: "The same numbers hold a warning for the team in front. One goal up at half-time wins sixty-nine point one percent of the time. About three in ten do not win.",
      scene: { type: "ixstat", bg: "teal", value: H.one_goal_lead.win, decimals: 1, suffix: "%", label: "of teams one goal up at half-time won · 4,985 teams", source: FDSRC } },
    { id: "T14", part: "the verdict", ref: "answer the title question", src: ["FD"],
      vo: "So, can a Premier League team come back from behind at half-time? Yes, about seven times in a hundred. One goal down, nine in a hundred. Two goals down, two. Three goals down has happened three times, and it has never been more.",
      scene: { type: "ixquote", bg: "teal", text: "possible. just rare.", bold: "rare", sub: "behind at half-time: win 7.4% · draw 16.7% · lose 76.0%", source: "" } },
    { id: "T15", part: "the verdict", ref: "closing question to the viewer", src: ["PHOTO"],
      vo: "One last question. What is the best comeback you have seen your team make? Tell us in the comments.",
      scene: { type: "ixclip", bg: "plum", image: PH("ha-benrahma"), pos: "50% 70%", head: "The Best Comeback You Have Seen?", bold: "Comeback", credit: `${PC("ha-benrahma")} · West Ham United, 7 May 2023` } },
  ],
  thumbs: [
    {name: "thumb3-faceoff-wolves", type: "ixface", bg: "red", items: [{k: "crest", src: "lf2/rival-lines/crest-wolves.png", x: 300, y: 40, h: 300}, {k: "crest", src: "lf2/rival-lines/crest-leicester.png", x: 1260, y: 40, h: 300}, {k: "word", text: "V", x: 860, y: 90, w: 200, size: 190, align: "center", color: "faceGold"}, {k: "word", text: "Half-time", x: 73, y: 370, w: 800, size: 80, align: "center"}, {k: "word", text: "0-3", x: 73, y: 450, w: 800, size: 400, align: "center"}, {k: "word", text: "Full-time", x: 1010, y: 370, w: 800, size: 80, align: "center", color: "faceGold"}, {k: "word", text: "4-3", x: 1010, y: 450, w: 800, size: 400, align: "center", color: "faceGold"}, {k: "word", text: "Only 7.4% win from here", x: 300, y: 890, w: 1320, size: 100, align: "center", color: "faceGold2", bg: "faceGold", rot: -1.5}]},
    {name: "thumb4-faceoff-spurs", type: "ixface", bg: "red", items: [{k: "crest", src: "lf2/rival-lines/crest-tottenham.png", x: 390, y: 30, h: 340, halo: true}, {k: "crest", src: "lf2/rival-lines/crest-manutd.png", x: 1250, y: 40, h: 320}, {k: "word", text: "V", x: 860, y: 90, w: 200, size: 190, align: "center", color: "faceGold"}, {k: "word", text: "Half-time", x: 73, y: 370, w: 800, size: 80, align: "center"}, {k: "word", text: "3-0", x: 73, y: 450, w: 800, size: 400, align: "center"}, {k: "word", text: "Full-time", x: 1010, y: 370, w: 800, size: 80, align: "center", color: "faceGold"}, {k: "word", text: "3-5", x: 1010, y: 450, w: 800, size: 400, align: "center", color: "faceGold"}, {k: "word", text: "3 goals down. Still won.", x: 300, y: 890, w: 1320, size: 100, align: "center", color: "faceGold2", bg: "faceGold", rot: -1.5}]},
    {name: "thumb2-comeback", type: "ixboard", from: {label: "HALF-TIME", score: "3 - 0"}, to: {label: "FULL-TIME", score: "3 - 5"}, teams: "Tottenham v Man United · 29 Sep 2001", tag: "3 goals down. Still won.", stamp: "It has happened 3 times"},
    {name: "thumb1-halftime", type: "ixboard", from: {label: "HALF-TIME", score: "0 - 3"}, to: {label: "FULL-TIME", score: "4 - 3"}, teams: "Wolves v Leicester · 25 Oct 2003", tag: "Losing at half-time?", stamp: "Only 7.4% win"},
  ],
};
