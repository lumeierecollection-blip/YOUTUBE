// Short 54: AI Tested first Short of the upgraded script workflow (owner's brief, 25 Dec 2026). Our own test, not news:
// the prompt "Spell the word mountain backwards. Answer with only the reversed word." sent 10 times per model through the Groq API.
// Script, hooks, sources: platform/ai-tested/first-short/ (SCRIPT.md, hook scores, SOURCES.md).
// Every number on screen comes from a committed result file: data/ai-tested/tests/2026-12-25-groq.json (full run, every Groq chat
// model) and data/ai-tested/tests/raw/ask-*-2026-12-25.json (the on-camera run). The two terminal clips are the asciinema recordings
// of that on-camera run, rendered with agg; nothing in them is retyped or mocked up.
// Words are found by their text in the word-timed VTT (not by hand-counted index), so a TTS change cannot shift a reveal onto the wrong word.
import fs from "node:fs";
import path from "node:path";
import { parseVtt } from "../../plan-lib.mjs";
import { helpers } from "./_h.mjs";

// result = second of the recording where its "right n/10" line is printed (from the .cast files); the clip is timed so that line lands on the spoken result
const CLIP = { qwen: { src: "v7/54/qwen.mp4", dur: 8.93, result: 4.97 }, gpt: { src: "v7/54/gpt-oss.mp4", dur: 6.97, result: 6.92 } };

