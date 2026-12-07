// Rival Lines recovery long-form (Dec 2026), built for the uploaded "Why Do Home Teams Win So Much?" renderer (ix* scenes, commit 9eb557c5e).
// Topic: do bookmakers know who will win? Every number is OUR OWN COUNT of football-data.co.uk results and the Bet365 home/draw/away prices stored beside them
// (data/longform/rival/pl-more.json, made by pl-more-compute.py; prices exist from 2002/03: 9,120 matches). Method: invert each price, scale the three so they add to 100%,
// call the shortest price the favourite. The one outside fact (Leicester's 5,000-1 title price, the punter and the bookmakers' loss) is from Wikipedia, "2015-16 Premier League", read 7 Dec 2026.
// We do not know when in the week each stored price was taken, and the video says so. Photos: ATTRIBUTIONS.json entries only, credited on screen. No match clips.
import { readFileSync } from "node:fs";

const J = JSON.parse(readFileSync(new URL("../../../../data/longform/rival/pl-more.json", import.meta.url), "utf8"));
const att = JSON.parse(readFileSync(new URL("../../../../src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json", import.meta.url), "utf8"));
const PH = (id) => `lf2/rival-lines/${att[id].file}`, PC = (id) => att[id].credit_line;
const FAV = J.fav_overall, B = J.fav_bins;
const FDSRC = "Our count of 9,120 Premier League matches with Bet365 prices, 2002/03 to 2025/26 · football-data.co.uk";

export const SOURCES = {
  FD: { title: "football-data.co.uk, England Premier League results and Bet365 prices, 2002/03 to 2025/26 (our own count: 9,120 matches)", url: "https://www.football-data.co.uk/englandm.php", retrieved: "2026-12-07" },
  WPL: { title: "Wikipedia: 2015-16 Premier League", url: "https://en.wikipedia.org/wiki/2015%E2%80%9316_Premier_League", retrieved: "2026-12-07" },
  PHOTO: { title: "Licensed photographs via Wikimedia Commons (credits on screen; public/lf2/rival-lines/ATTRIBUTIONS.json)", url: "https://commons.wikimedia.org/", retrieved: "2026-12-07" },
};

export const FOOTAGE = [];

