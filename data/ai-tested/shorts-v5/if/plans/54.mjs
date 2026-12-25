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

const CLIP = { qwen: { src: "v7/54/qwen.mp4", dur: 8.93 }, gpt: { src: "v7/54/gpt-oss.mp4", dur: 6.97 } };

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
  const iAn = find("an", iTenOut), iSplit = find("split", iAn), iSame = find("question", iSplit) - 1, iOneM = find("one", iSame), iNever1 = find("never", iOneM), iOther = find("other", iNever1), iNever2 = find("never", iOther), iOnce = find("once", iNever2);
  const iEnd = words.length - 1;
  const t = (i) => T[i];
  const rateFor = (clip, i0, i1, from = 0) => Math.max(1, (clip.dur - from) / Math.max(1, t(i1) - t(i0) - 0.6));

  const scenes = [
    // 1. the evidence first: the ten answers the on-camera run got, and the right one
    { i: 0, grid: true, els: [
      { k: "lines", lines: [
        { y: 78, ...XL, words: [w(0, "Mountain", XL)] },
        { y: 168, ...N, words: span(1, ["has", "eight", "letters."]) },
      ] },
      { k: "card", img: R + "answers.png", y: 572, w: 500, h: 564, t: T[0] + 0.15 },
    ] },
    // 2. the claim, in numbers
    { i: iOne, els: [
      { k: "lines", lines: [
        { y: 150, ...BO, words: span(iOne, ["One", "AI", "model"]) },
        { y: 232, ...N, words: span(iOne + 3, ["tried", "to", "spell", "it", "backwards"]) },
      ] },
      { k: "count", y: 470, t: T[iOne + 8], to: 10, dur: 0.5, sz: 190, suffix: "" },
      { k: "lines", lines: [{ y: 610, ...BO, words: span(iOne + 9, ["times,"]) }] },
    ] },
    { i: iGave, grid: true, els: [
      { k: "lines", lines: [
        { y: 170, ...BO, words: span(iGave, ["gave", "ten", "different"]) },
        { y: 250, ...BO, words: span(iGave + 3, ["answers,"]) },
        { y: 470, ...N, words: span(iBut, ["but"]) },
        { y: 570, ...XL, words: span(iBut + 1, ["never", "got", "it", "right."], { sz: 62, wt: 800, pill: true }) },
      ] },
    ] },
    // 3. input: the prompt exactly as sent, and where it went
    { i: iWe, els: [
      { k: "lines", lines: [{ y: 150, ...N, words: span(iWe, ["We", "sent", "this", "exact", "prompt"]) }] },
      { k: "card", img: R + "prompt.png", y: 400, w: 540, h: 216, t: T[iWe + 3] },
      { k: "lines", lines: [
        { y: 640, ...BO, words: span(iThrough, ["through", "Groq's", "API,"]) },
        { y: 720, ...N, words: span(iTen2, ["ten", "times", "per", "model."]) },
      ] },
    ] },
    // 4. process and output: the real recording of qwen's ten answers
    { i: iQwen, els: [
      { k: "lines", lines: [
        { y: 70, ...BO, words: [w(iQwen, "qwen3.8-27b", { sz: 52, wt: 700 })] },
        { y: 140, ...N, words: [w(iZero, "zero", { ink: ORANGE, wt: 700 }), w(iZero + 1, "right", { ink: ORANGE, wt: 700 })] },
      ] },
      { k: "clip", src: CLIP.qwen.src, y: 548, w: 480, h: 650, t: T[iQwen], rate: rateFor(CLIP.qwen, iQwen, iG), fit: "cover", pos: "50% 0%" },
    ] },
    // 5. the same prompt, the bigger model, the same recording tool
    { i: iG, els: [
      { k: "lines", lines: [
        { y: 70, ...BO, words: [w(iG, "gpt-oss-120b", { sz: 52, wt: 700 })] },
        { y: 140, ...N, words: [w(iRight, "right,", { ink: BLUE, wt: 700 }), ...span(iTenOut, ["ten", "out", "of", "ten."], { ink: BLUE, wt: 700 })] },
      ] },
      { k: "clip", src: CLIP.gpt.src, y: 548, w: 480, h: 650, t: T[iG], rate: rateFor(CLIP.gpt, iG, iAn), fit: "cover", pos: "50% 0%" },
    ] },
    // 6. not a one-off: the earlier full run, every Groq chat model
    { i: iAn, grid: true, els: [
      { k: "lines", lines: [
        { y: 150, ...N, words: span(iAn, ["An", "earlier", "run", "today"]) },
        { y: 230, ...BO, words: span(iSplit, ["split", "the", "same", "way."]) },
      ] },
      { k: "card", img: R + "scoreboard.png", y: 520, w: 540, h: 383, t: T[iAn + 1] },
    ] },
    // 7. verdict
    { i: iSame, grid: true, els: [
      { k: "lines", lines: [
        { y: 160, ...N, words: span(iSame, ["Same", "question,", "same", "settings."]) },
        { y: 370, ...BO, words: span(iOneM, ["One", "model"]) },
        { y: 450, ...XL, words: span(iNever1, ["never", "missed."], { sz: 80, wt: 800, ink: BLUE }) },
        { y: 610, ...BO, words: span(iOther - 1, ["The", "other"]) },
        { y: 690, ...XL, words: span(iNever2, ["never", "got", "it", "once."], { sz: 72, wt: 800, ink: ORANGE }) },
      ] },
    ] },
  ];
  const sfx = [
    sfxAt(0.06, "sfx2/boom_hit.mp3", 0.28, 1.2),
    ...[iOne, iGave, iWe, iQwen, iG, iAn, iSame].map((i) => whoosh(i)),
    click(iWe + 3), click(iQwen), click(iG), click(iAn + 1),
    sfxAt(T[iBut + 1] - 0.05, "sfx2/error_beep.mp3", 0.08, 0.5),
  ];
  if (iOnce !== iEnd) console.warn(`54: last spoken word is "${words[iEnd]}", expected "once"`);
  return { ...finish(scenes, sfx), loop: false };
}
