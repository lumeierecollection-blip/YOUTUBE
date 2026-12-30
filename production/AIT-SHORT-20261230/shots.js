// AIT-SHORT-20261230 — existing OpenFilm stills renderer input.
// Official documentation screenshots are CC BY 4.0 assets, cropped and annotated.
// Editorial overlays are not Chrome controls and no live test is claimed.
window.SHOTS = {
  mark: "AI TESTED",
  bg: "#F6F2E8",
  cardEnter: "tilt",
  caption: {
    y: 1470,
    size: 74,
    keyword_color: "#285C85",
    keywords: ["slash", "rolling", "automatic", "Gemini", "page", "request", "yourself", "disable", "name", "description", "instructions", "gate", "promise"]
  },
  credit: {
    from: 0,
    text: "CHROME FOR DEVELOPERS · MILICA MIHAJLIJA · CC BY 4.0"
  },
  shots: [
    {
      start: 0,
      src: "assets/skills-library.png",
      layout: "full",
      box: [0.26, 0.0, 0.50, 1.0],
      box2: [0.29, 0.04, 0.46, 0.92],
      fit: "cover"
    },
    {
      start: "event:page_request",
      src: "assets/skill-detail.png",
      layout: "full",
      box: [0.38, 0.0, 0.50, 0.76],
      box2: [0.40, 0.02, 0.47, 0.73],
      fit: "cover"
    },
    {
      start: "event:name_description",
      src: "assets/skill-detail.png",
      layout: "full",
      box: [0.20, 0.06, 0.70, 0.68],
      box2: [0.24, 0.08, 0.64, 0.64],
      fit: "cover"
    },
    {
      start: "event:description_first_gate",
      src: "assets/skill-detail.png",
      layout: "full",
      box: [0.38, 0.0, 0.50, 0.76],
      box2: [0.42, 0.04, 0.44, 0.70],
      fit: "cover"
    }
  ],
  overlays: [
    { kind: "pill", text: "AUTO-USE IS ROLLING OUT", at: "event:rollout", until: "event:page_request", y: 360, fill: "#E8EEF3", color: "#17212A" },
    { kind: "pill", text: "PAGE + REQUEST", at: "event:page_request", until: "event:manual_launch", y: 360, fill: "#E8EEF3", color: "#17212A" },
    { kind: "pill", text: "MANUAL USE REMAINS", at: "event:manual_launch", until: "event:disable_per_skill", y: 1190, fill: "#E8EEF3", color: "#17212A" },
    { kind: "pill", text: "AUTO-USE: PER SKILL", at: "event:disable_per_skill", until: "event:name_description", y: 1190, fill: "#E8EEF3", color: "#17212A" },
    { kind: "number", text: "1", sub: "NAME + DESCRIPTION", at: "event:name_description", until: "event:fit_decision", y: 1000, fill: "#F2C94C", color: "#17212A" },
    { kind: "number", text: "2", sub: "RELEVANCE FILTER", at: "event:fit_decision", until: "event:full_instructions", y: 1000, fill: "#F2C94C", color: "#17212A" },
    { kind: "number", text: "3", sub: "FULL INSTRUCTIONS", at: "event:full_instructions", until: "event:description_first_gate", y: 1000, fill: "#F2C94C", color: "#17212A" },
    { kind: "pill", text: "FIRST GATE ≠ GUARANTEE", at: "event:description_first_gate", until: "end", y: 410, fill: "#E8EEF3", color: "#17212A" }
  ]
};