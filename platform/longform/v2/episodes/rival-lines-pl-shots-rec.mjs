// Rival Lines recovery long-form (Dec 2026), built for the uploaded "Why Do Home Teams Win So Much?" renderer (ix* scenes, commit 9eb557c5e).
// Topic: do more shots win football matches? Every number is OUR OWN COUNT of football-data.co.uk results and shot counts
// (data/longform/rival/pl-more.json, made by pl-more-compute.py; shots exist from 2000/01: 9,880 matches). The data holds shot COUNTS, not shot quality, so the video says it cannot
// separate good shots from bad. The named example (Everton v West Brom, 13 Feb 2016) is read straight from the stored match row. No outside facts. Photos: ATTRIBUTIONS.json entries only. No match clips.
import { readFileSync } from "node:fs";

const J = JSON.parse(readFileSync(new URL("../../../../data/longform/rival/pl-more.json", import.meta.url), "utf8"));
const att = JSON.parse(readFileSync(new URL("../../../../src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json", import.meta.url), "utf8"));
const PH = (id) => `lf2/rival-lines/${att[id].file}`, PC = (id) => att[id].credit_line;
const M = J.more_shots, D2 = J.double_shots, ST = J.more_sot;
const FDSRC = "Our count of 9,880 Premier League matches with shot counts, 2000/01 to 2025/26 · football-data.co.uk";

export const SOURCES = {
  FD: { title: "football-data.co.uk, England Premier League results and shot counts, 2000/01 to 2025/26 (our own count: 9,880 matches)", url: "https://www.football-data.co.uk/englandm.php", retrieved: "2026-12-07" },
  PHOTO: { title: "Licensed photographs via Wikimedia Commons (credits on screen; public/lf2/rival-lines/ATTRIBUTIONS.json)", url: "https://commons.wikimedia.org/", retrieved: "2026-12-07" },
};

export const FOOTAGE = [];

