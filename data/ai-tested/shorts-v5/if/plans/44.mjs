// Short 44: reference-matching rebuild of Short 43's own test (same facts, new staging).
// Visual language: InsiderForce reference 0JZtdAtJiyk — grey→ink words, coral drifting prop,
// black pill, large shadowed real-answer cards with a highlight on the exact evidence.
// Facts: data/ai-tested/tests/2026-11-29-groq.json; publish notes: if/43.publish.md.
//
// CYCLE 1 FIX: every headline is split so it fits the 608px design canvas (the first
// render clipped long lines); the answer highlight now sits on the single 0.69 row.
import { helpers } from "./_h.mjs";
export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const R = "v7/44/raw/";
  const N = { sz: 46, wt: 500 }, BO = { sz: 64, wt: 700 }, XL = { sz: 72, wt: 800 };
  const b = (i, text, o = BO) => w(i, text, o);
  const scenes = [
    // 0.0–~3.6 s: number and consequence on frame one, split to fit the canvas.
    { i: 0, grid: true, els: [
      { k: "accent", t: 0.05, x: 520, y: 115, r: 150 },
      { k: "mark", y: 880, t: 0.1 },
      { k: "lines", lines: [
        { y: 80, ...XL, words: run(0, ["Nine", "out"], XL) },
        { y: 170, sz: 92, wt: 800, words: run(2, ["of", "ten"], { sz: 92, wt: 800 }) },
        { y: 270, ...N, words: run(4, ["That", "is", "how", "often"]) },
        { y: 340, ...N, words: run(8, ["one", "AI", "model"]) },
      ] },
      { k: "count", y: 520, t: T[0], to: 9, dur: 0.7, sz: 220 },
      { k: "lines", lines: [
        { y: 700, ...BO, words: run(11, ["got", "a", "simple"], BO) },
        { y: 800, ...BO, words: [b(14, "subtraction"), w(15, "wrong", { ...XL, pill: true })] },
      ] },
    ] },
    // 3.6–8 s: exact prompt, large and highlighted.
    { i: 16, grid: true, els: [
      { k: "accent", t: T[16], x: 70, y: 900, r: 120 },
      { k: "lines", lines: [{ y: 70, ...N, words: run(16, ["The", "question", "was"]) }] },
      { k: "card", img: R + "q-sub.png", y: 320, w: 560, h: 190, t: T[18] },
      { k: "highlight", t: T[19], x: 18, y: 272, w: 566, h: 62, label: "PROMPT" },
      { k: "lines", lines: [
        { y: 600, ...BO, words: run(19, ["eight", "point"], BO) },
        { y: 680, ...XL, words: [b(21, "eight", XL)] },
        { y: 770, ...BO, words: run(22, ["minus", "eight"], BO) },
        { y: 850, ...BO, words: run(24, ["point", "eleven"], BO) },
      ] },
    ] },
    // 8–10.5 s: correct answer, demonstrated with a real check mark.
    { i: 26, els: [
      { k: "cut", img: R + "check.svg", y: 750, w: 250, h: 250, t: T[27] },
      { k: "lines", lines: [
        { y: 70, ...N, words: run(26, ["The", "correct", "answer", "is"]) },
        { y: 250, sz: 120, wt: 800, words: run(30, ["zero", "point"], { sz: 120, wt: 800 }) },
        { y: 400, sz: 180, wt: 800, words: run(32, ["six", "nine"], { sz: 180, wt: 800 }) },
      ] },
    ] },
    // 10.5–14 s: method card.
    { i: 34, grid: true, els: [
      { k: "accent", t: T[34], x: 530, y: 860, r: 130 },
      { k: "card", img: R + "m-120b.png", y: 730, w: 560, h: 150, t: T[34] },
      { k: "lines", lines: [
        { y: 80, ...N, words: run(34, ["We", "sent", "the", "same", "prompt"]) },
        { y: 250, ...BO, words: run(39, ["ten", "times"], BO) },
        { y: 340, ...BO, words: run(41, ["through", "the"], BO) },
        { y: 450, ...XL, words: [b(43, "Groq", XL), b(44, "API", XL)] },
      ] },
    ] },
    // 14–20 s: raw ten answers, single correct row outlined (cycle 1 position fix).
    { i: 45, els: [
      { k: "lines", lines: [
        { y: 55, ...N, words: run(45, ["Nine", "answers", "were"]) },
        { y: 125, ...BO, words: run(48, ["minus", "zero"], BO) },
        { y: 195, ...BO, words: run(50, ["point", "three", "one"], BO) },
        { y: 275, ...N, words: run(53, ["Only", "one", "was"]) },
        { y: 335, ...XL, words: [w(56, "right", { ...XL, pill: true })] },
      ] },
      { k: "card", img: R + "a-120b.png", y: 650, w: 560, h: 357, t: T[45] },
      { k: "highlight", t: T[53], x: 14, y: 630, w: 280, h: 54, label: "RIGHT" },
    ] },
    // 20–23.5 s: smaller model — a new condition, not a repeated card.
    { i: 57, grid: true, els: [
      { k: "accent", t: T[57], x: 525, y: 180, r: 130 },
      { k: "card", img: R + "a-20b.png", y: 660, w: 560, h: 357, t: T[58] },
      { k: "lines", lines: [
        { y: 70, ...N, words: run(57, ["The", "smaller", "model"]) },
        { y: 170, ...BO, words: run(60, ["got", "it"], BO) },
        { y: 250, ...XL, words: [w(62, "wrong", { ...XL, pill: true })] },
        { y: 380, ...BO, words: run(63, ["five", "times"], BO) },
        { y: 460, ...BO, words: run(65, ["out", "of", "ten"], BO) },
      ] },
    ] },
    // 23.5–28 s: change of task — the hard multiplication.
    { i: 68, grid: true, els: [
      { k: "card", img: R + "m-120b.png", y: 740, w: 560, h: 150, t: T[68] },
      { k: "lines", lines: [
        { y: 70, ...N, words: run(68, ["Then", "we", "asked", "the", "same", "big", "model"]) },
        { y: 260, ...BO, words: run(77, ["twelve", "thousand"], BO) },
        { y: 340, ...BO, words: run(79, ["three", "hundred"], BO) },
        { y: 420, ...BO, words: run(81, ["forty", "five"], BO) },
      ] },
    ] },
    { i: 83, els: [
      { k: "card", img: R + "q-mult.png", y: 660, w: 560, h: 208, t: T[83] },
      { k: "highlight", t: T[84], x: 18, y: 566, w: 566, h: 80, label: "HARD SUM" },
      { k: "lines", lines: [
        { y: 150, ...N, words: [b(83, "by"), b(84, "six")] },
        { y: 220, ...BO, words: run(85, ["thousand", "seven"], BO) },
        { y: 300, ...BO, words: run(87, ["hundred", "eighty", "nine"], BO) },
      ] },
    ] },
    // 28–31 s: payoff — actual ten correct outputs, highlighted.
    { i: 90, els: [
      { k: "accent", t: T[90], x: 80, y: 160, r: 140 },
      { k: "card", img: R + "a-mult.png", y: 690, w: 560, h: 357, t: T[90] },
      { k: "highlight", t: T[90], x: 14, y: 520, w: 566, h: 340, label: "10 / 10" },
      { k: "lines", lines: [
        { y: 100, sz: 120, wt: 800, words: run(90, ["Ten", "tries"], { sz: 120, wt: 800 }) },
        { y: 230, sz: 120, wt: 800, words: run(92, ["ten", "correct"], { sz: 120, wt: 800 }) },
      ] },
    ] },
    // 31–35 s: visual contrast — hard sum right, easy sum wrong.
    { i: 94, grid: true, els: [
      { k: "cut", img: R + "check.svg", x: 150, y: 230, w: 190, h: 190, t: T[96] },
      { k: "cut", img: R + "x.svg", x: 458, y: 230, w: 190, h: 190, t: T[101] },
      { k: "link", t: T[100], x: 252, y: 320, w: 104 },
      { k: "lines", lines: [
        { y: 440, ...BO, words: run(94, ["It", "can", "ace"], BO) },
        { y: 510, ...BO, words: run(97, ["the", "hard", "sum"], BO) },
        { y: 590, ...BO, words: run(100, ["and", "fail"], BO) },
        { y: 660, ...BO, words: run(102, ["the", "easy", "one"], BO) },
        { y: 750, ...N, words: [w(101, "fail", { ...N, pill: true })] },
      ] },
    ] },
    // 35–38 s: honest instruction, split to fit.
    { i: 105, grid: true, els: [
      { k: "lines", lines: [
        { y: 80, ...N, words: run(105, ["So"]) },
        { y: 180, ...XL, words: [w(106, "check", { ...XL, pill: true })] },
        { y: 280, ...XL, words: run(107, ["the", "answer"], XL) },
        { y: 400, ...BO, words: run(109, ["before", "you"], BO) },
        { y: 470, ...BO, words: run(111, ["trust", "it"], BO) },
      ] },
      { k: "bullets", y: 640, gap: 90, sz: 44, items: [
        { words: [b(106, "check", BO)] },
        { words: [b(108, "answer", BO)] },
        { words: [b(111, "trust", BO)] },
      ] },
    ] },
    // 38–41 s: our own short question end card — no reference funnel copied.
    { i: 113, grid: true, els: [
      { k: "mark", y: 230, t: T[113] },
      { k: "comment", y: 470, w: 530, t: T[113], text: "What should we test next?", sz: 40 },
    ] },
  ];
  const clears = [0, 16, 26, 34, 45, 57, 68, 83, 90, 94, 105, 113];
  const sfx = [
    sfxAt(0.04, "sfx2/boom_hit.mp3", 0.32, 1.2),
    ...clears.slice(1).map((i) => sfxAt(T[i] - 0.12, "sfx2/whoosh_quick.mp3", 0.09, 0.45)),
    sfxAt(T[3], "sfx2/impact_low.mp3", 0.2, 0.9),
    sfxAt(T[15], "sfx2/switch_click.mp3", 0.12, 0.4),
    click(18), click(45), click(90),
    sfxAt(T[56], "sfx2/error_beep.mp3", 0.09, 0.5),
    sfxAt(T[93], "sfx2/chime.mp3", 0.13, 1.0),
  ];
  return { ...finish(scenes, sfx), loop: false };
}
