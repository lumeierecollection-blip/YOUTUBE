// The Last Clause (registry key court-and-spotlight): Live Nation / Ticketmaster, rebuilt 2026-12-13 for packaging and density.
// REVIEW RENDER ONLY. Owner hold on Last Clause uploads (2026-12-07). There is no entry for this slug in data/uploads/long-plan.json, so pilot-render.yml's
// "Upload private" step prints "no upload plan" and exits; slot 03 has no credentials in that workflow either.
//
// What changed against court-and-spotlight-live-nation-moon.mjs (docs/the-last-clause/REBUILD-2026-12-13.md has the full account):
//  - Packaging and opening (docs/channel-studies/DIAGNOSIS-2026-12-13.md on claude/remaster-2026-12): the old L01 opened on a date and a procedural contrast.
//    The new cold open (H1-H3) follows Moon's pattern: the named target and the strongest verified claim in line 1, the stakes in line 2, a watch-contract by ~30 s.
//    Every new sentence was re-checked on 2026-12-13 against freshly fetched primary text:
//      10-Q note 6 (SEC EDGAR): "the divestiture of Ticketmaster by the Company" among the relief the Complaint requested; "Ticketmaster: The ticketing business of
//        the Company" (glossary); "Early in the trial, the Company entered into a binding term sheet with the United States"; "$450 million ... our best estimate
//        of the ultimate loss"; FTC "joined by the attorneys general of seven states".
//      NY AG release, 15 April 2026: "The jury found that Ticketmaster unlawfully maintains a monopoly in the market for ticketing services at major concert venues";
//        "DOJ reached a settlement with Live Nation, which Attorney General James and the coalition of 33 states rejected"; "a coalition of 33 other attorneys general".
//      Term sheet Doc. 1171-1, Appendix A (page 7 of 7): thirteen venues, Empower FCU (Syracuse) to Wharf Amphitheatre (Orange Beach, AL), including Pine Knob Music
//        Theatre (Clarkston, MI), Cynthia Woods Mitchell Pavilion (Woodlands, TX) and Ford Idaho Center (Nampa, ID); settlement fund $280,388,297.
//  - Pictures: six real Wikimedia Commons photographs (DOJ and FTC headquarters, three Appendix A venues), credited on screen from ATTRIBUTIONS.json;
//    about twenty Pixabay clips, always labelled illustrative and never presented as the parties, the venues or the jury.
//  - Every captured-page beat now cuts to a picture on a narration cue between its highlights; every board carries photos or a dimmed footage plate; chapter cards
//    sit on a plate; the three amount cards each have a picture window.
// Limits that remain: the venue photos show three of the thirteen venues only; the clips are generic stock; no COUNT digit build; no chart.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";
import { EPISODE as BASE, SOURCES } from "./court-and-spotlight-live-nation.mjs";
export { SOURCES };

const ATT = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/court-and-spotlight/ATTRIBUTIONS.json"), "utf8"));
const PH = (id) => `lf2/court-and-spotlight/${id}.jpg`, CR = (id) => ATT[id].credit_line;
const fp = (id) => `lf2/footage/lc13-${id}.mp4`;
const W = (w, dt = 0, n) => ({ $w: w, dt, ...(n ? { n } : {}) });
const DOJV = { credit: "U.S. Department of Justice, 23 May 2024 · public domain" };   // lc13-doj-*.mp4, see public/lf2/footage/lc13-doj-CREDITS.md
const BUG = "Primary sources: SEC filing · court docket · NY Attorney General";
const ILLUS = "Footage: Pixabay Content License · illustrative";

