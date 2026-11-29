// Short 43: the same easy subtraction asked to an AI model ten times, wrong nine times (own test, Groq, 2026-11-29). Facts: facts/43.facts.json. Loop: "And it was wrong" flows into "Nine times out of ten".
import { helpers } from "./_h.mjs";
export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const A = "v7/43/", R = A + "raw/";
  const N = { sz: 46, wt: 500 }, BO = { sz: 64, wt: 700 }, XL = { sz: 92, wt: 800 };
  const b = (i, text, o = BO) => w(i, text, o);
  const scenes = [
    { i: 0, grid: true, els: [
      { k: "cut", img: R + "octicon-alert.svg", y: 150, w: 170, h: 170, t: -0.5 },
      { k: "count", y: 330, t: 0, to: 9, dur: 0.9, sz: 240 },
      { k: "lines", lines: [
        { y: 640, ...N, words: run(1, ["times", "out", "of"]) },
        { y: 715, ...XL, words: [b(4, "ten", XL)] },
      ] },
    ] },
    { i: 5, els: [
      { k: "cut", img: R + "octicon-server.svg", y: 330, w: 210, h: 210, t: T[10] },
      { k: "lines", lines: [
        { y: 60, ...N, words: run(5, ["That", "is", "how", "often", "a"]) },
        { y: 150, ...BO, words: [b(10, "big"), b(11, "AI"), b(12, "model")] },
        { y: 590, ...N, words: run(13, ["got", "one"]) },
        { y: 670, ...BO, words: [b(15, "subtraction")] },
        { y: 765, ...XL, words: [b(16, "wrong", XL)] },
      ] },
    ] },
    { i: 17, grid: true, els: [
      { k: "card", img: R + "q-sub.png", y: 190, w: 560, h: 164, t: T[18] },
      { k: "lines", lines: [
        { y: 60, ...N, words: run(17, ["The", "question", "was"]) },
        { y: 450, ...XL, words: [b(20, "8.8", XL)] },
        { y: 565, ...N, words: [w(23, "minus")] },
        { y: 640, ...XL, words: [b(24, "8.11", XL)] },
      ] },
    ] },
    { i: 28, els: [
      { k: "cut", img: R + "check.svg", y: 190, w: 190, h: 190, t: T[31] },
      { k: "lines", lines: [
        { y: 420, ...N, words: run(28, ["The", "answer", "is"]) },
        { y: 520, sz: 170, wt: 800, words: [w(31, "0.69", { sz: 170, wt: 800 })] },
      ] },
    ] },
    { i: 35, grid: true, els: [
      { k: "card", img: R + "m-120b.png", y: 230, w: 560, h: 145, t: T[36] },
      { k: "lines", lines: [
        { y: 100, ...N, words: run(35, ["The", "model"]) },
        { y: 480, ...BO, words: run(37, ["G", "P", "T"], BO) },
        { y: 580, ...BO, words: run(40, ["O", "S", "S"], BO) },
        { y: 690, ...XL, words: [b(43, "120B", XL)] },
      ] },
    ] },
    { i: 46, els: [
      { k: "card", img: R + "a-120b.png", y: 290, w: 560, h: 357, t: T[46] },
      { k: "lines", lines: [
        { y: 40, ...N, words: [w(46, "said")] },
        { y: 580, ...XL, words: [b(47, "-0.31", XL)] },
        { y: 720, ...N, words: [w(51, "in 9 of 10 runs")] },
      ] },
    ] },
    { i: 52, grid: true, els: [
      { k: "card", img: R + "a-20b.png", y: 290, w: 560, h: 357, t: T[53] },
      { k: "lines", lines: [
        { y: 50, ...N, words: run(52, ["Its", "smaller", "version"]) },
        { y: 580, ...N, words: [w(55, "missed")] },
        { y: 650, ...XL, words: [b(56, "5", XL), b(57, "of", XL), b(59, "10", XL)] },
      ] },
    ] },
    { i: 60, els: [
      { k: "cut", img: R + "octicon-question.svg", y: 190, w: 190, h: 190, t: T[64] },
      { k: "lines", lines: [
        { y: 420, ...BO, words: [b(60, "Same"), b(61, "model")] },
        { y: 505, ...BO, words: [b(62, "Same"), b(63, "question")] },
        { y: 620, ...XL, words: [b(64, "Different", XL)] },
        { y: 735, ...XL, words: [b(65, "answers", XL)] },
      ] },
    ] },
    { i: 66, grid: true, els: [
      { k: "card", img: R + "q-mult.png", y: 224, w: 560, h: 208, t: T[69] },
      { k: "lines", lines: [
        { y: 60, ...N, words: run(66, ["Then", "we", "asked"]) },
        { y: 430, ...XL, words: [b(69, "12,345", XL)] },
        { y: 545, ...N, words: [w(75, "times")] },
        { y: 615, ...XL, words: [b(76, "6,789", XL)] },
      ] },
    ] },
    { i: 82, els: [
      { k: "card", img: R + "a-mult.png", y: 290, w: 560, h: 357, t: T[82] },
      { k: "lines", lines: [
        { y: 570, ...XL, words: [b(82, "Ten", XL), b(83, "tries", XL)] },
        { y: 690, ...XL, words: [b(84, "Ten", XL), b(85, "correct", XL)] },
      ] },
    ] },
    { i: 86, grid: true, els: [
      { k: "cut", img: R + "check.svg", x: 150, y: 190, w: 170, h: 170, t: T[88] },
      { k: "cut", img: R + "x.svg", x: 458, y: 190, w: 170, h: 170, t: T[93] },
      { k: "lines", lines: [
        { y: 410, ...N, words: run(86, ["It", "can", "ace"]) },
        { y: 490, ...BO, words: [b(89, "the"), b(90, "hard"), b(91, "sum")] },
        { y: 590, ...N, words: run(92, ["and", "fail"]) },
        { y: 670, ...BO, words: [b(94, "the"), b(95, "easy"), b(96, "one")] },
      ] },
    ] },
    { i: 97, els: [
      { k: "cut", img: R + "octicon-calendar.svg", y: 190, w: 190, h: 190, t: T[102] },
      { k: "lines", lines: [
        { y: 420, ...N, words: run(97, ["Ten", "runs", "each"]) },
        { y: 500, ...N, words: [w(100, "on"), b(101, "Groq")] },
        { y: 590, ...N, words: [w(102, "on")] },
        { y: 665, ...XL, words: [b(103, "29", XL), b(105, "November", XL)] },
      ] },
    ] },
    { i: 106, grid: true, els: [
      { k: "mark", y: 250, t: T[106] },
      { k: "lines", lines: [
        { y: 450, ...N, words: [w(106, "Follow")] },
        { y: 555, ...XL, words: run(107, ["AI", "Tested"], XL) },
      ] },
    ] },
    { i: 109, grid: true, els: [
      { k: "cut", img: R + "x.svg", y: 300, w: 200, h: 200, t: T[112] },
      { k: "lines", lines: [{ y: 560, ...N, words: run(109, ["And", "it", "was", "wrong"]) }] },
    ] },
  ];
  const sfx = [
    sfxAt(0.08, "sfx2/boom_hit.mp3", 0.3, 1.2),
    ...[5, 17, 28, 35, 46, 52, 60, 66, 82, 86, 97, 106, 109].map((i) => whoosh(i)),
    sfxAt(T[16] - 0.05, "sfx2/impact_low.mp3", 0.25, 1.0),
    sfxAt(T[47], "sfx2/error_beep.mp3", 0.1, 0.6),
    sfxAt(T[85], "sfx2/chime.mp3", 0.14, 1.0),
    click(18), click(31), click(69), click(76),
    sfxAt(T[60] - 0.05, "sfx2/switch_click.mp3", 0.12, 0.4),
  ];
  return { ...finish(scenes, sfx), loop: true };
}
