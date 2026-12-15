// The Last Clause (registry key court-and-spotlight): Nvidia's CEO resignation and reinstatement, built 2026-12-15.
// REVIEW RENDER ONLY: there is no entry for this slug in data/uploads/long-plan.json, so pilot-render.yml's upload step exits.
//
// Topic and shape from Moon's long-forms ("Adobe Is Completely F*cked.", "George Orwell Tried To Warn You"): the named company and the
// strongest documented claim in line one, the stakes in line two, a watch-contract by about 30 s, then the dated chain of events.
// Built to the channel audit (reverse-engineering/channel-audit/report/FINDINGS-2026-12-15.md on claude/remaster-2026-12): Moon narrates
// at 177-189 words a minute in 14-17 word sentences and masters at -16 to -20 LUFS; our earlier Last Clause videos ran 137-164 words a
// minute in 11-12 word sentences at -17.
//
// Every sentence is from Nvidia's own SEC filings (text stored in docs/the-last-clause/nvidia/raw on claude/remaster-2026-12; facts.json there
// checks each claim verbatim): 8-K of 11 Nov (resignation, Kress interim), 8-K of 22 Nov (reinstatement), 8-K of 7 Dec (reason, $189M
// forfeited, $1 salary), NT 10-Q of 4 Dec (investigation from 8 Nov, late filing, material weaknesses, "tone at the top", "no longer be
// relied upon"). The market value is one outlet's figure (Businessday) and is narrated as reported and approximate.
// Pictures: Commons photos (credited from ATTRIBUTIONS.json), document cards drawn from the filings' own text with the sentence being read
// highlighted (lc-nv-doc-*), and Pixabay clips labelled illustrative. Chapter cards sit on the filing of their date, and the closing question on
// the two filings it asks about (run 49594874575's vision gate rejected the building and seal photos behind date-only lines).

