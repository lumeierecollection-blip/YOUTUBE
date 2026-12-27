// RL-S3 visual plan, revision 1 (r0 review: pill text unreadable (page stroke bug fixed), timeline outside safe area, b6 statue too dark -> daylight statue photo) (see /mnt/project-files/seven-channel/first-shorts/rival-lines/visual-plan.md).
// Mix per spec section 3: real licensed photos of Chapman (portrait, blue plaque, statue), original law diagrams, a goals chart,
// result cards, schematic formations, a quote card, a "before 1925" card and an honours timeline. Cuts land on the spoken words.
// Diagrams are full-frame images drawn by production/RL-S3/diagrams.py on the runner; they are not moved (no Ken Burns on boards).
window.SHOTS = {
  mark: "RIVAL LINES",
  bg: "#0b0e14",
  cardEnter: "tilt",
  caption: { y: 1478, size: 80, keyword_color: "#ffd400",
             keywords: ["chapman", "centreback", "holes", "1925", "three", "two", "511", "sevennil", "newcastle", "buchan", "centrehalf", "fournil", "claimed", "stoppers", "chapman's", "trophies"] },
  credit: { from: 0, text: "PHOTOS VIA WIKIMEDIA COMMONS: CHAPMAN PORTRAIT (PUBLIC DOMAIN) · PLAQUE: QWGHLM, CC BY-SA 2.5 · STATUES: DAVID HOLT, CC BY-SA 2.0; RONNIE MACDONALD, CC BY 2.0" },
  shots: [
    { start: 0, src: "assets/chapman.jpg", layout: "card", cardTop: 330, cardW: 0.62, cardH: 795, fit: "contain", box: [0, 0, 1, 1] },
    { start: "event:credit", src: "assets/plaque.jpg", layout: "card", cardTop: 470, cardW: 0.88, cardH: 640, fit: "cover", box: [0.05, 0.02, 0.9, 0.96], box2: [0.12, 0.08, 0.76, 0.84] },
    { start: "event:holes", src: "assets/statue.jpg", box: [0.10, 0.02, 0.78, 0.70], box2: [0.16, 0.05, 0.66, 0.60] },
    { start: "event:y1925", src: "assets/offside_old.png", box: [0, 0, 1, 1] },
    { start: "event:two", src: "assets/offside_new.png", box: [0, 0, 1, 1] },
    { start: "event:goals", src: "assets/goals.png", box: [0, 0, 1, 1] },
    { start: "event:lost", src: "assets/newcastle.png", box: [0, 0, 1, 1] },
    { start: "event:buchan", src: "assets/buchan_card.png", box: [0, 0, 1, 1] },
    { start: "event:centrehalf", src: "assets/formation_235.png", box: [0, 0, 1, 1] },
    { start: "event:twodays", src: "assets/formation_3back.png", box: [0, 0, 1, 1] },
    { start: "event:won", src: "assets/westham.png", box: [0, 0, 1, 1] },
    { start: "event:claimed", src: "assets/buchan_quote.png", box: [0, 0, 1, 1] },
    { start: "event:historians", src: "assets/stoppers.png", box: [0, 0, 1, 1] },
    { start: "event:idea2", src: "assets/statue2.jpg", box: [0.15, 0.0, 0.375, 1.0], box2: [0.17, 0.04, 0.34, 0.92] },
    { start: "event:trophies", src: "assets/trophies.png", box: [0, 0, 1, 1] }
  ],
  overlays: [
    { kind: "pill", text: "ARSENAL MANAGER, 1925-1934", at: 0.15, until: "event:credit", y: 1240 },
    { kind: "pill", text: "BLUE PLAQUE AT HIS LONDON HOME", at: "event:credit", until: "event:holes", y: 1230 },
    { kind: "pill", text: "+511 GOALS · +43%", at: "event:n511", until: "event:lost", y: 1352 }
  ]
};
