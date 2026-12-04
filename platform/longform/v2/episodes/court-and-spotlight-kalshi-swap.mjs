// The Last Clause (registry key court-and-spotlight), long-form 2: "A Sports Bet Is Not a 'Swap', Said the Sixth Circuit. Another Circuit Said It Is."
// Single primary source, read in full for pages 3, 8, 9 and 16 and captured as page images: the opinion in KalshiEX LLC v. Schuler / v. Orgel, Nos. 26-3196/5235 (6th Cir.).
// Limits, stated in the narration: it is a ruling on preliminary injunctions, not a final judgment; the Third and Ninth Circuit rulings are described only as the Sixth Circuit's footnote 3
// describes them (the opinions themselves were not read); the Fourth Circuit appeal was pending as of this opinion; nothing after the opinion's date is claimed.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";

const D = join(ROOT, "src/skills/remotion-render/public/lf2/court-and-spotlight/tlc");
const pdf = (id, pno) => {
  const m = JSON.parse(readFileSync(join(D, `${id}.json`), "utf8")), pg = m.pages[pno];
  return { img: { file: `lf2/court-and-spotlight/tlc/${pg.file}`, w: pg.w, h: pg.h }, r: (...ph) => ph.flatMap((p) => { if (!m.rects[p]) throw new Error(`rect missing: ${id} ${p}`); return m.rects[p]; }) };
};
const K3 = pdf("kalshi", "3"), K8 = pdf("kalshi", "8"), K9 = pdf("kalshi", "9"), K16 = pdf("kalshi", "16");
const img = (S) => ({ file: S.img.file, w: S.img.w, h: S.img.h });

export const SOURCES = {
  K: { title: "KalshiEX LLC v. Schuler, et al.; KalshiEX LLC v. Orgel, et al., Nos. 26-3196/5235, opinion of the U.S. Court of Appeals for the Sixth Circuit (Judge Gibbons), decided 25 September 2026", url: "https://www.opn.ca6.uscourts.gov/opinions.pdf/26a0272p-06.pdf" },
};
const BUG = "Primary source: Sixth Circuit opinion, Nos. 26-3196/5235";
const OL = "KalshiEX LLC v. Schuler · 6th Cir. · opinion";