const F = (id, q, alt) => ({ id: `lc13-${id}`, q, alt, plain: true, optional: true });
// run 49163083800 pulled a kettlebell clip for "press", a zodiac for "scales", a Bangkok fare gate for "ticket" and a handbag-and-tulips desk for "checkout": excluded below
export const FOOTAGE_EXCLUDE = /castle|temple|palace|pagoda|shrine|selfie|landscape|nature|wedding|christmas|halloween|beach|\bsea\b|ocean|forest|animal|\bdog\b|\bcat\b|bird|kettlebell|fitness|workout|astrology|zodiac|horoscope|metro|subway|cartoon|animation|animated|illustration|vector|clipart|flat design|motion graphics|turnstile|fare gate|handbag|tulip|flower|real estate|\bDJ\b|nightclub|techno/i;
export const FOOTAGE = [
  F("crowd", "concert crowd", ["music festival crowd", "concert audience"]),
  F("hands", "concert crowd hands", ["festival crowd", "concert fans"]),
  F("stage", "concert stage lights", ["stage lights concert", "concert stage"]),
  F("amph", "outdoor concert", ["open air concert", "concert night crowd"]),
  F("phone", "smartphone payment", ["mobile payment", "smartphone shopping"]),
  F("checkout", "card payment terminal", ["contactless payment", "credit card reader"]),   // run 49224323999 pulled a cartoon illustration for "online payment": replaced
  F("court", "courthouse", ["court building", "court"]),
  F("gavel", "judge gavel", ["gavel", "judge"]),
  F("scales", "lady justice statue", ["justice statue", "scales of justice"]),
  F("capitol", "washington dc", ["capitol building", "washington"]),
  F("nyc", "new york city", ["manhattan", "new york"]),
  F("sign", "signing document pen", ["signature pen", "signing contract"]),
  F("docs", "documents office", ["paperwork", "documents"]),
  F("money", "counting money", ["dollar bills", "money"]),
  F("stocks", "stock market", ["financial chart", "stock exchange"]),
  F("typing", "typing keyboard", ["laptop typing", "keyboard"]),
  F("press", "press conference", ["news conference", "microphones podium"]),
];

// a cutaway on a narration cue; picture = footage id or photo id (photo ids start with "lc-")
const cut = (w, pic, dur = 1.8, extra = {}) => pic.startsWith("lc-")
  ? { f: w, dur, image: PH(pic), credit: CR(pic), zoom: [1.02, 1.12], ...extra }
  : { f: w, dur, video: fp(pic), ss: 0.4, zoom: [1.0, 1.12], credit: ILLUS, ...extra };
const shot = (at, pic, caption, extra = {}) => pic.startsWith("lc-")
  ? { at, image: PH(pic), credit: CR(pic), zoom: [1.03, 1.14], caption, ...extra }
  : { at, video: fp(pic), ss: 0.3, zoom: [1.0, 1.12], caption, credit: ILLUS, ...extra };   // no fallback picture: a missing clip is dropped (the vision gate would judge a fallback photo against this narration)
const plate = (pic, o = 0.4) => pic.startsWith("lc-") ? { image: PH(pic), opacity: o } : { video: fp(pic), ss: 0.5, opacity: o };
const RULE = [{ date: "MAY 2024", text: "Complaint" }, { date: "9 MAR 2026", text: "Term sheet" }, { date: "15 APR 2026", text: "Verdict" }, { date: "30 SEP 2026", text: "Filing" }];

// ---------- the new cold open (H1-H3), Moon's pattern: named target + strongest verified claim, stakes, watch-contract
const H1 = { id: "H1", part: "cold open", src: ["N", "Q"], frames: [20, 120, 260],
  vo: "This is Live Nation, the company behind Ticketmaster. In April 2026, a federal jury found that Ticketmaster unlawfully maintains a monopoly over ticketing at major concert venues. And the government's own lawsuit had asked for Ticketmaster to be sold off.",
  scene: { type: "reel", status: "finding", bug: BUG, shots: [
    shot(0, "lc-ln-logo", ""),   // Moon device: the subject's logo on a dark textured plate (BlackRock 0:00-0:30)
    shot(W("Ticketmaster", -0.1), "lc-tm-logo", ""),
    shot(W("April", -0.1), "lc-sdny-court", "APRIL 2026"),
    shot(W("jury", -0.1), "lc-sdny-seal", "A FEDERAL JURY"),
    shot(W("unlawfully", -0.1), "gavel", "UNLAWFUL MONOPOLY"),
    shot(W("major", -0.1), "hands", "MAJOR CONCERT VENUES"),
    shot(W("government's", -0.1), "doj-garland", "THE GOVERNMENT'S OWN LAWSUIT", DOJV),   // the real DOJ announcement, May 2024 (public domain)   // was the DOJ photo: run 49223414747's vision gate judged it unfitting for this line
    shot(W("sold", -0.2), "lc-tm-ticket", "SELL OFF TICKETMASTER")] } };