const BUG = "Primary sources: NVIDIA SEC filings (8-K, NT 10-Q) · sec.gov";
const ILLUS = "Footage: Pixabay Content License · illustrative";
export const SOURCES = {
  E: { title: "NVIDIA Corporation, Form 8-K, event of 11 November 2026 (Item 5.02)", url: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvda-20261111.htm" },
  R: { title: "NVIDIA Corporation, Form 8-K, event of 22 November 2026 (Item 5.02)", url: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nvda-20261122.htm" },
  C: { title: "NVIDIA Corporation, Form 8-K, event of 7 December 2026 (Item 5.02)", url: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000100/nvda-20261207.htm" },
  T: { title: "NVIDIA Corporation, Form 12b-25 (NT 10-Q), filed 4 December 2026", url: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm" },
  B: { title: "Businessday, 'Corporate Governance Lessons from the NVIDIA Debacle' (market value figures)", url: "https://businessday.ng/backpage/article/corporate-governance-lessons-from-the-nvidia-debacle/" },
};
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";
const ATT = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/court-and-spotlight/ATTRIBUTIONS.json"), "utf8"));
const PH = (id) => `lf2/court-and-spotlight/${id}.jpg`, CR = (id) => ATT[id].credit_line;
const fp = (id) => `lf2/footage/lc14-${id}.mp4`;
const W = (w, dt = 0, n) => ({ $w: w, dt, ...(n ? { n } : {}) });

const F = (id, q, alt) => ({ id: `lc14-${id}`, q, alt, plain: true, optional: true });
export const FOOTAGE_EXCLUDE = /castle|temple|palace|pagoda|shrine|selfie|landscape|nature|wedding|christmas|halloween|beach|\bsea\b|ocean|forest|animal|\bdog\b|\bcat\b|bird|fitness|workout|astrology|zodiac|cartoon|animation|game|gaming/i;
export const FOOTAGE = [
  F("board", "business meeting boardroom", ["boardroom meeting", "executives meeting table"]),
  F("stocks", "stock market", ["financial chart", "stock exchange"]),
  F("money", "counting money", ["dollar bills", "money"]),
  F("docs", "documents office", ["paperwork", "documents"]),
  F("sign", "signing document pen", ["signature pen", "signing contract"]),
  F("typing", "typing keyboard", ["laptop typing", "keyboard"]),
  F("chip", "computer chip", ["microchip", "circuit board"]),
  F("servers", "server room", ["data center", "server racks"]),
];
const shot = (at, pic, caption, extra = {}) => pic.startsWith("lc-")
  ? { at, image: PH(pic), credit: CR(pic), zoom: [1.03, 1.12], caption, ...extra }
  : { at, video: fp(pic), ss: 0.3, zoom: [1.0, 1.12], caption, credit: ILLUS, ...extra };
const plate = (pic, o = 0.4) => pic.startsWith("lc-") ? { image: PH(pic), opacity: o } : { video: fp(pic), ss: 0.5, opacity: o };
const RULE = [{ date: "8 NOV 2026", text: "Investigation" }, { date: "11 NOV", text: "Resignation" }, { date: "22 NOV", text: "Reinstated" }, { date: "4 DEC", text: "Late filing" }];
const reel = (id, part, src, vo, shots, status = "official") => ({ id, part, src, frames: [60], vo, scene: { type: "reel", status, bug: BUG, shots } });
const chapter = (id, part, src, vo, words, plateId, playhead) => ({ id, part, src, frames: [60], vo, scene: { type: "chapter", status: "official", bug: BUG, kicker: "THE LAST CLAUSE", plate: plate(plateId, 0.4), words, rule: RULE, playhead } });

const beats = [
  reel("H1", "cold open", ["E", "R"], "This is Nvidia. On the eleventh of November 2026, its board accepted the resignation of its chief executive, Jensen Huang, effective immediately, and eleven days later the same board reinstated him.", [
    shot(0, "lc-nv-hq", ""), shot(W("board", -0.1), "board", "THE BOARD"), shot(W("Jensen", -0.1), "lc-nv-jensen", "JENSEN HUANG"),
    shot(W("immediately", -0.2), "lc-nv-doc-resign", "8-K · 11 NOVEMBER"), shot(W("reinstated", -0.2), "lc-nv-doc-reinstate", "8-K · 22 NOVEMBER")], "finding"),
  reel("H2", "cold open", ["C", "T"], "Nvidia's own filing says he resigned because of his violations of the company's Code of Conduct and its Conflict of Interest Policy, and on the fourth of December Nvidia told the regulator it could not file its quarterly report on time.", [
    shot(0, "lc-nv-doc-violations", "IN NVIDIA'S OWN WORDS"), shot(W("fourth", -0.2), "lc-sec-seal", "4 DECEMBER"), shot(W("quarterly", -0.2), "lc-nv-doc-late", "THE LATE FILING")]),
  reel("H3", "cold open", ["B"], "Over roughly the same weeks, the company's market value fell by about two and a half trillion dollars, and by the end of this you will know what the filings say happened, in the order it happened, and what they still leave open.", [
    shot(0, "stocks", "ABOUT $2.5 TRILLION · REPORTED"), shot(W("filings", -0.2), "docs", "THE FILINGS"), shot(W("order", -0.2), "lc-nv-campus", "IN ORDER")]),
  chapter("L01", "the investigation", ["T"], "It began on the eighth of November.", [{ text: "8 NOVEMBER", at: 4 }, { text: "2026", at: W("November", 0) }], "board", 0),
  reel("L02", "the investigation", ["T"], "Following media reports, Nvidia's board started an independent investigation into Huang's relationship with a former executive of a company called Megaspeed International, and the independent members of the board hired outside counsel to run it under their oversight.", [
    shot(0, "lc-nv-doc-probe", "NT 10-Q · 4 DECEMBER"), shot(W("independent", -0.2, 2), "board", "INDEPENDENT DIRECTORS"), shot(W("counsel", -0.2), "docs", "OUTSIDE COUNSEL")]),
  chapter("L03", "the resignation", ["E"], "Three days later came the eleventh of November.", [{ text: "11 NOVEMBER", at: 4 }, { text: "2026", at: W("November", 0) }], "lc-nv-doc-resign", 1),
  reel("L04", "the resignation", ["E"], "That day the board accepted Huang's resignation as president, chief executive and member of the board, effective immediately, and appointed the chief financial officer, Colette Kress, as interim chief executive while it searched for a new one.", [
    shot(0, "lc-nv-doc-resign", "8-K · 11 NOVEMBER"), shot(W("Kress", -0.2), "lc-nv-hq", "COLETTE KRESS · INTERIM CEO"), shot(W("searched", -0.2), "sign", "A SEARCH FOR A NEW CEO")]),
  chapter("L05", "the return", ["R"], "Then came the twenty-second of November.", [{ text: "22 NOVEMBER", at: 4 }, { text: "2026", at: W("November", 0) }], "lc-nv-doc-reinstate", 2),
  reel("L06", "the return", ["R"], "Eleven days after he left, the board reinstated Huang as president, chief executive and member of the board, again effective immediately, and Kress went back to being only the chief financial officer.", [
    shot(0, "lc-nv-doc-reinstate", "8-K · 22 NOVEMBER"), shot(W("reinstated", -0.2), "lc-nv-jensen", "REINSTATED"), shot(W("Kress", -0.2), "lc-nv-hq", "BACK TO CFO")], "finding"),
  reel("L07", "the reason", ["C"], "A filing on the seventh of December put the reason in writing: Huang resigned because of his violations of the Code of Conduct and the Conflict of Interest Policy, and on resigning he forfeited all of his unvested equity awards, valued at about one hundred and eighty-nine million dollars.", [
    shot(0, "lc-nv-doc-violations", "8-K · 7 DECEMBER"), shot(W("forfeited", -0.2), "lc-nv-doc-pay", "ABOUT $189 MILLION FORFEITED"), shot(W("hundred", -0.2), "money", "$189 MILLION")], "finding"),
  reel("L08", "the reason", ["C"], "With his return, his annual base salary was cut to one dollar, and he agreed to take part in no cash incentive plan through the end of fiscal 2028 and to receive no new equity awards in that year's pay round.", [
    shot(0, "lc-nv-doc-salary", "SALARY: $1"), shot(W("cash", -0.2), "money", "NO CASH INCENTIVE"), shot(W("equity", -0.2), "stocks", "NO NEW EQUITY AWARDS")]),
  chapter("L09", "the filing", ["T"], "And then came the fourth of December.", [{ text: "4 DECEMBER", at: 4 }, { text: "2026", at: W("December", 0) }], "lc-nv-doc-late", 3),
  reel("L10", "the filing", ["T"], "That day Nvidia filed a notice saying it was unable to file its quarterly report for the period that ended on the twenty-fifth of October by the prescribed due date.", [
    shot(0, "lc-nv-doc-late", "NT 10-Q · 4 DECEMBER"), shot(W("quarterly", -0.2), "lc-sec-seal", "THE SEC"), shot(W("due", -0.2), "typing", "PAST THE DEADLINE")]),
  reel("L11", "the filing", ["T"], "In the same notice Nvidia said it had identified material weaknesses in its internal control over financial reporting, including that senior management failed to set an appropriate tone at the top.", [
    shot(0, "lc-nv-doc-tone", "\"TONE AT THE TOP\""), shot(W("material", -0.2), "docs", "MATERIAL WEAKNESSES"), shot(W("tone", -0.2), "lc-nv-doc-tone", "IN NVIDIA'S OWN WORDS")], "finding"),
  reel("L12", "the filing", ["T"], "It also said that management's conclusion about those controls in its last annual report should no longer be relied upon, although the weaknesses did not result in a misstatement of its previously issued financial statements.", [
    shot(0, "lc-nv-doc-relied", "\"NO LONGER BE RELIED UPON\""), shot(W("although", -0.2), "docs", "NO MISSTATEMENT FOUND"), shot(W("previously", -0.2), "servers", "PAST STATEMENTS STAND")]),
  reel("L13", "the market", ["B"], "Over the same weeks the shares fell hard, and one report puts Nvidia's value at about five point seven trillion dollars on the second of October and about three point one six trillion on the seventh of December.", [
    shot(0, "stocks", "THE SHARES"), shot(W("five", -0.2), "lc-nv-campus", "ABOUT $5.7T · 2 OCT (REPORTED)"), shot(W("three", -0.2), "chip", "ABOUT $3.16T · 7 DEC (REPORTED)")]),
  reel("L14", "the ending", ["C", "T"], "So the filings answer some of the questions, like why he left and what it cost him, but they leave the investigation itself open, because Nvidia describes it as ongoing.", [
    shot(0, "lc-nv-doc-violations", "WHY HE LEFT"), shot(W("cost", -0.2), "lc-nv-doc-pay", "WHAT IT COST HIM"), shot(W("ongoing", -0.2), "lc-nv-doc-probe", "STILL ONGOING")]),
  reel("L15", "the ending", ["E", "R"], "Should a board bring back a chief executive eleven days after accepting his resignation for breaking its own rules? Tell me what you think in the comments.", [
    shot(0, "lc-nv-doc-reinstate", "BACK AFTER 11 DAYS"), shot(W("Tell", -0.2), "lc-nv-doc-resign", "")]),
];
const XF = ["fade", "hblur", "fadeblack", "fade", "fadeblack", "fade", "fadeblack", "fade", "hblur", "smoothleft", "fadeblack", "fade", "hblur", "fade", "zoomin", "fade", "fade"];
export const EPISODE = {
  channel: "court-and-spotlight", slug: "nvidia-lc14", title: "Nvidia's CEO Resigned. 11 Days Later, He Was Back.", target_minutes: 5,
  sound: { bed: "MUSIC_DARK_DOC", bed_rel_db: -14, dip_scenes: [], lufs: -18 }, sceneSfx: true,
  voiceStyle: "Say in a brisk, confident investigative YouTube documentary voice, about 183 words a minute, steady flowing sentences, short pauses, firm emphasis on names, dates and numbers:",
  beats: beats.map((b, i) => (i ? { ...b, xf: XF[i] } : b)),
  transitions: [],
};