export default function build(T) {
  const { w, sfxAt, whoosh, click, finish } = helpers(T);
  const cues = parseVtt(fs.readFileSync(path.join(import.meta.dirname, "..", "audio", "54.vtt"), "utf8"));
  const key = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const words = cues.map((c) => key(c.text));
  // find(word, after): index of the first spoken word equal to `word` at or after index `after`; throws if missing, so a plan never
  // silently points at the wrong word
  const find = (word, after = 0) => { let i = words.findIndex((x, k) => k >= after && x === key(word)); if (i < 0) i = words.findIndex((x, k) => k >= after && x.startsWith(key(word))); if (i < 0) throw new Error(`word "${word}" not found after ${after} in 54.vtt: ${words.join(" ")}`); return i; };
  const BLUE = "#2563c9", ORANGE = "#d9692b";
  const N = { sz: 42, wt: 500 }, BO = { sz: 60, wt: 700 }, XL = { sz: 86, wt: 800 };
  const span = (i0, texts, o = {}) => texts.map((tx, k) => w(i0 + k, tx, o));
  const R = "v7/54/";

  const iOne = find("one"), iGave = find("gave", iOne), iBut = find("but", iGave), iWe = find("we", iBut), iThrough = find("through", iWe), iTen2 = find("ten", iThrough);
  const iQwen = find("qwen", iTen2), iZero = find("zero", iQwen), iG = find("g", iZero), iRight = find("right", iG), iTenOut = find("ten", iRight);
  const iAn = find("a", iTenOut), iSplit = find("split", iAn), iSame = find("question", iSplit) - 1, iOneM = find("one", iSame), iNever1 = find("never", iOneM), iOther = find("other", iNever1), iNever2 = find("never", iOther), iOnce = find("once", iNever2);
  const iEnd = words.length - 1;
  const t = (i) => T[i];
  const rateFor = (clip, i0, i1, from = 0) => Math.max(1, (clip.dur - from) / Math.max(1, t(i1) - t(i0) - 0.6));

  const GREY = "#8d8d8d";
  const at = (i, d = 0) => T[i] + d;
  const sc = (i) => Math.max(0, T[i] - 0.15); // a scene's first frame (see _h.mjs finish): objects that open a scene enter here, so no scene opens on an empty frame
  // the two recordings end on the word that states their result, not before (review: qwen's finished 1.1 s early)
  const rateTo = (clip, i0, tEnd) => Math.max(1, clip.result / Math.max(1, tEnd - sc(i0)));
  // Layout keeps clear of the Shorts overlays: nothing above y 60 (top bar), nothing important below y 900, and in the lower half
  // nothing right of x 535 (like and comment rail). Canvas is 608x1080.
  const scenes = [
    // 1. the subject: the eight letters, and what they are backwards
    { i: 0, grid: true, els: [
      { k: "lines", lines: [
        { y: 125, ...XL, words: [w(0, "Mountain", XL)] },
        { y: 210, ...N, words: span(1, ["has", "eight", "letters."]) },
        { y: 420, sz: 70, wt: 800, words: "MOUNTAIN".split("").map((c, k) => ({ w: c, t: 0.04 + 0.03 * k })) },
        { y: 540, sz: 26, wt: 500, words: [{ w: "backwards", t: at(2, -0.05), ink: GREY }] },
        { y: 610, sz: 70, wt: 800, words: "NIATNUOM".split("").map((c, k) => ({ w: c, t: at(2, 0.04 * k), ink: BLUE })) },
      ] },
    ] },
    // 2-3. the claim, over the evidence: the ten answers qwen gave on camera (the card stays put across both scenes)
    { i: iOne, grid: true, els: [
      { k: "lines", lines: [
        { y: 110, ...BO, words: span(iOne, ["One", "AI", "model"]) },
        { y: 178, sz: 38, wt: 500, words: span(iOne + 3, ["tried", "to", "spell", "it", "backwards"]) },
        { y: 232, sz: 38, wt: 500, words: span(iOne + 8, ["ten", "times,"]) },
      ] },
      { k: "card", img: R + "answers.png", y: 590, w: 450, h: 508, t: sc(iOne) - 0.15 },
    ] },
    { i: iGave, grid: true, els: [
      { k: "lines", lines: [
        { y: 110, sz: 44, wt: 600, words: span(iGave, ["gave", "ten", "different", "answers,"]) },
        { y: 196, words: span(iBut + 1, ["never", "got", "it", "right."], { sz: 54, wt: 800, pill: true }) },
      ] },
      { k: "card", img: R + "answers.png", y: 590, w: 450, h: 508, t: sc(iOne) - 0.15 },
    ] },
    // 4. input: the prompt exactly as sent, where, and how many times
    { i: iWe, grid: true, els: [
      { k: "lines", lines: [{ y: 120, ...N, words: span(iWe, ["We", "sent", "this", "exact", "prompt"]) }] },
      { k: "card", img: R + "prompt.png", y: 330, w: 540, h: 216, t: sc(iWe) - 0.15 },
      { k: "lines", lines: [{ y: 555, ...BO, words: span(iThrough, ["through", "Groq's", "API,"]) }] },
      { k: "count", y: 690, t: at(iTen2), to: 10, dur: 0.6, sz: 128, suffix: "×" },
      { k: "lines", lines: [{ y: 805, ...N, words: span(iTen2 + 1, ["times", "per", "model."]) }] },
    ] },
    // 5. process and output: the real recording of qwen's ten answers, finishing on "zero right"
    { i: iQwen, grid: true, els: [
      { k: "lines", lines: [
        { y: 105, ...BO, words: [w(iQwen, "qwen3.8-27b", { sz: 52, wt: 700 })] },
        { y: 168, ...N, words: [w(iZero, "zero", { ink: ORANGE, wt: 700 }), w(iZero + 1, "right", { ink: ORANGE, wt: 700 })] },
        { y: 220, sz: 22, wt: 500, words: [{ w: "recorded run, sped up", t: sc(iQwen), ink: GREY }] },
      ] },
      { k: "clip", src: CLIP.qwen.src, y: 580, w: 440, h: 626, t: sc(iQwen), rate: rateTo(CLIP.qwen, iQwen, at(iZero, 0.15)), fit: "cover", pos: "50% 0%" },
    ] },
    // 6. the same prompt, the bigger model; same window position, so dark cuts to dark
    { i: iG, grid: true, els: [
      { k: "lines", lines: [
        { y: 105, ...BO, words: [w(iG, "gpt-oss-120b", { sz: 52, wt: 700 })] },
        { y: 168, ...N, words: [w(iRight, "right,", { ink: BLUE, wt: 700 }), ...span(iTenOut, ["ten", "out", "of", "ten."], { ink: BLUE, wt: 700 })] },
        { y: 220, sz: 22, wt: 500, words: [{ w: "recorded run, sped up", t: sc(iG), ink: GREY }] },
      ] },
      { k: "clip", src: CLIP.gpt.src, y: 580, w: 440, h: 626, t: sc(iG), rate: rateTo(CLIP.gpt, iG, at(iTenOut + 3, 0.1)), fit: "cover", pos: "50% 0%" },
    ] },
    // 7. not a one-off: the earlier full run, every Groq chat model
    { i: iAn, grid: true, els: [
      { k: "lines", lines: [
        { y: 120, ...N, words: span(iAn, ["A", "separate", "full", "run"]) },
        { y: 192, ...BO, words: span(iSplit, ["split", "the", "same", "way."]) },
      ] },
      { k: "card", img: R + "scoreboard.png", y: 500, w: 470, h: 333, t: sc(iAn) - 0.15 },
    ] },
    // 8. verdict, with both models' results on screen together
    { i: iSame, grid: true, els: [
      { k: "lines", lines: [
        { y: 100, sz: 36, wt: 500, words: span(iSame, ["Same", "question,", "same", "settings,"]) },
        { y: 150, sz: 36, wt: 500, words: span(iSame + 4, ["two", "runs."]) },
        { y: 228, sz: 40, wt: 700, words: [...span(iOneM, ["One", "model"]), ...span(iNever1, ["never", "missed."], { ink: BLUE, wt: 800 })] },
        { y: 288, sz: 40, wt: 700, words: [...span(iOther - 1, ["The", "other"]), ...span(iNever2, ["never", "got", "it", "once."], { ink: ORANGE, wt: 800 })] },
        { y: 800, sz: 26, wt: 700, align: "left", x: 40, words: [{ w: "gpt-oss-120b", t: sc(iSame), ink: BLUE }] },
        { y: 800, sz: 26, wt: 700, align: "left", x: 300, words: [{ w: "qwen3.8-27b", t: sc(iSame), ink: ORANGE }] },
      ] },
      { k: "clip", src: R + "gpt-oss-last.png", x: 30, y: 572, w: 250, h: 362, t: sc(iSame) },
      { k: "clip", src: R + "qwen-last.png", x: 290, y: 572, w: 250, h: 362, t: sc(iSame) + 0.12 },
    ] },
  ];
  const sfx = [
    sfxAt(0.06, "sfx2/boom_hit.mp3", 0.28, 1.2),
    ...[iOne, iGave, iWe, iQwen, iG, iAn, iSame].map((i) => whoosh(i)),
    click(iWe), click(iQwen), click(iG), click(iAn), click(iSame),
    sfxAt(T[iBut + 1] - 0.05, "sfx2/error_beep.mp3", 0.08, 0.5),
  ];
  if (iOnce !== iEnd) console.warn(`54: last spoken word is "${words[iEnd]}", expected "once"`);
  return { ...finish(scenes, sfx), loop: false };
}
