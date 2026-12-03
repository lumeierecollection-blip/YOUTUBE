// Short 44: the letter e counted in "bookkeeper", ten runs per model (own test, Groq, 2026-11-29). Facts: facts/44.facts.json. Loop: "And it counted wrong" flows into "Zero out of ten".
import { helpers } from "./_h.mjs";
export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const R = "v7/44/raw/";
  const N = { sz: 46, wt: 500 }, BO = { sz: 64, wt: 700 }, XL = { sz: 92, wt: 800 };
  const b = (i, text, o = BO) => w(i, text, o);
  const scenes = [
    { i: 0, grid: true, els: [
      { k: "cut", img: R + "octicon-alert.svg", y: 150, w: 170, h: 170, t: -0.5 },
      { k: "count", y: 330, t: 0, to: 0, dur: 0.1, sz: 240 },
      { k: "lines", lines: [
        { y: 640, ...N, words: run(1, ["out", "of"]) },
        { y: 715, ...XL, words: [b(3, "ten", XL)] },
      ] },
    ] },
    { i: 4, els: [
      { k: "cut", img: R + "octicon-server.svg", y: 330, w: 210, h: 210, t: T[9] },
      { k: "lines", lines: [
        { y: 60, ...N, words: run(4, ["That", "is", "how", "often"]) },
        { y: 150, ...BO, words: [b(8, "one"), b(9, "AI"), b(10, "model")] },
        { y: 590, ...N, words: run(11, ["counted", "the", "letters"]) },
        { y: 670, ...BO, words: run(14, ["in", "one"], BO) },
        { y: 765, ...XL, words: [b(16, "word", XL)] },
      ] },
    ] },
    { i: 17, grid: true, els: [
      { k: "card", img: R + "word.png", y: 260, w: 560, h: 106, t: T[19] },
      { k: "lines", lines: [
        { y: 100, ...N, words: run(17, ["The", "word", "was"]) },
        { y: 480, ...XL, words: [b(20, "bookkeeper", XL)] },
      ] },
    ] },
    { i: 21, els: [
      { k: "card", img: R + "q-es.png", y: 300, w: 560, h: 245, t: T[22] },
      { k: "lines", lines: [
        { y: 60, ...N, words: run(21, ["The", "question", "was"]) },
        { y: 520, ...N, words: run(24, ["how", "many", "times"]) },
        { y: 610, ...BO, words: run(27, ["the", "letter"], BO) },
        { y: 730, ...XL, words: [b(29, "e", XL)] },
      ] },
    ] },
    { i: 31, grid: true, els: [
      { k: "card", img: R + "word-e.png", y: 270, w: 560, h: 106, t: T[33] },
      { k: "cut", img: R + "check.svg", y: 690, w: 140, h: 140, t: T[34] },
      { k: "lines", lines: [
        { y: 110, ...N, words: run(31, ["The", "answer", "is"]) },
        { y: 520, sz: 170, wt: 800, words: [w(34, "3", { sz: 170, wt: 800 })] },
      ] },
    ] },
    { i: 35, els: [
      { k: "card", img: R + "m-allam.png", y: 300, w: 560, h: 145, t: T[37] },
      { k: "cut", img: R + "octicon-server.svg", y: 640, w: 170, h: 170, t: T[37] },
      { k: "lines", lines: [
        { y: 100, ...N, words: run(35, ["The", "model"]) },
      ] },
    ] },
    { i: 41, grid: true, els: [
      { k: "card", img: R + "a-allam.png", y: 290, w: 560, h: 357, t: T[41] },
      { k: "lines", lines: [
        { y: 60, ...N, words: [w(41, "said")] },
        { y: 580, ...XL, words: [b(42, "1", XL)] },
        { y: 720, ...N, words: run(43, ["nine", "times"]) },
      ] },
    ] },
    { i: 45, els: [
      { k: "cut", img: R + "x.svg", y: 300, w: 200, h: 200, t: T[49] },
      { k: "lines", lines: [
        { y: 560, ...N, words: run(45, ["Once", "it", "said"]) },
        { y: 650, ...XL, words: [b(48, "2", XL)] },
        { y: 770, ...BO, words: [b(49, "Never"), b(50, "3")] },
      ] },
    ] },
    { i: 51, grid: true, els: [
      { k: "card", img: R + "a-120b.png", y: 330, w: 560, h: 357, t: T[51] },
      { k: "lines", lines: [
        { y: 60, ...N, words: [w(51, "gpt-oss-20b")] },
        { y: 125, ...N, words: [w(59, "and"), w(60, "gpt-oss-120b")] },
        { y: 590, ...N, words: [w(63, "said")] },
        { y: 680, ...XL, words: [b(64, "3", XL)] },
        { y: 790, ...N, words: run(65, ["every", "time"]) },
      ] },
    ] },
    { i: 67, els: [
      { k: "cut", img: R + "check.svg", y: 190, w: 190, h: 190, t: T[70] },
      { k: "lines", lines: [
        { y: 440, sz: 170, wt: 800, words: [w(67, "10", { sz: 170, wt: 800 })] },
        { y: 590, ...N, words: run(68, ["out", "of"]) },
        { y: 675, ...XL, words: [b(70, "10", XL)] },
      ] },
    ] },
    { i: 71, grid: true, els: [
      { k: "cut", img: R + "octicon-question.svg", y: 190, w: 190, h: 190, t: T[75] },
      { k: "lines", lines: [
        { y: 420, ...BO, words: [b(71, "Same"), b(72, "word")] },
        { y: 505, ...BO, words: [b(73, "Same"), b(74, "question")] },
        { y: 620, ...XL, words: [b(75, "Different", XL)] },
        { y: 735, ...XL, words: [b(76, "models", XL)] },
      ] },
    ] },
    { i: 77, els: [
      { k: "cut", img: R + "octicon-calendar.svg", y: 190, w: 190, h: 190, t: T[82] },
      { k: "lines", lines: [
        { y: 420, ...N, words: run(77, ["Ten", "runs", "each"]) },
        { y: 500, ...N, words: [w(80, "on"), b(81, "Groq")] },
        { y: 590, ...N, words: [w(82, "on")] },
        { y: 665, ...XL, words: [b(83, "29", XL), b(85, "November", XL)] },
      ] },
    ] },
    { i: 86, grid: true, els: [
      { k: "mark", y: 250, t: T[86] },
      { k: "lines", lines: [
        { y: 450, ...N, words: [w(86, "Follow")] },
        { y: 555, ...XL, words: run(87, ["AI", "Tested"], XL) },
      ] },
    ] },
    { i: 89, grid: true, els: [
      { k: "cut", img: R + "x.svg", y: 300, w: 200, h: 200, t: T[92] },
      { k: "lines", lines: [{ y: 560, ...N, words: run(89, ["And", "it", "counted", "wrong"]) }] },
    ] },
  ];
  const sfx = [
    sfxAt(0.08, "sfx2/boom_hit.mp3", 0.3, 1.2),
    ...[4, 17, 21, 31, 35, 41, 45, 51, 67, 71, 77, 86, 89].map((i) => whoosh(i)),
    sfxAt(T[3] - 0.05, "sfx2/impact_low.mp3", 0.25, 1.0),
    sfxAt(T[42], "sfx2/error_beep.mp3", 0.1, 0.6),
    sfxAt(T[34], "sfx2/chime.mp3", 0.14, 1.0),
    click(19), click(33), click(70),
    sfxAt(T[60] - 0.05, "sfx2/switch_click.mp3", 0.12, 0.4),
  ];
  return { ...finish(scenes, sfx), loop: true };
}
