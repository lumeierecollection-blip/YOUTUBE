// TLC-S2 visual plan, revision 2 (r1 frames: cover crop clipped 'FEDERAL', $2.5B overlapped the box card, para. 3 text small).
// Revision 1 (r0 frame review: pills unreadable from a stroke bug, cover page too small, phrase cut at the card edge,
// manuscript over-zoomed, box shot missed the logo, 4.6 s document hold in b3). Moon Shorts grammar: Moon Shorts grammar: named target on screen under the hook, proof on screen for every claim,
// hard cuts on the spoken words (about 2-3.5 s), one yellow caption keyword. TLC-S1 r1 lesson: no run of document pages, so
// documents alternate with real photographs (van, court, box, HQ, Iliad manuscript) and one original comparison graphic.
// Document crops are framed on the phrase found in the PDF text at build time (focus / find, see tools/assets/fetch.py).
window.SHOTS = {
  mark: "THE LAST CLAUSE",
  bg: "#0b0b0d",
  cardEnter: "tilt",
  caption: { y: 1478, size: 82, keyword_color: "#ffd400", keywords: ["one", "four", "six", "fifteen", "alleged", "accidental", "two", "wrongdoing", "iliad", "war", "name"] },
  credit: { from: "event:homers", text: "SOURCES: FTC v. AMAZON COURT FILINGS · PHOTOS: WIKIMEDIA COMMONS" },
  shots: [
    { start: 0, src: "assets/van.jpg", box: [0.5, 0.0, 0.48, 1.0], box2: [0.56, 0.06, 0.4, 0.88], dim: 0.12 },
    { start: "event:leaving", kind: "compare",
      left: { label: "JOIN", value: "1–2", sub: "CLICKS" },
      right: { label: "LEAVE", rows: [{ text: "4 PAGES", at: "event:four" }, { text: "6 CLICKS", at: "event:six" }, { text: "15 OPTIONS", at: "event:fifteen" }] },
      source: "FTC AMENDED COMPLAINT, PARA. 128 (ALLEGATION)" },
    { start: "event:b2", src: "assets/c_cover.png", layout: "card", cardTop: 430, cardH: 640, cardW: 0.9, fit: "cover", focus: "c_cover:ftc", focusW: 0.62, focusDx: 0.06, zoom: 0.04,
      highlights: [{ at: "event:ftc", find: "c_cover:ftc", n: 1 }, { at: "event:alleged", find: "c_cover:amazon", n: 1 }] },
    { start: "event:b3", src: "assets/hq.jpg", box: [0.0, 0.0, 1.0, 0.62], box2: [0.06, 0.04, 0.88, 0.55], dim: 0.2 },
    { start: "event:littered", src: "assets/c_p3.png", layout: "card", cardTop: 430, cardH: 640, cardW: 0.9, fit: "cover", focus: "c_p3:littered", focusW: 0.56, focusDx: 0.1,
      highlights: [{ at: "event:littered", find: "c_p3:littered" }, { at: "event:accidental", find: "c_p3:accidental" }] },
    { start: "event:b4", src: "assets/court.jpg", box: [0.1, 0.0, 0.8, 1.0], box2: [0.18, 0.05, 0.64, 0.9], dim: 0.15 },
    { start: "event:settled", src: "assets/box.jpg", layout: "card", cardTop: 400, cardH: 745, cardW: 0.92, fit: "cover", box: [0.0, 0.0, 1.0, 1.0], box2: [0.05, 0.1, 0.9, 0.9] },
    { start: "event:admitting", src: "assets/o_p3.png", layout: "card", cardTop: 430, cardH: 640, cardW: 0.9, fit: "cover", focus: "o_p3:admit", focusW: 0.6,
      highlights: [{ at: "event:admitting", find: "o_p3:admit" }] },
    { start: "event:b5", src: "assets/hq.jpg", box: [0.0, 0.4, 1.0, 0.6], box2: [0.05, 0.45, 0.9, 0.54], dim: 0.25 },
    { start: "event:complaint", src: "assets/c_p7.png", layout: "card", cardTop: 430, cardH: 640, cardW: 0.9, fit: "cover", focus: "c_p7:named", focusW: 0.6,
      highlights: [{ at: "event:name", find: "c_p7:named" }] },
    { start: "event:homers", src: "assets/iliad.jpg", layout: "card", cardTop: 560, cardH: 330, cardW: 0.94, fit: "contain", box: [0.0, 0.0, 1.0, 1.0], box2: [0.05, 0.05, 0.9, 0.9] }
  ],
  overlays: [
    { kind: "number", text: "1–2", sub: "CLICKS TO JOIN", at: "event:one", until: "event:leaving", y: 1200 },
    { kind: "pill", text: "FTC v. AMAZON.COM · 2023", at: "event:y2023", until: "event:b3", y: 1210 },
    { kind: "pill", text: "FEDERAL COURT · SEATTLE · SEPT 2025", at: "event:b4", until: "event:settled", y: 1210 },
    { kind: "number", text: "$2.5B", sub: "SETTLEMENT", at: "event:two", until: "event:admitting", y: 1290 },
    { kind: "pill", text: "INTERNAL NAME: “ILIAD”", at: "event:iliad", until: "event:homers", y: 1210 },
    { kind: "pill", text: "HOMER'S ILIAD", at: "event:homers", until: "end", y: 1060 }
  ]
};