const H2 = { id: "H2", part: "cold open", src: ["D", "Q"], frames: [40, 200, 380],
  vo: "But a week into that trial, the United States had already signed a deal with the company. The divestiture in that deal is not Ticketmaster. It is thirteen concert venues, along with a settlement fund of two hundred and eighty million dollars.",
  scene: { type: "world", status: "official", bug: BUG, credits: "inline", plate: plate("sign", 0.32),
    cam: [{ x: -330, y: -120, z: 1.05 },
      { f: W("not", 0.2), mv: 26, x: 380, y: -80, z: 1.0, e: "eio" },
      { f: W("thirteen", 0.3), mv: 30, x: 0, y: 300, z: 0.92, e: "eio" },
      { f: W("fund", 0.3), mv: 40, x: 0, y: 120, z: 0.7, e: "eio" }],
    nodes: [
      { id: "us", x: -760, y: -300, w: 640, h: 380, tone: "mark", at: W("United", -0.2), img: PH("lc-doj"), credit: CR("lc-doj"), tag: "THE UNITED STATES", label: "DEPT. OF JUSTICE", size: 54 },
      { id: "ln", x: 60, y: -300, w: 620, h: 380, tone: "red", at: W("company", -0.3), img: PH("lc-ln-logo"), credit: CR("lc-ln-logo"), tag: "THE COMPANY", label: "LIVE NATION", sub: "and Ticketmaster" },
      { id: "no", x: 820, y: -300, w: 560, h: 250, tone: "red", at: W("not", -0.1), tag: "DIVESTED", label: "NOT TICKETMASTER", size: 58 },
      { id: "v1", x: -640, y: 260, w: 600, h: 400, tone: "mark", at: W("thirteen", -0.1), img: PH("lc-pineknob-night"), credit: CR("lc-pineknob-night"), tag: "APPENDIX A", label: "PINE KNOB MUSIC THEATRE", size: 40, sub: "Clarkston, Michigan" },
      { id: "v2", x: 0, y: 260, w: 600, h: 400, tone: "mark", at: W("thirteen", 0.25), img: PH("lc-cwm-pavilion"), credit: CR("lc-cwm-pavilion"), tag: "APPENDIX A", label: "CYNTHIA WOODS MITCHELL PAVILION", size: 34, sub: "Woodlands, Texas" },
      { id: "v3", x: 640, y: 260, w: 600, h: 400, tone: "mark", at: W("concert", 0.1), img: PH("lc-ford-idaho"), credit: CR("lc-ford-idaho"), tag: "APPENDIX A", label: "FORD IDAHO CENTER", size: 40, sub: "Nampa, Idaho" },
      { id: "fund", x: 0, y: 690, w: 1240, h: 230, tone: "mark", at: W("fund", -0.2), tag: "SETTLEMENT FUND · TERM SHEET", label: "$280,388,297", size: 120 }],
    edges: [
      { a: "us", b: "ln", sa: "r", sb: "l", at: W("deal", -0.1), dur: 16, tone: "mark", label: "SIGNED" },
      { a: "ln", b: "no", sa: "r", sb: "l", at: W("not", 0.1), dur: 12, tone: "red" }],
    cutaways: [cut(W("signed", -0.1), "sign", 1.5)] } };

const H3 = { id: "H3", part: "cold open", src: ["N", "Q"], frames: [40, 220, 420],
  vo: "Thirty-four attorneys general rejected that deal and went on to a verdict. By the end of this, you'll know what the government signed, what the jury found, and why the company has now recorded four hundred and fifty million dollars as its best estimate of the loss.",
  scene: { type: "reel", status: "official", bug: BUG, shots: [
    shot(0, "hands", "34 ATTORNEYS GENERAL"),
    shot(W("rejected", -0.1), "lc-letitia-james", "REJECTED THE DEAL"),
    shot(W("verdict", -0.1), "lc-sdny-court", "WENT ON TO A VERDICT"),
    shot(W("signed", -0.2), "lc-doj-seal", "WHAT THE GOVERNMENT SIGNED"),
    shot(W("found", -0.2), "lc-sdny-seal", "WHAT THE JURY FOUND"),
    shot(W("four", -0.1), "money", "$450 MILLION"),
    shot(W("best", -0.2), "lc-ln-hq", "THE COMPANY'S OWN ESTIMATE")] } };

// ---------- the body: BASE beats L02-L21, narration unchanged, scenes rebuilt
const byId = Object.fromEntries(BASE.beats.map((b) => [b.id, b]));
const hl = (id, list) => byId[id].scene.highlights.map((h, i) => ({ ...h, from: list[i] }));
const src = (id, highlights, cutaways) => ({ ...byId[id].scene, creep: 0.0004, pushFrames: 50, highlights: hl(id, highlights), cutaways, credits: "inline" });