export const EPISODE = {
  channel: "rival-lines", slug: "pl-shots-rec", title: "Can a Team With 34 Shots Lose to One With 5? 9,880 Premier League Games", target_minutes: 6,
  blurb: [
    "The Premier League team with more shots wins just 50.2% of its matches, and loses 25.1%. We counted shots and results in 9,880 Premier League matches from 2000/01 to 2025/26 to see how much a shot count really tells you, and what happens when a team has twice as many shots as its opponent.",
    "",
    "In this video: how often more shots means a win, how often double the shots still loses, the match where one team had 34 shots to five and lost, and why shots on target tell you more.",
    "",
    "Data: football-data.co.uk (results and shot counts). Every figure is our own count. The data holds shot counts, not shot quality, so the video does not claim to measure it. The narration is a synthetic voice; no fact or figure in this video is generated.",
  ],
  sound: { bed: null, dip_scenes: [] },
  beats: [
    { id: "S01", part: "the number", ref: "figure with its subject in sentence one", src: ["FD"],
      vo: "Everton had thirty-four shots. West Bromwich Albion had five. West Brom won one-nil. So do more shots win football matches? Across nine thousand, eight hundred and eighty Premier League games, the team with more shots wins just fifty point two percent.",
      scene: { type: "ixclip", bg: "plum", image: PH("ha-fulham-3"), head: "34 Shots Lost To 5", bold: "34 Shots", credit: `${PC("palmer-2024")} · Cole Palmer, Chelsea, Nov 2024` } },
    { id: "S02", part: "the number", ref: "the stake", src: ["FD"],
      vo: "More shots wins half its matches and loses a quarter. We counted every shot in nine thousand, eight hundred and eighty matches to find out how much a shot count really tells you. By the end you will know what twice the shots is worth, and why a shot count can mislead.",
      scene: { type: "ixdots", bg: "paper", title: "The Team With More Shots: Every 100 Matches", bold: "More Shots", groups: [{ n: 50, color: "home", label: "win · 50.2%" }, { n: 25, color: "draw", label: "draw · 24.7%" }, { n: 25, color: "away", label: "lose · 25.1%" }], source: FDSRC } },
    { id: "S03", part: "the data", ref: "what was counted", src: ["FD"],
      vo: "Here is what we counted. Every Premier League match from the two thousand and one season to twenty twenty-five, twenty-six with shot counts for both teams. For each, the team with more shots, and whether it won, drew or lost.",
      scene: { type: "ixquote", bg: "paper", text: "9,880 matches. one shot count each.", bold: "shot count", sub: "26 seasons, 2000/01 to 2025/26 · matches with equal shots left out of the first comparison", source: "football-data.co.uk" } },
    { id: "S04", part: "twice the shots", ref: "the strong version of the claim", src: ["FD"],
      vo: "Now a stronger test. Matches where a team had at least twice as many shots as its opponent. There were three thousand, seven hundred and twelve of them. Those teams won sixty point two percent, drew twenty-three point seven and lost sixteen point two.",
      scene: { type: "ixbars", bg: "teal", title: "At Least Twice The Shots", bold: "Twice", max: 100, items: [{ label: "Win", sub: `${D2.n.toLocaleString("en-GB")} matches`, value: D2.win, color: "home" }, { label: "Draw", value: D2.draw, color: "draw" }, { label: "Lose", value: D2.loss, color: "away" }], source: FDSRC } },
    { id: "S05", part: "twice the shots", ref: "a small percentage made concrete", src: ["FD"],
      vo: "Sixteen percent sounds small. It was six hundred matches. Six hundred times, a team had at least double the shots, and still lost.",
      scene: { type: "ixstat", bg: "plum", value: D2.loss_n, decimals: 0, label: "matches lost by a team with at least twice the shots · of 3,712", source: FDSRC } },
    { id: "S06", part: "twice the shots", ref: "the named extreme, read from the row", src: ["FD"],
      vo: "Back to that match. It is the biggest shot gap in a match the bigger side lost. Everton against West Bromwich Albion, the thirteenth of February twenty sixteen. Thirty-four shots to five. West Brom won one-nil.",
      scene: { type: "ixbars", bg: "teal", title: "Everton 0-1 West Brom, 13 Feb 2016", bold: "34", max: 40, unit: "", decimals: 0, items: [{ label: "Everton", sub: "shots", value: 34, color: "home" }, { label: "West Brom", sub: "shots", value: 5, color: "away" }], source: "Match row as recorded in football-data.co.uk · full time Everton 0, West Brom 1" } },
    { id: "S07", part: "on target", ref: "the better measure, counted", src: ["FD"],
      vo: "A shot that goes nowhere counts the same as one the goalkeeper has to save. So count only shots on target. The team with more shots on target wins fifty-eight percent of the time, and loses seventeen point eight.",
      scene: { type: "ixbars", bg: "teal", title: "More Shots On Target", bold: "On Target", max: 100, items: [{ label: "Win", sub: `${ST.n.toLocaleString("en-GB")} matches`, value: ST.win, color: "home" }, { label: "Draw", value: ST.draw, color: "draw" }, { label: "Lose", value: ST.loss, color: "away" }], source: `${FDSRC} · matches with unequal shots on target` } },
    { id: "S08", part: "on target", ref: "winners and losers compared", src: ["FD"],
      vo: "Across all of those matches, the winning team averaged thirteen point nine shots. The losing team, ten point six. A gap of about three shots.",
      scene: { type: "ixbars", bg: "teal", title: "Average Shots: Winner And Loser", bold: "Winner", max: 20, unit: "", decimals: 1, items: [{ label: "Winning team", value: J.avg_shots_winner, color: "home" }, { label: "Losing team", value: J.avg_shots_loser, color: "away" }], source: `${FDSRC} · drawn matches left out` } },
    { id: "S09", part: "what a shot is worth", ref: "a concrete conversion", src: ["FD"],
      vo: "So how many shots does it take to score? Nine point oh, across all those games. And three point nine of them on target, per goal.",
      scene: { type: "ixstat", bg: "teal", value: J.shots_per_goal, decimals: 1, label: "shots per goal, all teams · 3.9 on target per goal", source: FDSRC } },
    { id: "S10", part: "what a shot is worth", ref: "the surprise, counted", src: ["FD"],
      vo: "And here is the part that surprises people. In a third of the matches that had a winner and uneven shots, the team that won had fewer of them. Thirty-three point four percent.",
      scene: { type: "ixstat", bg: "plum", value: J.winner_fewer_shots_pct_all, decimals: 1, suffix: "%", label: "of decided matches were won by the team with fewer shots", source: `${FDSRC} · draws and equal shot counts left out` } },
    { id: "S11", part: "the limits", ref: "limits said plainly", src: ["FD"],
      vo: "Why? Our data holds a count. It does not hold where the shot was taken, how hard it was hit or how good the chance was. A tap-in and a shot from the halfway line both count as one. So a shot count cannot tell the quality of the shots apart from the quantity.",
      scene: { type: "ixquote", bg: "paper", text: "a count. not a chance.", bold: "not a chance", sub: "no location, no shot quality, no minutes: shots counted as one each", source: "" } },
    { id: "S12", part: "the verdict", ref: "answer the title question", src: ["FD"],
      vo: "So, do more shots win football matches? More often than not, but not by much. Half the time, with a quarter lost. Twice the shots gets you to sixty percent. On target gets you to fifty-eight. Nothing in these numbers gets close to a guarantee.",
      scene: { type: "ixquote", bg: "teal", text: "helps. never guarantees.", bold: "never guarantees", sub: "more shots: win 50.2% · twice the shots: 60.2% · more on target: 58.0%", source: "" } },
    { id: "S13", part: "the verdict", ref: "closing question to the viewer", src: ["PHOTO"],
      vo: "One last question. Which match did your team lose where it had all the shots? Tell us in the comments.",
      scene: { type: "ixclip", bg: "plum", image: PH("ha-benrahma"), pos: "50% 70%", head: "The Match You Lost With All The Shots?", bold: "All The Shots", credit: `${PC("ha-benrahma")} · West Ham United, 7 May 2023` } },
  ],
  thumbs: [
    {name: "thumb3-faceoff-shots", type: "ixface", bg: "red", items: [{k: "crest", src: "lf2/rival-lines/crest-everton.png", x: 90, y: 70, h: 470}, {k: "crest", src: "lf2/rival-lines/crest-westbrom.png", x: 1250, y: 60, h: 520}, {k: "word", text: "V", x: 860, y: 190, w: 200, size: 200, align: "center", color: "faceGold"}, {k: "word", text: "34", x: -80, y: 520, w: 800, size: 380, align: "center"}, {k: "word", text: "5", x: 1070, y: 520, w: 800, size: 380, align: "center", color: "faceGold"}, {k: "word", text: "The 5 won 1-0", x: 360, y: 905, w: 1200, size: 110, align: "center", color: "faceGold2", bg: "faceGold", rot: -2}]},
    {name: "thumb2-34-5", type: "ixvs", left: {n: 34, label: "Everton shots", tone: "away"}, right: {n: 5, label: "West Brom shots", tone: "red"}, tag: "Everton v West Brom", banner: "The 5 won 1-0"},
    {name: "thumb1-shots", type: "ixcollage", layout: "triptych", photos: [{src: PH("palmer-2024"), pos: "50% 0%"}, {src: PH("ha-benrahma"), pos: "50% 35%"}, {src: PH("ps-kane-2018-a"), pos: "50% 25%"}], tag: "More shots wins?", banner: "Only 50.2% of the time", credit: `${PC("palmer-2024")} · ${PC("ha-benrahma")} · ${PC("ps-kane-2018-a")}`},
  ],
};
