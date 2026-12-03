#!/usr/bin/env node
// Weighted similarity of an episode script to a reference formula (config/reference-formulas.json).
// Usage: node scripts/formula-score.mjs <episode.mjs> <formula id> [--min 85]
// Every dimension is computed in code from the episode's own beats; nothing is judged by a model. Dimensions whose targets are our own choice, not a reference measurement,
// are listed as ESTIMATED in the output. It scores structure, not quality: a 90 means "same formula as the reference", not "good video".
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [, , file, fid, , minArg] = process.argv, MIN = Number(minArg || 85);
const cfg = JSON.parse(readFileSync(new URL("../config/reference-formulas.json", import.meta.url), "utf8")), F = cfg.formulas[fid], W = cfg.weights;
if (!F) { console.error(`no formula ${fid}`); process.exit(2); }
const { EPISODE: E } = await import(pathToFileURL(resolve(file)).href);
const NUMW = /\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|point)\b|\d+/gi;
const band = (v, [lo, hi]) => v >= lo && v <= hi ? 1 : Math.max(0, 1 - (v < lo ? (lo - v) / lo : (v - hi) / hi) * 2);
const words = (s) => s.split(/\s+/).filter(Boolean), beats = E.beats, why = {};
const numPhrases = (s) => (s.match(NUMW) || []).length ? s.replace(/(?:\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|point)\b[\s-]*)+|\d+/gi, "\u0001").split("\u0001").length - 1 : 0;
const sc = {};

// topic: one match, one tactical question, data source named
const tacticalHit = new RegExp(F.topicRegex || "(offside|line|press|pass|shot|xg|expected goals|shape|formation|back)", "i").test(beats.map((b) => b.vo).join(" "));
const dataSrc = F.dataSrc === undefined ? "SB" : F.dataSrc;
sc.topic = (E.channel === (F.channel || "rival-lines") ? 0.5 : 0) + (tacticalHit ? 0.25 : 0) + ((dataSrc ? beats.some((b) => b.src?.includes(dataSrc)) : beats.every((b) => b.src?.length)) ? 0.25 : 0);
// packaging
sc.packaging = (E.title.length <= F.titleMaxChars ? 0.5 : 0) + (!F.titleNeedsNumber || /\d/.test(E.title) ? 0.5 : 0);
// hook
const b1 = beats[0], hookWords = words(b1.vo), firstNum = hookWords.findIndex((w) => NUMW.test(w) && (NUMW.lastIndex = 0, true));
NUMW.lastIndex = 0;
sc.hook = (hookWords.length <= F.hookMaxWords ? 0.4 : 0) + ((F.hookNumberWithinWords == null ? b1.src?.length > 0 : firstNum >= 0 && firstNum < F.hookNumberWithinWords) ? 0.4 : 0) + (F.hookSceneTypes.includes(b1.scene.type) ? 0.2 : 0);
// beat order
const parts = beats.map((b) => b.part), idx = (p) => parts.indexOf(p), last = (p) => parts.lastIndexOf(p);
const order = F.partOrder.filter((p) => p !== "*"); let ok = 0;
for (let i = 0; i < order.length; i++) if (idx(order[i]) >= 0 && (i === 0 || idx(order[i]) >= last(order[i - 1]))) ok++;
sc.beats = ok / order.length;
// pacing
const sents = beats.flatMap((b) => b.vo.split(/(?<=[.!?])\s+/)).map((s) => words(s).length).sort((a, b) => a - b), med = sents[sents.length >> 1];
let acc = 0, nFirst = 0; const wps = 2.45;
for (const b of beats) { const w = words(b.vo).length; if (acc / wps < 120) nFirst += numPhrases(b.vo); acc += w; }
sc.pacing = (band(med, F.sentenceMedianWords) + band(nFirst, F.numbersInFirst120s) + band(wps, F.wordsPerSecond)) / 3;
// visuals
const types = beats.map((b) => b.scene.type), cnt = {}; for (const t of types) cnt[t] = (cnt[t] || 0) + 1;
const adj = types.some((t, i) => i && t === types[i - 1]);
sc.visuals = (Math.min(1, Object.keys(cnt).length / F.minDistinctSceneTypes) + (Math.max(...Object.values(cnt)) / types.length <= F.maxSharePerSceneType ? 1 : 0.4) + (F.noAdjacentRepeat && adj ? 0 : 1)) / 3;
// evidence
const digitBeats = beats.filter((b) => numPhrases(b.vo) > 0);
sc.evidence = (beats.every((b) => b.src?.length) ? 0.5 : 0) + (digitBeats.every((b) => dataSrc ? (b.src?.includes(dataSrc) || b.src?.includes("SB") || b.src?.includes("SBM")) : b.src?.length > 0) ? 0.5 : 0);
// mograph
const mk = F.mographKeys || ["callout", "kicker", "unit"];
sc.mograph = (F.minTransitions ? Math.min(1, (E.transitions?.length || 0) / F.minTransitions) : 1) * 0.5 + (beats.filter((b) => mk.some((k) => b.scene[k]?.length || (b.scene[k] && typeof b.scene[k] !== "object"))).length / beats.length >= 0.7 ? 0.5 : 0);
// audio: only the plan can be checked here; the mix is measured later in QA
sc.audio = E.sound?.bed ? 1 : 0;
// payoff
const end = beats[beats.length - 1].vo;
sc.payoff = (F.mustSayLimits ? (/limit/i.test(end) ? 0.5 : 0) : F.endsWithQuestion ? (/\?/.test(end) ? 0.5 : 0) : 0.5) + (NUMW.test(end) ? 0.5 : 0);
NUMW.lastIndex = 0;

let total = 0; const rows = [];
for (const k of Object.keys(W)) { const s = Math.round(sc[k] * W[k] * 10) / 10; total += s; rows.push(`${k.padEnd(10)} ${String(s).padStart(5)} / ${W[k]}${F.estimated.includes(k) ? "  ESTIMATED" : ""}`); }
console.log(`${E.slug} vs ${fid} (${F.reference})\n${rows.join("\n")}\nTOTAL ${total.toFixed(1)} / 100 (min ${MIN}) ${total >= MIN ? "PASS" : "FAIL"}`);
console.log(`facts: title ${E.title.length} chars; hook ${hookWords.length} words, first number at word ${firstNum}; ${beats.length} beats; sentence median ${med} words; numbers in first 120 s ${nFirst}; scene types ${JSON.stringify(cnt)}; adjacent repeat ${adj}`);
console.log(`not measured here: narration speed (assumed ${wps} words/s until the voice exists), mix loudness, visual similarity (scored on rendered stills)`);
process.exit(total >= MIN ? 0 : 1);
