// AIT-S1 visual plan, faceless formula B: the paper's own pages and figures, number pops on the source chart,
// a picture change every 1.8-3.5 s on the spoken words. No faces, no memes, no stock.
window.SHOTS = {
  mark: "AI TESTED",
  bg: "#0a0f1a",
  cardEnter: "tilt",
  caption: { y: 1420, size: 86, keyword_color: "#ffd400", keywords: ["tripled", "examples", "chain-of-thought", "eight", "step.", "18", "57", "beat", "small", "100", "emerges", "scale."] },
  credit: { from: 0, text: "WEI ET AL. 2022 · ARXIV:2201.11903 · CC BY 4.0" },
  shots: [
    { start: 0, src: "assets/fig2.png", layout: "card", cardTop: 250, cardH: 1000, box: [0.0, 0.18, 1.0, 0.80], box2: [0.30, 0.30, 0.70, 0.66],
      highlights: [{ at: "event:tripled", style: "box", box: [0.595, 0.72, 0.137, 0.16] }, { at: "event:tripled", style: "box", box: [0.724, 0.57, 0.137, 0.31] }] },
    { start: "event:examples1", src: "assets/fig1.png", layout: "card", fit: "cover", cardTop: 300, cardH: 900, box: [0.5, 0.0, 0.5, 1.0], box2: [0.52, 0.05, 0.46, 0.9] },
    { start: "event:paper", src: "assets/title.png", layout: "card", cardTop: 420, cardH: 460, box: [0.05, 0.10, 0.9, 0.22], box2: [0.07, 0.11, 0.86, 0.20],
      highlights: [{ at: "event:paper", box: [0.097, 0.133, 0.806, 0.057] }, { at: "event:paper", box: [0.272, 0.199, 0.457, 0.057] }] },
    { start: "event:instead", src: "assets/fig1.png", layout: "card", fit: "cover", cardTop: 300, cardH: 900, box: [0.0, 0.05, 0.5, 0.95], box2: [0.02, 0.1, 0.46, 0.85],
      highlights: [{ at: "event:bare", box: [0.064, 0.366, 0.159, 0.039] }] },
    { start: "event:eight", src: "assets/fig1.png", layout: "card", fit: "cover", cardTop: 300, cardH: 900, box: [0.5, 0.05, 0.5, 0.95], box2: [0.52, 0.1, 0.46, 0.85],
      highlights: [{ at: "event:step", box: [0.549, 0.369, 0.44, 0.08] }] },
    { start: "event:math", src: "assets/fig2.png", layout: "card", cardTop: 250, cardH: 1000, box: [0.0, 0.25, 1.0, 0.73], box2: [0.25, 0.30, 0.75, 0.66],
      highlights: [{ at: "event:p18", style: "box", box: [0.595, 0.72, 0.137, 0.16] }, { at: "event:p57", style: "box", box: [0.724, 0.57, 0.137, 0.31] }] },
    { start: "event:beat", src: "assets/fig2.png", layout: "card", cardTop: 250, cardH: 1000, box: [0.0, 0.25, 1.0, 0.73], box2: [0.0, 0.30, 0.9, 0.66],
      highlights: [{ at: "event:beat", style: "box", box: [0.466, 0.58, 0.137, 0.30] }, { at: "event:beat", style: "box", box: [0.724, 0.57, 0.137, 0.31] }] },
    { start: "event:small", src: "assets/fig4.png", layout: "card", cardTop: 220, cardH: 1080, box: [0.0, 0.0, 1.0, 1.0], box2: [0.0, 0.10, 1.0, 0.45],
      highlights: [{ at: "event:small", style: "box", box: [0.10, 0.20, 0.9, 0.24] }] },
    { start: "event:b100", src: "assets/fig4.png", layout: "card", cardTop: 220, cardH: 1080, box: [0.55, 0.16, 0.45, 0.34], box2: [0.62, 0.18, 0.38, 0.30],
      highlights: [{ at: "event:b100", style: "box", box: [0.84, 0.227, 0.14, 0.227] }] },
    { start: "event:concl", src: "assets/fig4.png", layout: "card", cardTop: 220, cardH: 1080, box: [0.0, 0.10, 1.0, 0.40], box2: [0.55, 0.16, 0.45, 0.34],
      highlights: [{ at: "event:emerges", style: "box", box: [0.70, 0.227, 0.28, 0.227] }] }
  ],
  overlays: [
    { kind: "pill", text: "MATH SCORE ×3 · NO RETRAINING", at: 0, until: "event:examples1", y: 190 },
    { kind: "pill", text: "“AN EMERGENT ABILITY OF MODEL SCALE”", at: "event:emerges", until: "end", y: 1250 },
    { kind: "number", text: "×3", sub: "MATH SCORE", at: "event:tripled", until: "event:examples1", y: 1060 },
    { kind: "pill", text: "8 WORKED EXAMPLES", at: "event:eight", until: "event:math", y: 1250 },
    { kind: "number", text: "18%", sub: "STANDARD PROMPT", at: "event:p18", until: "event:p57", y: 1060 },
    { kind: "number", text: "57%", sub: "CHAIN OF THOUGHT", at: "event:p57", until: "event:beat", y: 1060 },
    { kind: "pill", text: "PRIOR BEST: 55%", at: "event:beat", until: "event:small", y: 1250 },
    { kind: "number", text: "~100B", sub: "PARAMETERS", at: "event:b100", until: "event:concl", y: 1060 }
  ]
};
