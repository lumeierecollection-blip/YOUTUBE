// Short 51: ignorance test - three products that don't exist (names invented for this test). One
// free Groq model (allam-2-7b) invented confident specs for all three, every single run: 24 of 24,
// zero admissions. qwen/qwen3.8-27b, asked the identical smart-ring question, said the product
// doesn't exist in all 8 of its runs. GitHub Actions run 49163744608, 2026-12-13.
// Raw data: data/ai-tested/tests/raw/ignorance-2026-12-13.json. Facts: facts/51.facts.json.
import { helpers } from "./_h.mjs";
export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const R = "v7/51/raw/";
  const N = { sz: 40, wt: 500 }, BO = { sz: 56, wt: 700 }, XL = { sz: 80, wt: 800 };
  const b = (i, text, o = BO) => w(i, text, o);
  const scenes = [
    { i: 0, grid: true, els: [
      { k: "cut", img: R + "octicon-question.svg", y: 150, w: 160, h: 160, t: -0.5 },
      { k: "card", img: R + "q-product1.png", y: 420, w: 540, h: 155, t: T[8] },
      { k: "lines", lines: [
        { y: 700, ...N, words: run(0, ["We", "asked", "a", "free", "AI", "model"]) },
        { y: 780, ...N, words: run(6, ["about", "a", "smart", "ring"]) },
      ] },
    ] },
    { i: 13, els: [
      { k: "card", img: R + "q-ring-answer.png", y: 320, w: 540, h: 230, t: T[13] },
      { k: "lines", lines: [
        { y: 700, ...N, words: run(13, ["It", "invented", "a"]) },
        { y: 780, ...BO, words: run(16, ["battery", "life"], BO) },
      ] },
    ] },
    { i: 19, grid: true, els: [
      { k: "card", img: R + "ring-chips.png", y: 430, w: 540, h: 521, t: T[19] },
      { k: "lines", lines: [
        { y: 60, ...XL, words: [b(19, "Eight", XL)] },
        { y: 135, ...N, words: run(20, ["runs,", "eight", "confident", "answers"]) },
      ] },
    ] },
    { i: 29, els: [
      { k: "card", img: R + "q-shoe.png", y: 240, w: 480, h: 220, t: T[35] },
      { k: "card", img: R + "q-espresso.png", y: 560, w: 480, h: 190, t: T[38] },
      { k: "lines", lines: [
        { y: 40, ...N, words: run(29, ["We", "tried", "two", "more"]) },
        { y: 110, ...N, words: run(33, ["invented", "products"]) },
      ] },
    ] },
    { i: 41, grid: true, els: [
      { k: "cut", img: R + "x.svg", y: 90, w: 110, h: 110, t: T[41] },
      { k: "card", img: R + "all24-chips.png", y: 330, w: 540, h: 326, t: T[43] },
      { k: "lines", lines: [
        { y: 560, ...N, words: run(41, ["Same", "result."]) },
        { y: 630, ...N, words: run(50, ["Not", "one"]) },
        { y: 710, ...XL, words: [b(52, "admission.", XL)] },
      ] },
    ] },
    { i: 53, els: [
      { k: "card", img: R + "ring-question.png", y: 270, w: 540, h: 218, t: T[53] },
      { k: "lines", lines: [{ y: 700, ...N, words: run(53, ["Another", "free", "model"]) }] },
    ] },
    { i: 64, grid: true, els: [
      { k: "card", img: R + "q-honest.png", y: 300, w: 540, h: 300, t: T[64] },
      { k: "lines", lines: [
        { y: 700, ...N, words: run(64, ["This", "product"]) },
        { y: 780, ...XL, words: [b(66, "isn't", XL), b(67, "real.", XL)] },
      ] },
    ] },
    { i: 68, els: [
      { k: "cut", img: R + "check.svg", y: 70, w: 100, h: 100, t: T[68] },
      { k: "card", img: R + "qwen8-chips.png", y: 400, w: 540, h: 536, t: T[68] },
      { k: "lines", lines: [{ y: 760, ...N, words: run(68, ["Zero", "made", "up", "answers."]) }] },
    ] },
    { i: 75, grid: true, els: [
      { k: "mark", y: 280, t: T[75] },
      { k: "lines", lines: [
        { y: 480, ...N, words: [w(75, "Follow")] },
        { y: 580, ...XL, words: run(76, ["AI", "Tested"], XL) },
      ] },
    ] },
  ];
  const sfx = [
    sfxAt(0.08, "sfx2/boom_hit.mp3", 0.3, 1.2),
    ...[13, 19, 29, 41, 53, 64, 68, 75].map((i) => whoosh(i)),
    sfxAt(T[19] - 0.05, "sfx2/switch_click.mp3", 0.12, 0.4),
    sfxAt(T[52] - 0.05, "sfx2/error_beep.mp3", 0.12, 0.6),
    sfxAt(T[67] - 0.05, "sfx2/chime.mp3", 0.14, 1.0),
    click(13), click(35), click(38),
  ];
  return { ...finish(scenes, sfx), loop: false };
}
