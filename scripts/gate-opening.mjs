#!/usr/bin/env node
/**
 * Opening integrity (CHECK-REGISTER.md DIR-04, DIR-05).
 *
 *   node scripts/gate-opening.mjs --episode <slug>                      DIR-05 on a long-form episode's script
 *   node scripts/gate-opening.mjs --episode <slug> --asr <words.json>   DIR-04 as well, against ASR of the finished mix
 *
 * ASR file: { segs: [{ w: [[word, startSeconds], ...] }] } (the shape of reports/youtube-director/evidence/asr/*.json), or { words: [[word, start], ...] }.
 *
 * DIR-04  The first 8 scripted words (a spoken number counts as one word, "percent" as one more) must be heard in the first 10 s of the finished
 *         audio, with at most 1 missing. Born from Rival Lines 2fpY-wOByro, whose script opens "Forty-five point six percent." and whose published
 *         audio opens "That is how often...". Nothing compared the two.
 * DIR-05  The first sentence must contain a content word of the video's own title, so it names the subject. A figure in that sentence is the
 *         same rule: a number with no subject beside it fails.
 *
 * Known limits: DIR-04 compares words, not timing of each word, and cannot tell a misheard word from a missing one (one miss is allowed for that).
 * DIR-05 uses the title as the definition of the subject; a title that does not name the subject cannot be checked by it.
 */
import { readFileSync } from "node:fs";

const UNITS = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const STOP = new Set("a an and are as at be but by did do does for from had has have how in into is it its of on or so that the their there this to was were what when where which who why will with much more most many than then them they you your up out about over after before".split(" "));

const words = (s) => String(s).toLowerCase().replace(/(\d),(\d)/g, "$1$2").replace(/%/g, " percent ").replace(/[^a-z0-9.'\s-]/g, " ").replace(/-/g, " ").replace(/\.(?!\d)/g, " ").split(/\s+/).filter(Boolean);

/** Folds runs of spoken number words ("forty five point six") and digit tokens into one numeric unit; everything else stays a word. */
export function toUnits(tokens) {
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^\d+(\.\d+)?$/.test(t)) { out.push(String(Number(t))); continue; }
    if (t in UNITS || t in TENS) {
      let total = 0, cur = 0, j = i;
      while (j < tokens.length && (tokens[j] in UNITS || tokens[j] in TENS || tokens[j] === "hundred" || tokens[j] === "thousand" || (tokens[j] === "and" && (tokens[j + 1] in UNITS || tokens[j + 1] in TENS)))) {
        const w = tokens[j];
        if (w === "hundred") cur = (cur || 1) * 100; else if (w === "thousand") { total += (cur || 1) * 1000; cur = 0; } else if (w !== "and") cur += w in TENS ? TENS[w] : UNITS[w];
        j++;
      }
      let str = String(total + cur);
      if (tokens[j] === "point") { let d = ""; j++; while (j < tokens.length && tokens[j] in UNITS && UNITS[tokens[j]] < 10) { d += UNITS[tokens[j]]; j++; } if (d) str += "." + d; }
      out.push(str); i = j - 1; continue;
    }
    out.push(t);
  }
  return out;
}

const norm = (w) => w.replace(/'s$/, "");

export function checkSpokenOpening(scriptVo, asrWords, { firstN = 8, windowS = 10, maxMissing = 1 } = {}) {
  const scripted = toUnits(words(scriptVo)).slice(0, firstN);
  const heard = new Set(toUnits(words(asrWords.filter(([, t]) => t < windowS).map(([w]) => w).join(" "))).map(norm));
  const missing = scripted.filter((u) => !heard.has(norm(u)));
  return { ok: missing.length <= maxMissing, scripted, missing, heard_first_words: [...toUnits(words(asrWords.slice(0, 12).map(([w]) => w).join(" ")))] };
}

export function firstSentence(vo) { return String(vo).trim().split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/)[0]; }

const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");
export function checkOpeningNamesSubject(title, vo) {
  const subject = toUnits(words(title)).filter((w) => !STOP.has(w) && w.length > 2 && !/^\d+$/.test(w)).map(stem);
  const sentence = firstSentence(vo);
  const heard = toUnits(words(sentence)).map(stem);
  const hit = subject.filter((s) => heard.includes(s));
  const hasFigure = /\d|percent|%/i.test(sentence) || toUnits(words(sentence)).some((u) => /^\d+(\.\d+)?$/.test(u) && (Number(u) >= 10 || u.includes(".")));
  return { ok: hit.length > 0, sentence, subject_words: subject, found: hit, figure_without_subject: hit.length === 0 && hasFigure };
}

export function asrWordsFrom(json) {
  if (Array.isArray(json.words)) return json.words;
  return (json.segs || []).flatMap((s) => s.w || []);
}

if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("scripts/gate-opening.mjs")) {
  const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
  const slug = arg("episode");
  if (!slug) { console.error("usage: gate-opening.mjs --episode <slug> [--asr words.json]"); process.exit(2); }
  const { EPISODE } = await import(new URL(`../platform/longform/v2/episodes/${slug}.mjs`, import.meta.url));
  const vo = EPISODE.beats[0].vo;
  let failed = 0;
  const s = checkOpeningNamesSubject(EPISODE.title, vo);
  console.log(`DIR-05 ${s.ok ? "pass" : "FAIL"}: first sentence "${s.sentence}"; title words ${s.subject_words.join(", ")}; found ${s.found.join(", ") || "none"}${s.figure_without_subject ? "; a figure with no subject beside it" : ""}`);
  if (!s.ok) failed++;
  if (arg("asr")) {
    const r = checkSpokenOpening(vo, asrWordsFrom(JSON.parse(readFileSync(arg("asr"), "utf8"))));
    console.log(`DIR-04 ${r.ok ? "pass" : "FAIL"}: scripted ${r.scripted.join(" ")}; missing from the first 10 s: ${r.missing.join(" ") || "none"}; heard first: ${r.heard_first_words.join(" ")}`);
    if (!r.ok) failed++;
  }
  process.exit(failed ? 1 : 0);
}