export const EPISODE = {
  channel: "rival-lines", slug: "pl-favourites-rec", title: "Do Bookmakers Know Who Will Win? Leicester Were 5,000-1 (9,120 Matches)", target_minutes: 6,
  blurb: [
    "Bet365's favourite won 54.2% of 9,120 Premier League matches. We turned the bookmaker's prices into probabilities and checked them against what happened: when the odds said 40%, 50%, 60%, 70% and 80%, how often did the favourite really win?",
    "",
    "In this video: how prices become probabilities, how close they came to the results, how often the shortest-priced favourites still failed, and Leicester City's 5,000-1 title.",
    "",
    "Data: football-data.co.uk (results and Bet365 prices) and Wikipedia (2015-16 Premier League). Every figure except Leicester's price is our own count. We do not know when each stored price was taken. The narration is a synthetic voice; no fact or figure in this video is generated.",
  ],
  sound: { bed: null, dip_scenes: [] },
  beats: [
    { id: "F01", part: "the number", ref: "figure with its subject in sentence one", src: ["FD", "PHOTO"],
      vo: "Before the twenty fifteen, sixteen season, bookmakers offered five thousand to one on Leicester City winning the Premier League. Leicester won it. So do bookmakers know who will win? Across nine thousand, one hundred and twenty matches, Bet365's favourite won fifty-four percent.",
      scene: { type: "ixclip", bg: "plum", image: PH("lei-vardy-2015"), pos: "50% 0%", head: "The Favourite Wins 54.2%", bold: "54.2%", credit: `${PC("lei-vardy-2015")} · Leicester City v Sunderland, Sep 2015` } },
    { id: "F02", part: "the number", ref: "the stake: the surprise is what fails", src: ["FD"],
      vo: "That leaves forty-six percent. In every hundred matches, the favourite wins fifty-four, draws twenty-five and loses twenty-one. By the end you will know how close the prices came to the results, and how often the shortest-priced favourites still failed.",
      scene: { type: "ixdots", bg: "paper", title: "Every 100 Matches, By The Favourite", bold: "Favourite", groups: [{ n: 54, color: "home", label: "favourite wins · 54.2%" }, { n: 25, color: "draw", label: "draw · 24.7%" }, { n: 21, color: "away", label: "underdog wins · 21.1%" }], source: FDSRC } },
    { id: "F03", part: "the method", ref: "what a price is, said plainly", src: ["FD"],
      vo: "A bookmaker's price can be turned into a chance. We took Bet365's home, draw and away prices for every match, worked out the chance each one implies, and scaled the three so they add up to one hundred percent. That removes the bookmaker's margin. The shortest price is the favourite.",
      scene: { type: "ixquote", bg: "paper", text: "price in, probability out.", bold: "probability", sub: "invert each price · scale the three to 100% · shortest price = favourite · 9,120 matches from 2002/03", source: "football-data.co.uk" } },
    { id: "F04", part: "the test", ref: "the test, then the result", src: ["FD"],
      vo: "Here is the test. Group the favourites by the chance the prices gave them. Favourites priced at about forty percent won thirty-nine point nine. At about fifty, fifty point five. About sixty, sixty-one point eight. About seventy, seventy-one point six. And at about eighty, eighty-one point nine.",
      scene: { type: "ixbars", bg: "teal", title: "Price Said X. Result Said Y.", bold: "Result", max: 100, items: B.map((b) => ({ label: `Priced ~${Math.round(b.implied)}%`, sub: `${b.n.toLocaleString("en-GB")} matches`, value: b.win, color: "home" })), source: FDSRC } },
    { id: "F05", part: "the test", ref: "the same result as a picture", src: ["FD"],
      vo: "Plot price against result and the five points sit almost on the diagonal. In every group, the favourites' real win rate landed within two and a half points of the price.",
      scene: { type: "ixscatter", bg: "paper", title: "Price Against Result", bold: "Result", xmin: 30, xmax: 90, ymin: 30, ymax: 90, xlab: "Win chance the price implied (%)", ylab: "How often the favourite won (%)", diag: "price = result", hi: [], points: B.map((b) => ({ label: `~${Math.round(b.implied)}%`, x: b.implied, y: b.win })), source: FDSRC } },
    { id: "F06", part: "the test", ref: "the honest reading of the small gap", src: ["FD", "PHOTO"],
      vo: "Four of the five groups won slightly more often than their price said. We cannot tell you why. What we can say is that the prices were close to the truth.",
      scene: { type: "ixclip", bg: "plum", image: PH("lei-stadium"), head: "Close, Not Exact", bold: "Close", credit: `${PC("lei-stadium")} · King Power Stadium, 8 Aug 2015` } },
    { id: "F07", part: "the shortest prices", ref: "the extreme case", src: ["FD"],
      vo: "Take the shortest prices of all. Decimal odds of one point two five or less, where a four pound bet wins one. There were six hundred and eighty-one of those matches. The favourite won eighty-one point eight percent.",
      scene: { type: "ixstat", bg: "teal", value: J.fav_big.win, decimals: 1, suffix: "%", label: "favourites at odds of 1.25 or shorter won · 681 matches", source: FDSRC } },
    { id: "F08", part: "the shortest prices", ref: "what the percentage hides", src: ["FD"],
      vo: "Which means the other side of it. One hundred and twenty-four times, the biggest favourites on the board did not win.",
      scene: { type: "ixstat", bg: "plum", value: J.fav_big.not_win, decimals: 0, label: "times a favourite at 1.25 or shorter failed to win · 681 matches", source: FDSRC } },
    { id: "F09", part: "the shortest prices", ref: "where upsets come from", src: ["FD"],
      vo: "And most failures are not defeats. Of every hundred matches, the favourite drew twenty-five and lost twenty-one. The draw is the bookmakers' most underrated result.",
      scene: { type: "ixbars", bg: "teal", title: "What The Favourite Got", bold: "Got", max: 100, items: [{ label: "Win", value: FAV.win, color: "home" }, { label: "Draw", value: FAV.draw, color: "draw" }, { label: "Lose", value: FAV.loss, color: "away" }], source: FDSRC } },
    { id: "F10", part: "over time", ref: "is it changing", src: ["FD"],
      vo: "Has it changed? In two thousand and two to two thousand and ten, favourites won fifty-three point eight percent. Twenty ten to twenty twenty: fifty-four point three. Since then, fifty-four point six. Twenty-four seasons, and the answer barely moved.",
      scene: { type: "ixbars", bg: "teal", title: "Favourites Over Time", bold: "Time", max: 70, items: J.fav_blocks.map((b) => ({ label: b.name, sub: `${b.n.toLocaleString("en-GB")} matches`, value: b.win, color: "home" })), source: FDSRC } },
    { id: "F11", part: "the exception", ref: "the famous outlier, sourced", src: ["WPL", "PHOTO"],
      vo: "Back to Leicester. Bookmakers offered five thousand to one on the title before the season. Leicester won it. One punter turned twenty pounds into more than a hundred thousand, and the bookmakers lost up to twenty-five million pounds.",
      scene: { type: "ixclip", bg: "plum", image: PH("lei-southampton-2016"), head: "5,000-1: Leicester City", bold: "5,000-1", credit: `${PC("lei-southampton-2016")} · Leicester City v Southampton, 3 Apr 2016 · odds: Wikipedia, 2015-16 Premier League` } },
    { id: "F12", part: "the exception", ref: "why that does not test our result", src: ["WPL", "FD"],
      vo: "That was a price on the whole season, not on one match, and our data holds only match prices. So it does not test anything we measured. It is a reminder that a long price is not an impossible one.",
      scene: { type: "ixquote", bg: "paper", text: "a season price. not a match price.", bold: "not a match price", sub: "our 9,120 matches hold match prices only · season prices are a different bet", source: "" } },
    { id: "F13", part: "the limits", ref: "limits said plainly", src: ["FD"],
      vo: "Two limits. These are one bookmaker's prices as stored in the dataset, and we do not know when in the week each one was taken. And scaling the three chances to a hundred percent is one way to remove the margin. Other ways give slightly different numbers.",
      scene: { type: "ixquote", bg: "teal", text: "one bookmaker. one method.", bold: "one method", sub: "Bet365 prices as stored by football-data.co.uk · timing of each price unknown · margin removed by simple scaling", source: "" } },
    { id: "F14", part: "the verdict", ref: "answer the title question", src: ["FD"],
      vo: "So, do bookmakers know who will win? Not who. How likely. Their prices were close to what happened in twenty-four seasons of matches. And even so, nearly half of all favourites did not win.",
      scene: { type: "ixquote", bg: "teal", text: "they know how likely. not who.", bold: "how likely", sub: "favourite: win 54.2% · draw 24.7% · lose 21.1% · 9,120 matches", source: "" } },
    { id: "F15", part: "the verdict", ref: "closing question to the viewer", src: ["PHOTO"],
      vo: "One last question. What is the biggest upset you have seen? Tell us in the comments.",
      scene: { type: "ixclip", bg: "plum", image: PH("lei-mahrez"), pos: "50% 6%", head: "The Biggest Upset You Have Seen?", bold: "Upset", credit: `${PC("lei-mahrez")} · Riyad Mahrez, Leicester City, Aug 2014` } },
  ],
  thumbs: [
    {name: "thumb3-faceoff-5000", type: "ixface", bg: "red", items: [{k: "img", src: "lf2/rival-lines/lei-mahrez-cutout.png", x: 880, y: 0, w: 640, h: 1080, pos: "50% 0%"}, {k: "img", src: "lf2/rival-lines/lei-vardy-2015-cutout.png", x: 1230, y: -10, h: 1090}, {k: "crest", src: "lf2/rival-lines/crest-leicester.png", x: 60, y: 50, h: 250}, {k: "word", text: "5,000-1", x: 20, y: 330, w: 1000, size: 300, align: "left", color: "faceGold"}, {k: "word", text: "Bookmakers' price", x: 40, y: 640, w: 900, size: 80, align: "left"}, {k: "word", text: "Won the league", x: 40, y: 770, w: 900, size: 120, align: "center", color: "faceGold2", bg: "faceGold", rot: -2}], credit: `${PC("lei-vardy-2015")} · ${PC("lei-mahrez")}`},
    {name: "thumb1-favourites", type: "ixslip", tag: "Do bookmakers know?", slip: {head: "PRE-SEASON PRICE 2015/16", name: "Leicester City", line: "to win the Premier League", odds: "5,000-1", foot: "BOOKMAKERS' PRICE", stamp: "WON"}, cut: {src: "lf2/rival-lines/lei-vardy-2015-cutout.png", x: 1230, bottom: 0, h: 900}, credit: `${PC("lei-vardy-2015")} · Leicester City v Sunderland, Sep 2015`},
    {name: "thumb2-5000", type: "ixcollage", layout: "hero", photos: [{src: PH("lei-vardy-2015"), pos: "60% 20%"}, {src: PH("lei-mahrez"), pos: "50% 0%"}, {src: PH("lei-ranieri-appeal"), pos: "50% 20%"}], tag: "Do bookmakers know?", banner: "Leicester were 5,000-1", credit: `${PC("lei-vardy-2015")} · ${PC("lei-mahrez")} · ${PC("lei-ranieri-appeal")}`},
  ],
};
