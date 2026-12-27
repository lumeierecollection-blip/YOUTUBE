// AIT-S2 visual plan (r3: cards 0.86 wide inside the 54 px safe margin; table cells that are on screen when spoken; r2: bigger document cards for legibility, fixed pill text, timeline label inside the safe area). Investigative document Short: the NTSB's own photo and report pages, the spoken words highlighted
// on the page as they are said (tilt-in, punch-in), and an original drawn countdown (timeline overlay) for the two times
// the story turns on (5.6 s, 1.2 s). No stock, no faces, no fake interfaces, no music. All media: NTSB, US federal work.
window.SHOTS = {
  mark: "AI TESTED",
  bg: "#0a0f1a",
  cardEnter: "tilt",
  caption: { y: 1480, size: 80, keyword_color: "#ffd400", keywords: ["56", "12", "jaywalkers", "vehicle", "other", "bicycle", "history", "emergency", "design", "tv", "culture", "detected"] },
  credit: { from: 0, text: "SOURCE: NTSB HIGHWAY ACCIDENT REPORT HAR-19/03 (2019) · PHOTO: NTSB · PUBLIC DOMAIN" },
  shots: [
    { start: 0, src: "assets/ntsb_photo.jpg", layout: "card", cardTop: 300, cardH: 900, cardW: 0.9, box: [0, 0, 1, 1], box2: [0.07, 0.06, 0.86, 0.86] },
    { start: "event:detected", src: "assets/p_v.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.21, 0.31, 0.47, 0.306], box2: [0.22, 0.32, 0.45, 0.293],
      highlights: [{ at: "event:detected", box: [0.2555, 0.421, 0.3933, 0.0168] }] },
    { start: "event:b2", src: "assets/p16.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.47, 0.69, 0.46, 0.30], box2: [0.48, 0.70, 0.44, 0.287],
      highlights: [{ at: "event:crossing", box: [0.5086, 0.864, 0.3738, 0.0168] }, { at: "event:jay", box: [0.5175, 0.881, 0.3279, 0.0168] }] },
    { start: "event:b3", src: "assets/p15.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.11, 0.21, 0.46, 0.30], box2: [0.11, 0.42, 0.46, 0.30],
      highlights: [{ at: "event:veh", style: "box", box: [0.415, 0.3944, 0.0864, 0.014] }, { at: "event:oth", style: "box", box: [0.463, 0.545, 0.0709, 0.014] },
                   { at: "event:bic", style: "box", box: [0.415, 0.644, 0.1205, 0.014] }] },
    { start: "event:each", src: "assets/p17.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.10, 0.07, 0.50, 0.326], box2: [0.105, 0.075, 0.49, 0.32],
      highlights: [{ at: "event:hist", box: [0.1177, 0.126, 0.4669, 0.0168] }] },
    { start: "event:b4", src: "assets/p16.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.39, 0.28, 0.48, 0.313], box2: [0.40, 0.30, 0.46, 0.30],
      highlights: [{ at: "event:emerg", box: [0.5611, 0.4114, 0.2424, 0.014] }, { at: "event:design", box: [0.5701, 0.43, 0.1953, 0.014] }] },
    { start: "event:held", src: "assets/p13.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.44, 0.58, 0.47, 0.306], box2: [0.45, 0.59, 0.45, 0.293],
      highlights: [{ at: "event:held", box: [0.4883, 0.673, 0.1505, 0.0168] }, { at: "event:held", box: [0.7519, 0.673, 0.1304, 0.0168] }] },
    { start: "event:b5", src: "assets/p20.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.10, 0.20, 0.47, 0.306], box2: [0.105, 0.21, 0.46, 0.30],
      highlights: [{ at: "event:switched", box: [0.258, 0.304, 0.2941, 0.0168] }, { at: "event:aeb", box: [0.1177, 0.322, 0.3613, 0.0168] }] },
    { start: "event:backup", src: "assets/p24.png", layout: "card", fit: "contain", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.115, 0.165, 0.775, 0.23], box2: [0.60, 0.25, 0.29, 0.09],
      highlights: [{ at: "event:safety", style: "box", box: [0.812, 0.296, 0.03, 0.019] }] },
    { start: "event:stream", src: "assets/p1.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.42, 0.56, 0.47, 0.306], box2: [0.43, 0.57, 0.45, 0.293],
      highlights: [{ at: "event:stream", box: [0.589, 0.6501, 0.2209, 0.0168] }] },
    { start: "event:b6", src: "assets/p_v.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.11, 0.63, 0.55, 0.359], box2: [0.11, 0.64, 0.55, 0.359],
      highlights: [{ at: "event:b6", box: [0.1177, 0.702, 0.173, 0.0198] }, { at: "event:b6", box: [0.3377, 0.755, 0.3183, 0.0168] }] },
    { start: "event:inadequate", src: "assets/p_vi.png", layout: "card", fit: "cover", cardTop: 300, cardH: 820, cardW: 0.86, box: [0.30, 0.04, 0.47, 0.306], box2: [0.31, 0.05, 0.45, 0.293],
      highlights: [{ at: "event:inadequate", box: [0.4334, 0.109, 0.2028, 0.0168] }] }
  ],
  overlays: [
    { kind: "pill", text: "TEMPE, ARIZONA · MARCH 18, 2018", at: 0, until: "event:detected", y: 200 },
    { kind: "pill", text: "NTSB ACCIDENT REPORT HAR-19/03", at: "event:detected", until: "event:b2", y: 200 },
    { kind: "timeline", at: "event:s56", until: "event:b2", y: 1262, from: 6, to: 0, end_label: "IMPACT",
      marks: [{ v: 5.6, label: "FIRST DETECTED", at: "event:s56" }] },
    { kind: "pill", text: "NOT DESIGNED FOR JAYWALKERS", at: "event:jay", until: "event:b3", y: 1262 },
    { kind: "pill", text: "THE SYSTEM'S OWN LOG · NTSB TABLE", at: "event:b3", until: "event:each", y: 200 },
    { kind: "pill", text: "“EXCLUDED TRACKING HISTORY”", at: "event:hist", until: "event:b4", y: 1262 },
    { kind: "timeline", at: "event:b4", until: "event:b5", y: 1262, from: 6, to: 0, end_label: "IMPACT",
      marks: [{ v: 5.6, label: "DETECTED", at: "event:b4" }, { v: 1.2, value: "1.2 s", align: "right", at: "event:s12" }],
      band: { a: 1.2, b: 0.2, label: "BRAKING HELD 1 s", at: "event:design" } },
    { kind: "pill", text: "“NOT ACTIVE AT THE TIME OF THE CRASH”", at: "event:aeb", until: "event:backup", y: 1262 },
    { kind: "pill", text: "OPERATOR'S PHONE USE, MARCH 18", at: "event:safety", until: "event:stream", y: 1262 },
    { kind: "pill", text: "“STREAMING A TELEVISION SHOW”", at: "event:stream", until: "event:b6", y: 1262 },
    { kind: "pill", text: "NTSB · PROBABLE CAUSE", at: "event:b6", until: "end", y: 200 },
    { kind: "pill", text: "“INADEQUATE SAFETY CULTURE”", at: "event:inadequate", until: "end", y: 1262 }
  ]
};