const S = {
  L02: { type: "world", status: "official", bug: BUG, credits: "inline", plate: plate("capitol", 0.3),
    cam: [{ x: 0, y: 0, z: 0.95 },
      { f: W("Department", 0.5), mv: 30, x: -560, y: -260, z: 1.15, e: "eio" },
      { f: W("six", 0.5), mv: 30, x: 560, y: -260, z: 1.15, e: "eio" },
      { f: W("remaining", 0.7), mv: 30, x: -560, y: 260, z: 1.15, e: "eio" },
      { f: W("trial", -0.2), mv: 40, x: 0, y: 0, z: 0.86, e: "eio" }],
    nodes: [
      { id: "ln", x: 0, y: 0, w: 560, h: 230, tone: "red", at: 4, tag: "DEFENDANTS", label: "LIVE NATION", sub: "and Ticketmaster" },
      { id: "doj", x: -640, y: -300, w: 600, h: 360, tone: "mark", at: W("Department", -0.2), img: PH("lc-doj"), credit: CR("lc-doj"), tag: "SETTLED · TERM SHEET", label: "UNITED STATES", size: 54 },
      { id: "six", x: 640, y: -300, w: 600, h: 360, tone: "mark", at: W("six", -0.2), tag: "SETTLED AFTERWARDS", label: "SIX STATES", sub: "a share of the fund, about $18.6 million in total", size: 80 },
      { id: "lit", x: -640, y: 300, w: 600, h: 360, tone: "red", at: W("remaining", -0.2), tag: "WENT ON", label: "THE REMAINING STATES", sub: "and the District of Columbia", size: 60 },
      { id: "jury", x: 640, y: 300, w: 600, h: 360, tone: "red", at: W("jury", -0.2), tag: "15 APRIL 2026", label: "THE JURY", sub: "verdict for the Litigating States", size: 80 }],
    edges: [
      { a: "doj", b: "ln", sa: "r", sb: "l", at: W("settled", 0.1), dur: 18, tone: "mark", label: "SETTLED" },
      { a: "six", b: "ln", sa: "l", sb: "r", at: W("six", 0.5), dur: 18, tone: "mark", label: "SETTLED" },
      { a: "lit", b: "jury", sa: "r", sb: "l", at: W("jury", 0.3), dur: 18, tone: "red", label: "VERDICT" }],
    cutaways: [cut(W("District", -0.1), "court", 1.6)] },
  L03: { type: "chapter", status: "official", bug: BUG, kicker: "THE LAST CLAUSE", plate: plate("docs", 0.4),
    words: [{ text: "MAY", at: 4 }, { text: "2024", at: W("2024", -0.1) }], rule: RULE, playhead: 0 },
  L04: src("L04", [W("twenty-nine", -0.2), W("Ten", -0.1), W("divestiture", -0.2)],
    [cut(W("Department", -0.1), "doj-garland", 2.0, { ...DOJV, label: "ANNOUNCING THE LAWSUIT · 23 MAY 2024" }), cut(W("York", -0.3), "doj-wide", 1.6, DOJV), cut(W("relief", -0.2), "doj-kanter", 1.8, DOJV)]),
  L06: { type: "chapter", status: "official", bug: BUG, kicker: "THE LAST CLAUSE", plate: plate("sign", 0.4),
    words: [{ text: "9 MARCH", at: 4 }, { text: "2026", at: W("2026", -0.1) }], rule: RULE, playhead: 1 },
  L07: src("L07", [W("constitutes", -0.2), W("final", -0.3)],
    [cut(W("Department", -0.1), "capitol", 1.4), cut(W("signed", -0.1), "sign", 1.6), cut(W("footnote", -0.2), "gavel", 1.4)]),
  L08: src("L08", [W("four", -0.4), W("cap", -0.2), W("divest", -0.2)],
    [cut(W("agree", -0.2), "crowd", 1.6, { ss: 4 }), cut(W("amphitheatres", -0.1), "lc-pineknob-night", 1.8, { label: "PINE KNOB MUSIC THEATRE · LISTED IN APPENDIX A" })]),
  L09: src("L09", [W("lists", -0.1), W("Wharf", -0.2)],
    [cut(W("venues", 0.2), "lc-cwm-pavilion", 1.6, { label: "CYNTHIA WOODS MITCHELL PAVILION · APPENDIX A" }),
      cut(W("complaint", -0.1), "lc-ford-idaho", 1.6, { label: "FORD IDAHO CENTER · APPENDIX A" }),
      cut(W("these", -0.1), "lc-pineknob-gate", 1.8, { label: "PINE KNOB MUSIC THEATRE · APPENDIX A" })]),
  L10: { type: "world", status: "official", bug: "Source: term sheet, Doc. 1171-1, page 4 of 7", plate: plate("docs", 0.28),
    cam: [{ x: 0, y: 0, z: 0.9 }, { f: W("restitution", 0.4), mv: 200, x: -120, y: 60, z: 1.06, e: "eio" }],
    nodes: [
      { id: "n", x: -330, y: -110, w: 1150, h: 440, tone: "mark", at: W("fund", -0.2), tag: "THE SETTLEMENT FUND", label: "$280,388,297", size: 150, sub: "to settle claims for monetary relief or civil penalties brought by certain states" },
      { id: "r", x: -330, y: 290, w: 1150, h: 170, tone: "red", at: W("restitution", -0.4), tag: "PAID, IN PART, AS", label: "COMPENSATORY RESTITUTION", size: 64 }],
    window: { x: 640, y: 80, w: 560, h: 620, video: fp("money"), ss: 0.4, at: W("fund", 0.4), fillAt: 999999 },
    chip: { text: "ILLUSTRATIVE FOOTAGE", from: W("fund", 0.6) },
    // pass 4 (lf-frames run on pilot 49241234499): this board held 24.9 s from 2:32; full-frame cutaways on three narration cues break it
    cutaways: [cut(W("monetary", -0.1), "sign", 1.5), cut(W("states", -0.1), "capitol", 1.4), cut(W("consumers", -0.1), "crowd", 1.5)] },
  L11: src("L11", [W("decree", -0.2), W("penalty", -0.3)], [cut(W("violation", 0.1), "gavel", 1.6)]),
  L12: src("L12", [W("initially", -0.2), W("six", -0.2), W("formalised", -0.2)],
    [cut(W("filing", -0.1), "typing", 1.5), cut(W("weeks", -0.2), "capitol", 1.5), cut(W("judge", -0.1), "court", 1.4)]),
  L13: { type: "chapter", status: "finding", bug: BUG, kicker: "THE LAST CLAUSE", plate: plate("court", 0.4),
    words: [{ text: "15 APRIL", at: 4 }, { text: "2026", at: W("2026", -0.1) }], rule: RULE, playhead: 2 },
  L14: src("L14", [W("release", -0.2), W("five-week", -0.2)], [cut(W("coalition", 0.1), "lc-letitia-james", 1.8)]),
  L15: { ...byId.L15.scene, cutaways: [cut(W("Department", -0.1), "capitol", 1.5), cut(W("rejected", -0.1), "lc-sdny-court", 1.5), cut(W("describes", -0.1), "amph", 1.4)] },
  L16: { type: "world", status: "official", bug: "Source: New York Attorney General, 15 April 2026", plate: plate("nyc", 0.3),
    cam: [{ x: 0, y: 0, z: 0.9 }, { f: W("national", 0.3), mv: 160, x: -100, y: 40, z: 1.04, e: "eio" }],
    nodes: [
      { id: "n", x: -330, y: -110, w: 1100, h: 440, tone: "mark", at: W("dollar", -0.2), tag: "PER TICKET, IN HIGHER FEES", label: "$1.72", size: 230, sub: "the release's own headline figure, for New Yorkers" },
      { id: "r", x: -330, y: 280, w: 1100, h: 160, tone: "red", at: W("national", -0.6), tag: "NEW YORK ONLY", label: "NOT A NATIONAL TOTAL", size: 64 }],
    window: { x: 640, y: 60, w: 560, h: 620, video: fp("checkout"), ss: 0.4, at: W("dollar", 0.3), fillAt: 999999 },
    chip: { text: "ILLUSTRATIVE FOOTAGE", from: W("dollar", 0.5) } },
  L17: src("L17", [W("verdict", -0.2), W("without", -0.2)], [cut(W("ticket", -0.1), "phone", 1.3), cut(W("total", -0.1), "crowd", 1.6)]),
  L18: src("L18", [W("legally", -0.2), W("appeal", -0.4), W("Those", -0.2)], [cut(W("disagrees", -0.2), "typing", 1.3), cut(W("July", -0.1), "court", 1.6)]),
  L19: { type: "world", status: "official", bug: "Source: Live Nation Form 10-Q, note 6", plate: plate("stocks", 0.28),
    title: { lines: ["NINE MONTHS TO", "30 SEPTEMBER 2026"], at: 4, x: -330, y: -390, size: 80 },
    cam: [{ x: 0, y: -40, z: 0.9 }, { f: W("best", 0.3), mv: 200, x: -120, y: 20, z: 1.04, e: "eio" }],
    nodes: [{ id: "n", x: -330, y: 60, w: 1150, h: 480, tone: "mark", at: W("four", -0.3), tag: "RECOGNISED", label: "$450 million", size: 160, sub: "the company's best estimate of the ultimate loss from the settling states and the jury's damages award" }],
    window: { x: 640, y: 40, w: 560, h: 620, video: fp("money"), ss: 3.5, at: W("four", 0.4), fillAt: 999999 },
    chip: { text: "ILLUSTRATIVE FOOTAGE", from: W("four", 0.6) },
    // run 49224323999: this beat and the next held 28 s with no cut (4:30-4:58); three cue-timed cutaways break it
    cutaways: [cut(W("recognised", -0.1), "lc-ln-hq", 1.4), cut(W("estimate", -0.1), "money", 1.3), cut(W("damages", -0.1), "court", 1.4)] },
  L20: { type: "world", status: "allegation", bug: "Sources: Live Nation Form 10-Q, note 6 · FTC complaint (allegations)", credits: "inline", plate: plate("lc-ftc", 0.22),
    cam: [{ x: -300, y: -120, z: 0.95 }, { f: W("sued", 0.3), mv: 40, x: 120, y: -60, z: 0.92, e: "eio" }, { f: W("denied", -0.4), mv: 60, x: 0, y: 160, z: 0.82, e: "eio" }],
    nodes: [
      { id: "ftc", x: -640, y: -260, w: 620, h: 380, tone: "red", at: W("Commission", -0.2), img: PH("lc-ftc"), credit: CR("lc-ftc"), tag: "ALLEGES · SEPTEMBER 2025", label: "FEDERAL TRADE COMMISSION", size: 40 },
      { id: "st", x: -640, y: 200, w: 620, h: 200, tone: "red", at: W("seven", -0.2), tag: "JOINED BY", label: "SEVEN STATES", size: 60 },
      { id: "ln", x: 420, y: -260, w: 680, h: 250, tone: "mark", at: W("sued", -0.2), tag: "SUED IN CALIFORNIA", label: "LIVE NATION", sub: "and Ticketmaster" },
      { id: "cl", x: 420, y: 150, w: 820, h: 250, tone: "red", at: W("deceptively", -0.5), tag: "ALLEGATION, NOT A FINDING", label: "ADVERTISED PRICE LOWER THAN AT CHECKOUT", size: 46 },
      { id: "dm", x: 0, y: 520, w: 820, h: 200, tone: "mark", at: W("denied", -0.3), tag: "SEPTEMBER 2026", label: "MOTION TO DISMISS DENIED", size: 50 }],
    edges: [
      { a: "ftc", b: "ln", sa: "r", sb: "l", at: W("sued", 0.1), dur: 18, tone: "red", label: "ALLEGES" },
      { a: "st", b: "ln", sa: "r", sb: "l", at: W("sued", 0.3), dur: 18, tone: "red" },
      { a: "ln", b: "cl", sa: "b", sb: "t", at: W("allege", 0.1), dur: 18, tone: "red", label: "ALLEGED" }],
    cutaways: [cut(W("Commission", -0.1), "lc-ftc-seal", 1.4), cut(W("checkout", -0.1), "checkout", 1.6)] },
};

