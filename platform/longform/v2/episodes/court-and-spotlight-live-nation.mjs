// The Last Clause (registry key court-and-spotlight), long-form 1: "The Government Settled With Live Nation. 34 Attorneys General Didn't."
// Every fact is from three fetched primary documents, and each is on screen as it is spoken:
//   Q  Live Nation Entertainment Form 10-Q for the quarter ended 30 September 2026, note 6 (SEC EDGAR): the company's own account.
//   D  DOJ cover letter and settlement term sheet, United States v. Live Nation, No. 1:24-cv-03973-AS (S.D.N.Y.), Docs. 1171 and 1171-1, filed 9 March 2026.
//   N  New York Attorney General's release of 15 April 2026 (trial verdict).
// Known limits, stated in the narration: the 10-Q is the company's description (it disputes the verdict); the $1.72 is a New York figure from the NY release;
// total damages and remedies are not in these documents; the court's decision on the settlement was pending in the 10-Q.
// The NY release says "a coalition of 40 other states" for May 2024, which does not match the 10-Q's count; this episode does not use that number.
// "34 attorneys general" is New York's plus the "33 other" the release names.
// The NY AG page capture is cropped to the top of the page (a cookie banner covered the rest of the print).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";

const D = join(ROOT, "src/skills/remotion-render/public/lf2/court-and-spotlight/tlc");
const pdf = (id, pno) => {
  const m = JSON.parse(readFileSync(join(D, `${id}.json`), "utf8")), pg = m.pages[pno];
  return { img: { file: `lf2/court-and-spotlight/tlc/${pg.file}`, w: pg.w, h: pg.h }, r: (...ph) => ph.flatMap((p) => { if (!m.rects[p]) throw new Error(`rect missing: ${id} ${p}`); return m.rects[p]; }) };
};
const Q = pdf("lyv10q", "32"), N = pdf("nyag", "1"), D1 = pdf("dojts", "1"), D2 = pdf("dojts", "2"), D3 = pdf("dojts", "3"), D5 = pdf("dojts", "5"), D8 = pdf("dojts", "8");

export const SOURCES = {
  Q: { title: "Live Nation Entertainment, Form 10-Q for the quarter ended 30 September 2026, note 6 (commitments and contingent liabilities)", url: "https://www.sec.gov/Archives/edgar/data/0001335258/000133525826000053/lyv-20260930.htm" },
  D: { title: "United States v. Live Nation Entertainment, Inc., No. 1:24-cv-03973-AS (S.D.N.Y.), Docs. 1171 and 1171-1: DOJ letter and settlement term sheet, filed 9 March 2026", url: "https://www.justice.gov/atr/media/1443801/dl" },
  N: { title: "New York Attorney General, 'Attorney General James and Coalition of States Win Trial Against Live Nation and Ticketmaster', 15 April 2026", url: "https://ag.ny.gov/press-release/2026/attorney-general-james-and-coalition-states-win-trial-against-live-nation-and" },
};
const BUG = "Primary sources: SEC filing · court docket · NY Attorney General";
const QL = "Live Nation Form 10-Q, note 6 · sec.gov", DL = "Settlement term sheet · Doc. 1171-1 · filed 9 March 2026", NL = "NY Attorney General release · 15 April 2026";
const img = (S) => ({ file: S.img.file, w: S.img.w, h: S.img.h });

