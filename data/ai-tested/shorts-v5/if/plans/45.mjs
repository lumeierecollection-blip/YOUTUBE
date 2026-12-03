// Short 45: "mountain" spelled backwards, ten runs per model (own test, Groq, 2026-12-03). Facts: facts/45.facts.json. Loop: "And it spelled it wrong" flows into "Zero out of ten".
import { helpers } from "./_h.mjs";
export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const R = "v7/45/raw/";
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
        { y: 590, ...N, words: [w(11, "spelled")] },
        { y: 670, ...BO, words: run(12, ["one", "word"], BO) },
        { y: 765, ...XL, words: [b(14, "backwards", XL)] },
      ] },
    ] },
    { i: 15, grid: true, els: [
      { k: "card", img: R + "word.png", y: 260, w: 560, h: 106, t: T[17] },
      { k: "lines", lines: [
        { y: 100, ...N, words: run(15, ["The", "word", "was"]) },
        { y: 480, ...XL, words: [b(18, "mountain", XL)] },
      ] },
    ] },
    { i: 19, els: [
      { k: "card", img: R + "q-rev.png", y: 300, w: 560, h: 201, t: T[20] },
      { k: "lines", lines: [
        { y: 60, ...N, words: run(19, ["The", "question", "was"]) },
        { y: 540, ...N, words: run(22, ["to", "spell", "it"]) },
        { y: 650, ...XL, words: [b(25, "backwards", XL)] },
      ] },
    ] },
    { i: 26, grid: true, els: [
      { k: "card", img: R + "word-rev.png", y: 300, w: 560, h: 106, t: T[28] },
      { k: "cut", img: R + "check.svg", y: 620, w: 140, h: 140, t: T[31] },
      { k: "lines", lines: [
        { y: 90, ...N, words: run(26, ["The", "right", "answer"]) },
        { y: 175, ...N, words: run(29, ["is", "on", "screen"]) },
      ] },
    ] },
    { i: 32, els: [
      { k: "card", img: R + "m-qwen.png", y: 300, w: 560, h: 145, t: T[34] },
      { k: "cut", img: R + "octicon-server.svg", y: 640, w: 170, h: 170, t: T[34] },
      { k: "lines", lines: [
        { y: 100, ...N, words: run(32, ["The", "model"]) },
      ] },
    ] },
    { i: 35, grid: true, els: [
      { k: "card", img: R + "a-qwen.png", y: 290, w: 560, h: 357, t: T[35] },
      { k: "lines", lines: [
        { y: 60, ...N, words: [w(35, "gave")] },
        { y: 580, ...XL, words: [b(36, "eight", XL)] },
        { y: 720, ...N, words: run(37, ["different", "spellings"]) },
      ] },
    ] },
    { i: 39, els: [
      { k: "cut", img: R + "x.svg", y: 300, w: 200, h: 200, t: T[41] },
      { k: "lines", lines: [
        { y: 560, ...N, words: run(39, ["Never", "the"]) },
        { y: 650, ...XL, words: [b(41, "right", XL)] },
        { y: 770, ...BO, words: [b(42, "one")] },
      ] },
    ] },
    { i: 43, grid: true, els: [
      { k: "card", img: R + "a-120b.png", y: 330, w: 560, h: 357, t: T[43] },
      { k: "lines", lines: [
        { y: 60, ...N, words: [w(43, "gpt-oss-120b")] },
        { y: 590, ...N, words: run(52, ["spelled", "it"]) },
        { y: 680, ...XL, words: [b(54, "right", XL)] },
        { y: 790, ...N, words: run(55, ["every", "time"]) },
      ] },
    ] },
    { i: 57, els: [
      { k: "cut", img: R + "check.svg", y: 190, w: 190, h: 190, t: T[60] },
      { k: "lines", lines: [
        { y: 440, sz: 170, wt: 800, words: [w(57, "10", { sz: 170, wt: 800 })] },
        { y: 590, ...N, words: run(58, ["out", "of"]) },
        { y: 675, ...XL, words: [b(60, "10", XL)] },
      ] },
    ] },
    { i: 61, grid: true, els: [
      { k: "cut", img: R + "octicon-question.svg", y: 190, w: 190, h: 190, t: T[65] },
      { k: "lines", lines: [
        { y: 420, ...BO, words: [b(61, "Same"), b(62, "word")] },
        { y: 505, ...BO, words: [b(63, "Same"), b(64, "question")] },
        { y: 620, ...XL, words: [b(65, "Different", XL)] },
        { y: 735, ...XL, words: [b(66, "models", XL)] },
      ] },
    ] },
    { i: 67, els: [
      { k: "cut", img: R + "octicon-calendar.svg", y: 190, w: 190, h: 190, t: T[72] },
      { k: "lines", lines: [
        { y: 420, ...N, words: run(67, ["Ten", "runs", "each"]) },
        { y: 500, ...N, words: [w(70, "on"), b(71, "Groq")] },
        { y: 590, ...N, words: [w(72, "on")] },
        { y: 665, ...XL, words: [b(73, "third", XL)] },
        { y: 770, ...XL, words: [b(74, "December", XL)] },
      ] },
    ] },
    { i: 75, grid: true, els: [
      { k: "mark", y: 250, t: T[75] },
      { k: "lines", lines: [
        { y: 450, ...N, words: [w(75, "Follow")] },
        { y: 555, ...XL, words: run(76, ["AI", "Tested"], XL) },
      ] },
    ] },
    { i: 78, grid: true, els: [
      { k: "cut", img: R + "x.svg", y: 300, w: 200, h: 200, t: T[82] },
      { k: "lines", lines: [{ y: 560, ...N, words: run(78, ["And", "it", "spelled", "it", "wrong"]) }] },
    ] },
  ];
  const sfx = [
    sfxAt(0.08, "sfx2/boom_hit.mp3", 0.3, 1.2),
    ...[4, 15, 19, 26, 32, 35, 39, 43, 57, 61, 67, 75, 78].map((i) => whoosh(i)),
    sfxAt(T[3] - 0.05, "sfx2/impact_low.mp3", 0.25, 1.0),
    sfxAt(T[36], "sfx2/error_beep.mp3", 0.1, 0.6),
    sfxAt(T[28], "sfx2/chime.mp3", 0.14, 1.0),
    click(17), click(20), click(60),
    sfxAt(T[43] - 0.05, "sfx2/switch_click.mp3", 0.12, 0.4),
  ];
  return { ...finish(scenes, sfx), loop: true };
}