// L05: the dated sequence, six boxes the camera travels along, on a plate
{ const n = byId.L05.scene.nodes, cue = ["complaint", "August", "February", "second", "ninth", "fifteenth"];
  S.L05 = { type: "world", status: "official", bug: BUG, plate: plate("docs", 0.26),
    cam: [{ x: 0, y: 0, z: 1.1 }, ...n.slice(1).map((_, i) => ({ f: W(cue[i + 1], -0.2), mv: 30, x: (i + 1) * 600, y: 0, z: i === 4 ? 1.2 : 1.1, e: "eio" }))],
    nodes: n.map((x, i) => ({ id: "t" + i, x: i * 600, y: 0, w: 540, h: 420, tone: i === 2 || i === 5 ? "red" : "mark", at: W(cue[i], -0.4), tag: x.date.toUpperCase(), label: x.title.toUpperCase(), size: 54, sub: x.text })),
    edges: n.slice(1).map((_, i) => ({ a: "t" + i, b: "t" + (i + 1), sa: "r", sb: "l", at: W(cue[i + 1], -0.35), dur: 14, tone: "mark" })),
    cutaways: [cut(W("summary", -0.1), "docs", 1.2), cut(W("trial", -0.1), "court", 1.4)] }; }

// L21: where it stood. Four boxes in a 2 x 2 grid that the camera sees whole (the old version sat on one box in an empty field), linked in order, on a crowd plate.
{ const n = byId.L21.scene.nodes, cue = [W("stood", -0.3), W("post-trial", -0.3), W("remedies", -0.3), W("appeal", -0.5)], pos = [[-470, -230], [470, -230], [-470, 260], [470, 260]];
  S.L21 = { type: "world", status: "official", bug: "Source: Live Nation Form 10-Q for the quarter ended 30 September 2026", plate: plate("crowd", 0.28),
    cam: [{ x: -470, y: -230, z: 1.2 }, { f: W("post-trial", 0.2), mv: 30, x: 470, y: -230, z: 1.2, e: "eio" }, { f: W("remedies", 0.2), mv: 30, x: -470, y: 260, z: 1.2, e: "eio" },
      { f: W("appeal", 0.3), mv: 30, x: 470, y: 260, z: 1.2, e: "eio" }, { f: W("documents", 0), mv: 40, x: 0, y: 15, z: 0.85, e: "eio" }],
    nodes: n.map((x, i) => ({ id: "r" + i, x: pos[i][0], y: pos[i][1], w: 860, h: 420, tone: i < 2 ? "mark" : "red", at: cue[i], tag: x.date.toUpperCase(), label: x.title.toUpperCase(), size: 52, sub: x.text })),
    edges: [{ a: "r0", b: "r1", sa: "r", sb: "l", at: W("post-trial", 0), dur: 14, tone: "mark" }, { a: "r1", b: "r2", sa: "b", sb: "t", at: W("remedies", 0), dur: 14, tone: "mark" }, { a: "r2", b: "r3", sa: "r", sb: "l", at: W("appeal", -0.2), dur: 14, tone: "red" }],
    cutaways: [cut(W("July", -0.1), "court", 1.4), cut(W("guessed", -0.4), "hands", 2.0)] }; }