export const EPISODE = {
  channel: "court-and-spotlight", slug: "kalshi-swap", title: "A Sports Bet Is Not a 'Swap', Said the Sixth Circuit. Another Circuit Said It Is.", target_minutes: 4,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "K01", part: "cold open", ref: "mxCZUz2F24E 0:00: real documents collaged over a dark field, claim words highlighted", src: ["K"], frames: [20, 70, 150],
      vo: "On the twenty-fifth of September 2026, a federal appeals court held that Kalshi's sports contracts are not swaps. Kalshi had marketed itself as the first nationwide legal sports betting platform. The court says Kalshi did not show that its sports contracts are the kind of financial product the federal regulator has exclusive control over. And another court of appeals had said the opposite.",
      scene: { type: "collage", title: "Kalshi v. Schuler", bug: BUG, items: [
        { ...img(K8), crop: { x: 100, y: 800, w: 780, h: 66 }, x: 110, y: 120, width: 1000, rot: -2, mark: K8.r("the first nationwide legal sports betting platform,", "sports betting [is] legal in all 50 states on Kalshi.") },
        { ...img(K3), crop: { x: 100, y: 922, w: 780, h: 84 }, x: 780, y: 400, width: 1040, rot: 1.5, mark: K3.r("We hold that Kalshi has not shown that its sports-event contracts satisfy the statutory") },
        { ...img(K16), crop: { x: 100, y: 640, w: 780, h: 62 }, x: 250, y: 680, width: 1000, rot: -1, mark: K16.r("intrinsically associated with a financial consequence", "hedging financial risk or ascertaining pricing information") }] } },
    { id: "K02", part: "the product", ref: "-p_TBe0Re_s: date card between sections", src: ["K"], frames: [60],
      vo: "It begins on the twenty-second of January, 2025.",
      scene: { type: "date", big: "22 January 2025", small: "Sports contracts go live" } },
    { id: "K03", part: "the product", ref: "SunnyV2 / FRONTLINE: the real opinion, camera on each decisive line", src: ["K"], frames: [80, 300, 520],
      vo: "The opinion says Kalshi has been registered with the Commodity Futures Trading Commission as a designated contract market since 2020. On the twenty-second of January, 2025, it self-certified and started listing sports-event contracts. The court records that Kalshi marketed itself as the first nationwide legal sports betting platform, claiming that sports betting is legal in all fifty states on Kalshi. And it records that Kalshi does not currently comply with either state's gaming laws.",
      scene: { type: "source", image: K8.img, status: "finding", bug: BUG, label: OL + " · page 8", highlights: [
        { rects: K8.r("the first nationwide legal sports betting platform,", "sports betting [is] legal in all 50 states on Kalshi."), from: 200 }, { rects: K8.r("Kalshi does not currently comply with either State"), from: 440 }] } },
    { id: "K04", part: "the case", ref: "SunnyV2 / FRONTLINE: the real opinion, camera on the decisive line", src: ["K"], frames: [80, 300],
      vo: "Ohio's and Tennessee's sports-gambling regulators said they intended to bring enforcement actions. Kalshi sued both, arguing that the federal law gives the federal agency exclusive jurisdiction over swaps on these exchanges, so the states' laws could not apply. The Ohio district court denied Kalshi's request for an injunction. The Tennessee court granted it.",
      scene: { type: "source", image: K3.img, status: "finding", bug: BUG, label: OL + " · page 3", highlights: [
        { rects: K3.r("exclusive jurisdiction"), from: 150 }, { rects: K3.r("swap"), from: 190 }] } },
    { id: "K05", part: "the holding", ref: "-p_TBe0Re_s: date card between sections", src: ["K"], frames: [60],
      vo: "The Sixth Circuit decided both appeals together.",
      scene: { type: "date", big: "25 September 2026", small: "The Sixth Circuit rules" } },
    { id: "K06", part: "the holding", ref: "mxCZUz2F24E: white-box black-serif quote card with who and where", src: ["K"], frames: [90],
      vo: "Judge Gibbons wrote this sentence for the court.",
      scene: { type: "quote", text: "We hold that Kalshi has not shown that its sports-event contracts satisfy the statutory definition of a \"swap\" so as to fall within the scope of the CFTC's \"exclusive jurisdiction.\"", who: "Judge Julia Smith Gibbons", where: "KalshiEX LLC v. Schuler, 6th Cir., opinion page 3", status: "finding", mark: [3, 17], bug: BUG } },
    { id: "K07", part: "the holding", ref: "SunnyV2 / FRONTLINE: the real opinion, camera on the decisive line", src: ["K"], frames: [80, 300, 520],
      vo: "Why not a swap? The law requires the event to be associated with a financial, economic or commercial consequence. The court holds that the event must be intrinsically associated with a financial consequence, such that hedging financial risk or ascertaining pricing information for it would be desired and beneficial. Its example is a change in interest rates. Sports contracts, it says, have only downstream economic consequences.",
      scene: { type: "source", image: K16.img, status: "finding", bug: BUG, label: OL + " · page 16", highlights: [
        { rects: K16.r("intrinsically associated with a financial consequence"), from: 100 }, { rects: K16.r("hedging financial risk or ascertaining pricing information"), from: 260 }, { rects: K16.r("downstream economic consequences"), from: 560 }] } },
    { id: "K08", part: "the holding", ref: "SunnyV2 / FRONTLINE: the real opinion, camera on the decisive line", src: ["K"], frames: [80, 300],
      vo: "The court adds a second, separate holding. Even if the contracts were swaps, it says, the federal law neither expressly nor impliedly preempts Ohio's or Tennessee's gambling laws. So it affirmed the denial of the injunction in Ohio, vacated the injunction in Tennessee, and sent that case back. Note what this is: a ruling on preliminary injunctions, not a final judgment.",
      scene: { type: "source", image: K3.img, status: "finding", bug: BUG, label: OL + " · page 3", highlights: [
        { rects: K3.r("neither expressly nor impliedly preempts Ohio"), from: 150 }] } },
    { id: "K09", part: "the split", ref: "SunnyV2 / FRONTLINE: the real footnote, camera on the decisive line", src: ["K"], frames: [80, 300, 520],
      vo: "In a footnote, the court says two of its sister circuits have ruled on substantially the same question, reaching opposite results. The Third Circuit affirmed an order granting Kalshi an injunction. More recently, the Ninth Circuit affirmed an order that dissolved Kalshi's injunction. The appeal before the Fourth Circuit remains pending. I have only the Sixth Circuit's description of those cases, not the other opinions.",
      scene: { type: "source", image: K9.img, status: "finding", bug: BUG, label: OL + " · page 9, footnote 3", highlights: [
        { rects: K9.r("Two of our sister circuits have ruled on substantially the same question presented here"), from: 60 }, { rects: K9.r("The Third Circuit affirmed"), from: 250 }, { rects: K9.r("the Ninth Circuit"), from: 400 }, { rects: K9.r("The appeal before the Fourth Circuit remains pending."), from: 540 }] } },
    { id: "K10", part: "the split", ref: "Relations diagram: who stood where", src: ["K"], frames: [140],
      vo: "So as of this opinion the courts of appeals that had ruled were split. The Third Circuit, for Kalshi. The Sixth and the Ninth, against. And the Fourth had not ruled.",
      scene: { type: "relations", title: "The circuits, per the Sixth Circuit's footnote 3", focus: "k", bug: BUG, nodes: [
        { id: "k", label: "Kalshi's sports contracts", sub: "swaps, or not?", x: 960, y: 540, kind: "subject" },
        { id: "t3", label: "Third Circuit", sub: "Flaherty: for Kalshi", x: 420, y: 260 }, { id: "t9", label: "Ninth Circuit", sub: "Assad, 28 Aug 2026: against", x: 1500, y: 260 },
        { id: "t6", label: "Sixth Circuit", sub: "Schuler, 25 Sep 2026: against", x: 420, y: 820 }, { id: "t4", label: "Fourth Circuit", sub: "appeal pending", x: 1500, y: 820 }],
        links: [{ a: "t3", b: "k", label: "injunction affirmed" }, { a: "t9", b: "k", label: "injunction dissolved" }, { a: "t6", b: "k", label: "swap not shown" }, { a: "t4", b: "k", label: "not yet decided" }] } },
    { id: "K11", part: "the ending", ref: "Case timeline: where it stood", src: ["K"], frames: [140],
      vo: "Here is what the record I read does and does not settle. Sports contracts went live in January 2025. The Ninth Circuit ruled in August 2026, and the Sixth in September. The Fourth was pending. I did not read any filing after the opinion, so I make no claim about what has happened since.",
      scene: { type: "timeline", title: "What the opinion settles, and what it leaves open", active: 3, bug: BUG, nodes: [
        { date: "22 Jan 2025", title: "Sports contracts listed", status: "fact", text: "Kalshi self-certifies and starts listing sports-event contracts.", source: "Opinion, page 8" },
        { date: "28 Aug 2026", title: "Ninth Circuit", status: "finding", text: "Affirms the order dissolving Kalshi's injunction (as described in footnote 3).", source: "Opinion, page 9" },
        { date: "25 Sep 2026", title: "Sixth Circuit", status: "finding", text: "Kalshi has not shown its sports contracts are swaps; alternatively, no federal preemption of Ohio's or Tennessee's gambling laws.", source: "Opinion, page 3" },
        { date: "Pending", title: "Fourth Circuit", status: "fact", text: "The appeal remained pending as of the opinion.", source: "Opinion, page 9" }] } },
  ],
  transitions: [],
  thumbs: [],
};
