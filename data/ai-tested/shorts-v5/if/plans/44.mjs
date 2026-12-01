// Short 44: reference-matching rebuild of Short 43's own test (same facts, new staging).
// Visual language: InsiderForce reference 0JZtdAtJiyk — grey→ink words, coral drifting prop,
// black pill, large shadowed real-answer cards with a highlight on the exact evidence.
// Facts: data/ai-tested/tests/2026-11-29-groq.json; publish notes: if/43.publish.md.
import { helpers } from "./_h.mjs";
export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const R = "v7/44/raw/";
  const N = { sz: 46, wt: 500 }, BO = { sz: 64, wt: 700 }, XL = { sz: 92, wt: 800 };
  const b = (i, text, o = BO) => w(i, text, o);
  const scenes = [
    // 0.0–~3.6 s: the number and consequence are on frame one.
    { i: 0, grid: true, els: [
      { k: "accent", t: 0.05, x: 520, y: 115, r: 150 },
      { k: "mark", y: 880, t: 0.1 },
      { k: "lines", lines: [
        { y: 100, ...XL, words: run(0, ["Nine", "out", "of", "ten"], XL) },
        { y: 250, ...N, words: run(4, ["That", "is", "how", "often"]) },
        { y: 325, ...N, words: run(8, ["one", "AI", "model"]) },
      ] },
      { k: "count", y: 540, t: T[0], to: 9, dur: 0.7, sz: 240 },
      { k: "lines", lines: [
        { y: 760, ...BO, words: run(11, ["got", "a", "simple", "subtraction"], BO) },
        { y: 860, ...XL, words: [w(15, "wrong", { ...XL, pill: true })] },
      ] },
    ] },
    // 3.6–8 s: the exact prompt, large, with the question line highlighted.
    { i: 16, grid: true, els: [
      { k: "accent", t: T[16], x: 70, y: 900, r: 120 },
      { k: "lines", lines: [{ y: 70, ...N, words: run(16, ["The", "question", "was"]) }] },
      { k: "card", img: R + "q-sub.png", y: 320, w: 560, h: 190, t: T[18] },
      { k: "highlight", t: T[19], x: 18, y: 272, w: 566, h: 62, label: "PROMPT" },
      { k: "lines", lines: [
        { y: 620, ...XL, words: run(19, ["eight", "point", "eight"], XL) },
        { y: 720, ...BO, words: run(22, ["minus", "eight", "point", "eleven"], BO) },
      ] },
    ] },
    // 8–10.5 s: the correct answer, demonstrated with a real check mark.
    { i: 26, els: [
      { k: "cut", img: R + "check.svg", y: 700, w: 250, h: 250, t: T[27] },
      { k: "lines", lines: [
        { y: 70, ...N, words: run(26, ["The", "correct", "answer", "is"]) },
        { y: 300, sz: 180, wt: 800, words: run(30, ["zero", "point", "six", "nine"], { sz: 180, wt: 800 }) },
      ] },
    ] },
    // 10.5–14 s: method card.
    { i: 34, grid: true, els: [
      { k: "accent", t: T[34], x: 530, y: 860, r: 130 },
      { k: "card", img: R + "m-120b.png", y: 690, w: 560, h: 150, t: T[34] },
      { k: "lines", lines: [
        { y: 80, ...N, words: run(34, ["We", "sent", "the", "same", "prompt"]) },
        { y: 260, ...BO, words: run(39, ["ten", "times", "through", "the"], BO) },
        { y: 370, ...BO, words: [b(43, "Groq", XL), b(44, "API", XL)] },
      ] },
    ] },
    // 14–20 s: the raw ten answers, with the single correct one outlined.
    { i: 45, els: [
      { k: "lines", lines: [
        { y: 60, ...N, words: run(45, ["Nine", "answers", "were"]) },
        { y: 150, ...BO, words: run(48, ["minus", "zero", "point", "three", "one"], BO) },
        { y: 240, ...N, words: run(53, ["Only", "one", "was"]) },
        { y: 310, ...XL, words: [w(56, "right", { ...XL, pill: true })] },
      ] },
      { k: "card", img: R + "a-120b.png", y: 650, w: 560, h: 357, t: T[45] },
      { k: "highlight", t: T[53], x: 14, y: 555, w: 280, h: 54, label: "RIGHT" },
    ] },
    // 20–23.5 s: the smaller model — a new condition, not a repeated card.
    { i: 57, grid: true, els: [
      { k: "accent", t: T[57], x: 525, y: 180, r: 130 },
      { k: "card", img: R + "a-20b.png", y: 660, w: 560, h: 357, t: T[58] },
      { k: "lines", lines: [
        { y: 70, ...N, words: run(57, ["The", "smaller", "model"]) },
        { y: 180, ...BO, words: run(60, ["got", "it"], BO) },
        { y: 270, ...XL, words: [w(62, "wrong", { ...XL, pill: true })] },
        { y: 390, ...BO, words: run(63, ["five", "times", "out", "of", "ten"], BO) },
      ] },
    ] },
    // 23.5–28 s: change of task — the hard multiplication.
    { i: 68, grid: true, els: [
      { k: "card", img: R + "m-120b.png", y: 740, w: 560, h: 150, t: T[68] },
      { k: "lines", lines: [
        { y: 70, ...N, words: run(68, ["Then", "we", "asked", "the", "same", "big", "model"]) },
        { y: 300, ...XL, words: run(77, ["twelve", "thousand", "three", "hundred", "forty", "five"], XL) },
      ] },
    ] },
    { i: 83, els: [
      { k: "card", img: R + "q-mult.png", y: 660, w: 560, h: 208, t: T[83] },
      { k: "highlight", t: T[84], x: 18, y: 566, w: 566, h: 80, label: "HARD SUM" },
      { k: "lines", lines: [{ y: 180, ...BO, words: run(83, ["by", "six", "thousand", "seven", "hundred", "eighty", "nine"], BO) }] },
    ] },
    // 28–31 s: payoff — the actual ten correct outputs, highlighted.
    { i: 90, els: [
      { k: "accent", t: T[90], x: 80, y: 160, r: 140 },
      { k: "card", img: R + "a-mult.png", y: 690, w: 560, h: 357, t: T[90] },
      { k: "highlight", t: T[90], x: 14, y: 520, w: 566, h: 340, label: "10 / 10" },
      { k: "lines", lines: [{ y: 120, sz: 150, wt: 800, words: run(90, ["Ten", "tries", "ten", "correct"], { sz: 150, wt: 800 }) }] },
    ] },
    // 31–35 s: visual contrast — hard sum right, easy sum wrong.
    { i: 94, grid: true, els: [
      { k: "cut", img: R + "check.svg", x: 150, y: 230, w: 190, h: 190, t: T[96] },
      { k: "cut", img: R + "x.svg", x: 458, y: 230, w: 190, h: 190, t: T[101] },
      { k: "link", t: T[100], x: 252, y: 320, w: 104 },
      { k: "lines", lines: [
        { y: 460, ...BO, words: run(94, ["It", "can", "ace", "the", "hard", "sum"], BO) },
        { y: 570, ...BO, words: run(100, ["and", "fail", "the", "easy", "one"], BO) },
        { y: 690, ...N, words: [w(101, "fail", { ...N, pill: true })] },
      ] },
    ] },
    // 35–38 s: honest instruction.
    { i: 105, grid: true, els: [
      { k: "lines", lines: [
        { y: 90, ...N, words: run(105, ["So"]) },
        { y: 200, ...XL, words: [w(106, "check", { ...XL, pill: true }), b(107, "the", XL), b(108, "answer", XL)] },
        { y: 330, ...BO, words: run(109, ["before", "you", "trust", "it"], BO) },
      ] },
      { k: "bullets", y: 620, gap: 90, sz: 44, items: [
        { words: [b(106, "check", BO)] },
        { words: [b(108, "answer", BO)] },
        { words: [b(111, "trust", BO)] },
      ] },
    ] },
    // 38–41 s: our own question end card (no reference ebook/follow funnel).
    { i: 113, grid: true, els: [
      { k: "mark", y: 230, t: T[113] },
      { k: "comment", y: 470, w: 530, t: T[113], text: "What should we run ten times next?", sz: 42 },
      { k: "lines", lines: [{ y: 700, ...N, words: run(113, ["What", "should", "we", "run", "ten", "times", "next"], N) }] },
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