const XF = { H2: "hblur", H3: "fade", L02: "hblur", L03: "fadeblack", L04: "fade", L05: "hblur", L06: "fadeblack", L07: "fade", L08: "smoothleft", L09: "fade", L10: "zoomin", L11: "hblur", L12: "fade", L13: "fadeblack", L14: "fade", L15: "fade", L16: "hblur", L17: "wipeleft", L18: "fade", L19: "zoomin", L20: "hblur", L21: "fadeblack" };
const body = BASE.beats.filter((b) => b.id !== "L01").map((b) => ({ ...b, scene: S[b.id] || b.scene, xf: XF[b.id] }));
const beats = [H1, { ...H2, xf: XF.H2 }, { ...H3, xf: XF.H3 }, ...body];
for (const b of beats) if (!S[b.id] && !["H1", "H2", "H3"].includes(b.id)) throw new Error(`beat ${b.id} has no rebuilt scene`);

// Sound (owner 2026-12-14: SFX and a serious bed). earshot timeline of Moon BlackRock 0-90 s: constant beat-driven bed, -11.5 LUFS, LRA 2.4, 88% of cuts
// with an onset within 100 ms, few distinct effects. Bed chosen by earshot rank (z +4.1); effects rendered by earshot and placed on scene events.
export const EPISODE = { ...BASE, sound: { bed: "MUSIC_DARK_DOC", bed_rel_db: -14, dip_scenes: [] }, sceneSfx: true, voiceStyle: "Say in a brisk, confident investigative YouTube documentary voice, quick and steady, short pauses, firm emphasis on names and numbers:", slug: "ticketmaster-lc13", title: "Why The Government Didn't Break Up Ticketmaster", beats, transitions: [], thumbs: [] };