export const EPISODE = {
  channel: "court-and-spotlight", slug: "live-nation", title: "The Government Settled With Live Nation. 34 Attorneys General Didn't.", target_minutes: 6,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "L01", part: "cold open", ref: "mxCZUz2F24E 0:00: real documents collaged over a dark field, claim words highlighted", src: ["N", "Q", "D"], frames: [20, 70, 150],
      vo: "On the fifteenth of April 2026, a federal jury found that Live Nation and Ticketmaster had unlawfully kept a monopoly over ticketing at major concert venues. A week into that same trial, the company had signed a settlement term sheet with the United States government. Both are in the public record, and they are not the same thing.",
      scene: { type: "collage", title: "Live Nation and Ticketmaster", bug: BUG, items: [
        { ...img(N), crop: { x: 50, y: 268, w: 780, h: 60 }, x: 120, y: 120, width: 1000, rot: -2, mark: N.r("Jury Finds Live Nation and Ticketmaster Illegally Eliminated Competition") },
        { ...img(Q), crop: { x: 60, y: 414, w: 830, h: 46 }, x: 760, y: 420, width: 1040, rot: 1.5, mark: Q.r("Early in the trial, the Company entered into a binding term sheet") },
        { ...img(D1), crop: { x: 80, y: 552, w: 790, h: 42 }, x: 260, y: 700, width: 1000, rot: -1, mark: D1.r("attached is the settlement term sheet signed by the United") }] } },
    { id: "L02", part: "cold open", ref: "Relations diagram: who stood where", src: ["Q", "N"], frames: [140],
      vo: "It was not one plaintiff. The Department of Justice settled. In the weeks after, six more states settled. The remaining states and the District of Columbia went on to the jury. That is how one trial produced both a settlement and a verdict.",
      scene: { type: "relations", title: "Who settled, who went to verdict", focus: "lit", bug: BUG, nodes: [
        { id: "ln", label: "Live Nation · Ticketmaster", sub: "defendants", x: 960, y: 540, kind: "subject" },
        { id: "doj", label: "United States (DOJ)", sub: "settled", x: 420, y: 260 }, { id: "six", label: "Six states", sub: "settled afterwards", x: 1500, y: 260 },
        { id: "lit", label: "Litigating States", sub: "remaining states and DC", x: 420, y: 820 }, { id: "jury", label: "Jury", sub: "verdict, 15 April 2026", x: 1500, y: 820 }],
        links: [{ a: "doj", b: "ln", label: "term sheet, 9 March" }, { a: "six", b: "ln", label: "same relief, a share of the fund" }, { a: "lit", b: "ln", label: "went to trial" }, { a: "jury", b: "lit", label: "verdict for the states" }] } },
    { id: "L03", part: "the lawsuit", ref: "-p_TBe0Re_s: date card between sections", src: ["Q"], frames: [60],
      vo: "It started in May 2024.",
      scene: { type: "date", big: "May 2024", small: "The complaint" } },
    { id: "L04", part: "the lawsuit", ref: "SunnyV2 / FRONTLINE: the real filing, camera on each decisive line", src: ["Q"], frames: [80, 320, 520],
      vo: "In May 2024 the Department of Justice and the attorneys general of twenty-nine states and the District of Columbia sued Live Nation Entertainment and Ticketmaster in federal court in New York. Ten more states joined that August. Among the relief the complaint requested, in the company's own words, was the divestiture of Ticketmaster.",
      scene: { type: "source", image: Q.img, status: "official", bug: BUG, label: QL, highlights: [
        { rects: Q.r("filed a civil antitrust complaint", "twenty-nine states plus the District of Columbia"), from: 60 }, { rects: Q.r("adding ten additional states as plaintiffs"), from: 330 }, { rects: Q.r("the divestiture of Ticketmaster by the Company"), from: 470 }] } },
    { id: "L05", part: "the lawsuit", ref: "Case timeline: the dated sequence from the filing", src: ["Q", "N", "D"], frames: [140],
      vo: "Here is the sequence the documents give. The complaint, in May 2024. Ten states added that August. In February 2026 the court granted the company's summary judgment motion in part and denied it in part. The trial began on the second of March. The settlement terms were made public on the ninth. The jury returned its verdict on the fifteenth of April.",
      scene: { type: "timeline", title: "The case, on the record", active: 5, bug: BUG, nodes: [
        { date: "May 2024", title: "DOJ and states sue", status: "fact", text: "The Department of Justice and 29 states plus DC sue Live Nation and Ticketmaster in S.D.N.Y.", source: "10-Q, note 6" },
        { date: "Aug 2024", title: "Ten states added", status: "fact", text: "An amended complaint adds ten more states as plaintiffs.", source: "10-Q, note 6" },
        { date: "Feb 2026", title: "Summary judgment", status: "finding", text: "The court grants the company's motion in part and denies it in part.", source: "10-Q, note 6" },
        { date: "2 Mar 2026", title: "Trial begins", status: "fact", text: "The trial begins, per the New York Attorney General's release.", source: "NY AG, 15 April 2026" },
        { date: "9 Mar 2026", title: "Terms made public", status: "official", text: "The DOJ files a signed settlement term sheet; the 10-Q says its terms were made public that day.", source: "Doc. 1171-1" },
        { date: "15 Apr 2026", title: "Jury verdict", status: "finding", text: "Verdict for the Litigating States on all claims that remained. The company disputes it.", source: "10-Q, note 6" }] } },
    { id: "L06", part: "the settlement", ref: "-p_TBe0Re_s: date card between sections", src: ["D"], frames: [60],
      vo: "The ninth of March, 2026.",
      scene: { type: "date", big: "9 March 2026", small: "A week into the trial" } },
    { id: "L07", part: "the settlement", ref: "SunnyV2 / FRONTLINE: the real term sheet, camera on the decisive line", src: ["D"], frames: [60, 300],
      vo: "The Department of Justice's letter to the judge attached a settlement term sheet, signed by the United States and by the defendants. The term sheet says it constitutes resolution of Live Nation's civil liabilities arising out of the Division's litigation. And a footnote adds a condition: no agreement can be final until it has been reduced to a proposed final judgment, signed by all parties, and the requirements of the Tunney Act are satisfied.",
      scene: { type: "source", image: D2.img, status: "official", bug: BUG, label: DL, highlights: [
        { rects: D2.r("constitutes resolution", "civil liabilities"), from: 60 }, { rects: D2.r("can be final until it has been", "signed by all parties", "Tunney Act"), from: 330 }] } },
    { id: "L08", part: "the settlement", ref: "SunnyV2 / FRONTLINE: the real term sheet, camera on the decisive line", src: ["D"], frames: [60, 200, 340],
      vo: "What did the company agree to? Ticketmaster would offer venues fully exclusive contracts of at most four years. It would cap its service fees at fifteen percent in the amphitheatres that Live Nation owns, operates or controls. And Live Nation would divest ownership or control of the concert venues listed in Appendix A.",
      scene: { type: "source", image: D3.img, status: "official", bug: BUG, label: DL + " · page 2 of 7", highlights: [
        { rects: D3.r("for a maximum term of four years"), from: 60 }, { rects: D3.r("Ticketmaster will cap its service fees in Amphitheaters", "at 15%."), from: 250 }, { rects: D3.r("divest ownership", "Upon divestiture, these concert venues will conduct a"), from: 440 }] } },
    { id: "L09", part: "the settlement", ref: "SunnyV2 / FRONTLINE: the real appendix, camera on the list", src: ["D", "Q"], frames: [60, 260],
      vo: "Appendix A lists thirteen venues, from Empower FCU in Syracuse to the Wharf Amphitheatre in Orange Beach, Alabama. The complaint had requested, among other things, the divestiture of Ticketmaster. The divestiture in the term sheet is of these venues.",
      scene: { type: "source", image: D8.img, status: "official", bug: BUG, label: DL + " · Appendix A", highlights: [
        { rects: D8.r("Appendix A", "Empower FCU"), from: 50 }, { rects: D8.r("Pine Knob Music Theatre"), from: 200 }] } },
    { id: "L10", part: "the settlement", ref: "WiRLNEl-4bk: one figure, its source on screen", src: ["D"], frames: [80],
      vo: "The term sheet also sets up a settlement fund of two hundred and eighty million, three hundred and eighty-eight thousand, two hundred and ninety-seven dollars, to settle claims for monetary relief or civil penalties brought by certain states. It says the fund is paid, in part, as compensatory restitution to settle the damages claims of consumers in those states.",
      scene: { type: "amount", count: "THE SETTLEMENT FUND", value: "$280,388,297", label: "to settle claims for monetary relief or civil penalties brought by certain states", detail: "Paid, in part, as compensatory restitution to settle consumers' damages claims in those states.", source: "Term sheet, Doc. 1171-1, page 4 of 7", status: "official", bug: BUG } },
    { id: "L11", part: "the settlement", ref: "SunnyV2 / FRONTLINE: the real term sheet, camera on the decisive line", src: ["D"], frames: [60, 260],
      vo: "The decree would remain in force for eight years. And the term sheet says the defendants agree to a penalty of five million dollars for a violation of the consent decree.",
      scene: { type: "source", image: D5.img, status: "official", bug: BUG, label: DL + " · page 4 of 7", highlights: [
        { rects: D5.r("The decree will remain in force for eight years."), from: 40 }, { rects: D5.r("Defendants agree to a penalty", "$5 million for a violation"), from: 170 }] } },
    { id: "L12", part: "the settlement", ref: "SunnyV2 / FRONTLINE: the real filing, camera on the decisive line", src: ["Q"], frames: [60, 260, 420],
      vo: "The company's filing describes the same settlement in its own words. It says the terms, made public on the ninth of March, initially provided for a two hundred and eighty million dollar fund. In the following weeks six more states settled, with shares of that fund totalling about eighteen point six million dollars. The settlement was formalised in a proposed final judgment filed on the twelfth of June, and the judge must approve it before it takes final effect.",
      scene: { type: "source", image: Q.img, status: "official", bug: BUG, label: QL, highlights: [
        { rects: Q.r("initially provided for a $280 million settlement fund"), from: 80 }, { rects: Q.r("six additional states", "totaling approximately $18.6 million"), from: 260 }, { rects: Q.r("Proposed Final Judgment filed with the district court on June 12, 2026", "must approve the settlement before it takes final effect"), from: 430 }] } },
    { id: "L13", part: "the verdict", ref: "-p_TBe0Re_s: date card between sections", src: ["N"], frames: [60],
      vo: "The fifteenth of April, 2026.",
      scene: { type: "date", big: "15 April 2026", small: "The verdict" } },
    { id: "L14", part: "the verdict", ref: "SunnyV2 / FRONTLINE: the real release, camera on the decisive line", src: ["N"], frames: [60, 260],
      vo: "The New York Attorney General's release of that day says that after a five-week trial, the jury found for New York and a coalition of thirty-three other attorneys general.",
      scene: { type: "source", image: N.img, status: "official", bug: BUG, label: NL, highlights: [
        { rects: N.r("Jury Finds Live Nation and Ticketmaster Illegally Eliminated Competition"), from: 50 }, { rects: N.r("After a five-week trial", "33 other attorneys general"), from: 200 }] } },
    { id: "L15", part: "the verdict", ref: "mxCZUz2F24E: white-box black-serif quote card with who and where", src: ["N"], frames: [90],
      vo: "The release also says that during the trial, which began on the second of March, the Department of Justice reached a settlement with Live Nation, which the coalition rejected, choosing to continue the litigation. It describes the jury's findings this way.",
      scene: { type: "quote", text: "The jury found that Ticketmaster unlawfully maintains a monopoly in the market for ticketing services at major concert venues. The jury also found that Live Nation has a monopoly in the market for large amphitheaters used by artists and that Live Nation unlawfully requires artists who use the amphitheaters it owns to also use its event promotion services.", who: "New York Attorney General", where: "Release, 15 April 2026", status: "official", mark: [5, 8], bug: BUG } },
    { id: "L16", part: "the verdict", ref: "WiRLNEl-4bk: one figure, its source on screen", src: ["N"], frames: [80],
      vo: "The release headline puts one number on the overcharge: one dollar and seventy-two cents per ticket in higher fees, for New Yorkers. That is a New York figure, not a national one.",
      scene: { type: "amount", count: "NEW YORK ONLY", value: "$1.72", label: "per ticket in higher fees, New Yorkers overcharged", detail: "The release's own headline figure. It is not a national total.", source: "NY Attorney General, 15 April 2026", status: "official", bug: BUG } },
    { id: "L17", part: "the verdict", ref: "SunnyV2 / FRONTLINE: the real filing, camera on the decisive line", src: ["Q"], frames: [60, 300],
      vo: "The company's filing is more careful about the damages. It says the jury returned a verdict for the Litigating States on all claims that remained, including an award of damages measured per ticket sold, but without calculating the number of tickets. So a total is not in the record I could read.",
      scene: { type: "source", image: Q.img, status: "official", bug: BUG, label: QL, highlights: [
        { rects: Q.r("the jury returned a verdict for the Litigating States on all claims that remained"), from: 60 }, { rects: Q.r("without calculating the number of tickets"), from: 380 }] } },
    { id: "L18", part: "the response", ref: "SunnyV2 / FRONTLINE: the real filing, camera on the decisive line", src: ["Q"], frames: [60, 260, 440],
      vo: "The company disagrees. It says the jury verdict and damages award are legally infirm in a number of respects, and that it intends to file an appeal to the Second Circuit. In July the court heard argument on its motions for judgment as a matter of law and for a new trial. Those motions are still pending.",
      scene: { type: "source", image: Q.img, status: "official", bug: BUG, label: QL, highlights: [
        { rects: Q.r("legally infirm in a number of respects"), from: 60 }, { rects: Q.r("intends to file an appeal to the U.S. Court of Appeals for the Second Circuit"), from: 240 }, { rects: Q.r("Those motions are still pending."), from: 460 }] } },
    { id: "L19", part: "the response", ref: "WiRLNEl-4bk: one figure, its source on screen", src: ["Q"], frames: [80],
      vo: "In the nine months to the thirtieth of September 2026, the company recognised four hundred and fifty million dollars. It calls that its best estimate of the ultimate loss associated with the settling states and the jury's damages award.",
      scene: { type: "amount", count: "RECOGNISED, NINE MONTHS TO 30 SEPT 2026", value: "$450 million", label: "the company's best estimate of the ultimate loss from the settling states and the jury's damages award", detail: "It adds that there can be no assurance the court will approve the settlement, or that it will succeed in challenging the verdict.", source: "Live Nation Form 10-Q, note 6", status: "official", bug: BUG } },
    { id: "L20", part: "the other case", ref: "SunnyV2 / FRONTLINE: the real filing, allegations labelled", src: ["Q"], frames: [60, 300],
      vo: "There is a second case, and it is separate. In September 2025 the Federal Trade Commission, joined by seven states, sued Live Nation and Ticketmaster in California. Among other things, the plaintiffs allege that ticket prices were advertised as deceptively lower than the prices displayed at checkout. Those are allegations. The filing says the company's motion to dismiss was denied in September 2026.",
      scene: { type: "source", image: Q.img, status: "allegation", bug: BUG, label: QL + " · Federal Trade Commission complaint", highlights: [
        { rects: Q.r("deceptively lower than prices displayed at checkout"), from: 200 }, { rects: Q.r("the Company filed a motion to dismiss the complaint in January 2026, which was denied in September"), from: 470 }] } },
    { id: "L21", part: "the ending", ref: "Case timeline: where it stood", src: ["Q", "N"], frames: [140],
      vo: "So here is where it stood in the company's filing for the quarter ended the thirtieth of September 2026. The settlement was filed as a proposed final judgment on the twelfth of June, and the judge had yet to approve it. The post-trial motions were argued in July and were still pending. A remedies phase was still to come, and the company said it intended to appeal. The total damages and the remedies are not in the documents I read, so I have not guessed them.",
      scene: { type: "timeline", title: "Where it stood, per the 10-Q (quarter ended 30 September 2026)", active: 3, bug: BUG, nodes: [
        { date: "12 Jun 2026", title: "Proposed final judgment filed", status: "official", text: "The DOJ settlement is formalised. The judge must approve it before it takes final effect.", source: "10-Q, note 6" },
        { date: "Jul 2026", title: "Post-trial motions argued", status: "fact", text: "Judgment as a matter of law and a new trial: argued in July, still pending.", source: "10-Q, note 6" },
        { date: "To come", title: "Remedies phase", status: "fact", text: "The court is to assess the equitable remedies the plaintiffs seek, and civil penalties under certain state laws.", source: "10-Q, note 6" },
        { date: "Intended", title: "Appeal", status: "reported", text: "The company says it intends to appeal to the Second Circuit, as needed and in due course.", source: "10-Q, note 6" }] } },
  ],
  transitions: [],
  thumbs: [],
};
