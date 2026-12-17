// TLC-S1 visual plan, mirroring the Moon Shorts visual timeline: the named target on screen under each claim,
// documents as proof with the spoken line highlighted, hard cuts on the words (2.1-3.6 s), one yellow caption keyword.
window.SHOTS = {
  mark: "THE LAST CLAUSE",
  bg: "#0b0b0d",
  caption: { y: 1478, size: 82, keyword_color: "#ffd400", keywords: ["madoff's", "six", "fraud", "thirty", "feel", "accepted", "account", "end", "called", "astonished", "1992"] },
  credit: { from: "event:astonished_s", text: "SOURCE: SEC OIG REPORT OIG-509 (2009) · PHOTO: US DOJ, PUBLIC DOMAIN" },
  shots: [
    { start: 0, src: "assets/mugshot.jpg", box: [0.06, 0.04, 0.88, 0.80], box2: [0.20, 0.10, 0.60, 0.55] },
    { start: "event:sec", src: "assets/oig_p1.png", layout: "card", enter: "tilt", box: [0.08, 0.28, 0.84, 0.30], box2: [0.12, 0.31, 0.76, 0.24],
      highlights: [{ at: "event:sec", style: "box", box: [0.142, 0.365, 0.66, 0.127] }] },
    { start: "event:ig", src: "assets/oig_p41.png", layout: "card", fit: "cover", cardTop: 360, cardH: 760, box: [0.40, 0.03, 0.50, 0.34], box2: [0.42, 0.05, 0.46, 0.31],
      highlights: [{ at: "event:six2", box: [0.4389, 0.161, 0.3994, 0.0168] }, { at: "event:six2", box: [0.1471, 0.1785, 0.0681, 0.0168] }] },
    { start: "event:titled", src: "assets/oig_p41.png", layout: "card", fit: "cover", cardTop: 360, cardH: 760, box: [0.20, 0.28, 0.50, 0.34], box2: [0.23, 0.30, 0.44, 0.30],
      highlights: [{ at: "event:worlds", box: [0.255, 0.4398, 0.3469, 0.0168] }] },
    { start: "event:thirty", src: "assets/mugshot.jpg", box: [0.22, 0.20, 0.56, 0.36], box2: [0.26, 0.24, 0.48, 0.30], dim: 0.35 },
    { start: "event:asked", src: "assets/oig_p59.png", layout: "card", fit: "cover", cardTop: 360, cardH: 760, box: [0.44, 0.13, 0.50, 0.34], box2: [0.46, 0.15, 0.46, 0.31],
      highlights: [{ at: "event:feel", box: [0.6676, 0.283, 0.1699, 0.0168] }, { at: "event:feel", box: [0.1471, 0.3004, 0.0543, 0.0168] }] },
    { start: "event:accepted", src: "assets/mugshot.jpg", box: [0.30, 0.12, 0.45, 0.40], box2: [0.10, 0.06, 0.80, 0.72] },
    { start: "event:account", src: "assets/oig_p59.png", layout: "card", fit: "cover", cardTop: 360, cardH: 760, box: [0.13, 0.30, 0.50, 0.34], box2: [0.15, 0.32, 0.46, 0.31] },
    { start: "event:watchdog", src: "assets/oig_p59.png", layout: "card", fit: "cover", cardTop: 360, cardH: 760, box: [0.40, 0.35, 0.50, 0.34], box2: [0.42, 0.37, 0.46, 0.31],
      highlights: [{ at: "event:endgame", box: [0.6168, 0.5095, 0.1897, 0.0168] }, { at: "event:endgame", box: [0.1471, 0.527, 0.087, 0.0168] }] },
    { start: "event:noone", src: "assets/mugshot.jpg", box: [0.32, 0.30, 0.36, 0.22], box2: [0.34, 0.32, 0.32, 0.19], dim: 0.25 },
    { start: "event:astonished_s", src: "assets/oig_p59.png", layout: "card", fit: "cover", cardTop: 360, cardH: 760, box: [0.10, 0.40, 0.50, 0.34], box2: [0.12, 0.43, 0.40, 0.27],
      highlights: [{ at: "event:astonished", box: [0.1558, 0.5617, 0.1182, 0.0168] }] }
  ],
  overlays: [
    { kind: "number", text: "6", sub: "COMPLAINTS", at: "event:six1", dur: 1.6, y: 470 },
    { kind: "pill", text: "JUNE 1992 – DEC 2008", at: "event:y1992", until: "event:titled", y: 240 },
    { kind: "number", text: "~30", sub: "RED FLAGS", at: "event:thirty", until: "event:asked", y: 560 },
    { kind: "pill", text: "“ACCEPTED AS PLAUSIBLE”", at: "event:accepted", until: "event:account", y: 300 },
    { kind: "pill", text: "HIS DTC ACCOUNT NUMBER", at: "event:account", until: "event:watchdog", y: 240 },
    { kind: "pill", text: "NO ONE CALLED DTC", at: "event:noone", until: "event:astonished_s", y: 560 }
  ]
};
