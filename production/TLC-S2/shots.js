// TLC-S2 visual plan, revision 0. Moon Shorts grammar: named target on screen under the hook, proof on screen for every claim,
// hard cuts on the spoken words (about 2-3.5 s), one yellow caption keyword. TLC-S1 r1 lesson: no run of document pages, so
// documents alternate with real photographs (van, court, box, HQ, Iliad manuscript) and one original comparison graphic.
// Document crops are framed on the phrase found in the PDF text at build time (focus / find, see tools/assets/fetch.py).
window.SHOTS = {
  mark: "THE LAST CLAUSE",
  bg: "#0b0b0d",
  cardEnter: "tilt",
  caption: { y: 1478, size: 82, keyword_color: "#ffd400", keywords: ["one", "four", "six", "fifteen", "alleged", "accidental", "two", "wrongdoing", "iliad", "war", "name"] },
  credit: { from: "event:homers", text: "SOURCE: FTC v. AMAZON (W.D. WASH.), COMPLAINT 2023 + ORDER 2025 · PHOTOS: WIKIMEDIA COMMONS" },
  shots: [
    { start: 0, src: "assets/van.jpg", box: [0.12, 0.0, 0.76, 1.0], box2: [0.2, 0.06, 0.6, 0.88], dim: 0.12 },
    { start: "event:leaving", kind: "compare",
      left: { label: "JOIN", value: "1–2", sub: "CLICKS" },
      right: { label: "LEAVE", rows: [{ text: "4 PAGES", at: "event:four" }, { text: "6 CLICKS", at: "event:six" }, { text: "15 OPTIONS", at: "event:fifteen" }] },
      source: "FTC AMENDED COMPLAINT, PARA. 128 (ALLEGATION)" },
    { start: "event:b2", src: "assets/c_cover.png", layout: "card", cardTop: 430, cardH: 640, cardW: 0.9, fit: "cover", focus: "c_cover:amazon", focusW: 0.95, zoom: 0.05,
      highlights: [{ at: "event:ftc", find: "c_cover:ftc" }, { at: "event:alleged", find: "c_cover:amazon" }] },
    { start: "event:b3", src: "assets/c_p3.png", layout: "card", cardTop: 430, cardH: 640, cardW: 0.9, fit: "cover", focus: "c_p3:littered", focusW: 0.62,
      highlights: [{ at: "event:littered", find: "c_p3:littered" }, { at: "event:accidental", find: "c_p3:accidental" }] },
    { start: "event:b4", src: "assets/court.jpg", box: [0.1, 0.0, 0.8, 1.0], box2: [0.18, 0.05, 0.64, 0.9], dim: 0.15 },
    { start: "event:settled", src: "assets/box.jpg", box: [0.1, 0.0, 0.8, 1.0], box2: [0.2, 0.08, 0.6, 0.84], dim: 0.3 },
    { start: "event:admitting", src: "assets/o_p3.png", layout: "card", cardTop: 430, cardH: 640, cardW: 0.9, fit: "cover", focus: "o_p3:admit", focusW: 0.6,
      highlights: [{ at: "event:admitting", find: "o_p3:admit" }] },
    { start: "event:b5", src: "assets/hq.jpg", box: [0.1, 0.0, 0.8, 1.0], box2: [0.16, 0.06, 0.68, 0.88], dim: 0.2 },
    { start: "event:complaint", src: "assets/c_p7.png", layout: "card", cardTop: 430, cardH: 640, cardW: 0.9, fit: "cover", focus: "c_p7:named", focusW: 0.6,
      highlights: [{ at: "event:name", find: "c_p7:named" }] },
    { start: "event:homers", src: "assets/iliad.jpg", box: [0.05, 0.05, 0.9, 0.9], box2: [0.18, 0.18, 0.64, 0.64], dim: 0.25 }
  ],
  overlays: [
    { kind: "number", text: "1–2", sub: "CLICKS TO JOIN", at: "event:one", until: "event:leaving", y: 1200 },
    { kind: "pill", text: "FTC v. AMAZON.COM · 2023", at: "event:y2023", until: "event:b3", y: 1210 },
    { kind: "pill", text: "FEDERAL COURT · SEATTLE · SEPT 2025", at: "event:b4", until: "event:settled", y: 1210 },
    { kind: "number", text: "$2.5B", sub: "SETTLEMENT", at: "event:two", until: "event:admitting", y: 1200 },
    { kind: "pill", text: "INTERNAL NAME: “ILIAD”", at: "event:iliad", until: "event:homers", y: 1210 },
    { kind: "pill", text: "HOMER'S ILIAD", at: "event:homers", until: "end", y: 1210 }
  ]
};
