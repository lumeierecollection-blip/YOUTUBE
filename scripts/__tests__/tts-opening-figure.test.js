// tts-opening-figure: a figure spoken as the first words ("Forty-five point six percent.") must survive alignment and the lead guard.
// Baseline: GitHub run 46961949393 (opening-trace artifact) - the recogniser heard "45", ".6", "%", "That" at 0.00 / 0.58 / 1.74 / 2.34 s, the script spelled the
// figure out, so the old align() matched nothing before "That" (2.34 s > 2.0 s) and lead_cut() removed the first 2.09 s: the figure. These tests feed align_words()
// recogniser output directly (no audio), so they run anywhere; the audio-level check (raw -> final mp3) is scripts/diag_opening_trace.py on GitHub.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const py = (code, input) => {
  const r = spawnSync("python", ["-c", `import sys, json; sys.path.insert(0, "src/utils"); import tts_gemini as t\n${code}`], { encoding: "utf8", input: JSON.stringify(input ?? null) });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout.trim());
};
const align = (raw, text) => py(`d = json.load(sys.stdin); w, m, n, lead = t.align_words(d["raw"], d["text"]); print(json.dumps({"words": w, "matched": m, "total": n, "lead": lead, "cut": t.lead_cut(w[0]["start"]), "script": t.lead_is_script(lead["script_unmatched"], lead["heard_before"])}))`, { raw, text });

const SCRIPT = "Forty-five point six percent. That is how often the home team won, across all twelve thousand seven hundred and four Premier League matches.";
const REST = [["That", 2.34, 2.5], ["is", 2.5, 2.6], ["how", 2.6, 2.75], ["often", 2.75, 3.0], ["the", 3.0, 3.1], ["home", 3.1, 3.4], ["team", 3.4, 3.7], ["won,", 3.7, 4.0],
  ["across", 4.2, 4.5], ["all", 4.5, 4.7], ["12", 4.7, 5.6], [",704", 5.6, 6.2], ["Premier", 6.3, 6.7], ["League", 6.7, 7.0], ["matches.", 7.0, 7.6]];

test("number words: decimals, thousands, years, percent", () => {
  const f = (s) => py(`print(json.dumps(t.number_words(sys.stdin.read().strip('"'))))`, s);
  assert.deepEqual(f("45.6"), ["forty", "five", "point", "six"]);
  assert.deepEqual(f("12,704"), ["twelve", "thousand", "seven", "hundred", "four"]);
  assert.deepEqual(f("1993"), ["nineteen", "ninety", "three"]);
  assert.deepEqual(f("2021"), ["twenty", "twenty", "one"]);
  assert.deepEqual(f("2005"), ["two", "thousand", "five"]);
  assert.deepEqual(f("0.5"), ["zero", "point", "five"]);
  assert.deepEqual(py(`print(json.dumps(t.spoken_parts("Forty-five")))`), ["forty", "five"]);
  assert.deepEqual(py(`print(json.dumps(t.spoken_parts("45.6%")))`), ["forty", "five", "point", "six", "percent"]);
});

test("numeric + percentage opening: '45 .6 %' aligns to 'Forty-five point six percent' and the first word starts at 0 s", () => {
  const r = align([["45", 0.0, 0.5], [".6", 0.58, 1.7], ["%", 1.74, 2.3], ...REST], SCRIPT);
  assert.equal(r.words[0].text, "Forty-five");
  assert.equal(r.words[0].start, 0);
  assert.equal(r.words[1].text, "point");
  assert.ok(r.words[3].start >= 1.7 && r.words[3].start < 2.34, `"percent" starts at ${r.words[3].start}`);
  assert.equal(r.words[4].text, "That");
  assert.equal(r.words[4].start, 2.34);
  assert.equal(r.lead.script_unmatched, 0);
  assert.equal(r.cut, null, "the figure must not trigger the lead cut");
  assert.equal(r.matched, r.total - 1, "only the script's 'and' (not spoken as a digit) is left to interpolate");
});

test("the old behaviour was the bug: the same input without number handling would put 'That' first at 2.34 s", () => {
  // what the baseline did: words that differ from the recogniser's digits never match, so the first match is 'That'
  const r = py(`import re, difflib\nd = json.load(sys.stdin)\nnorm = lambda w: re.sub(r"[^\\w']", "", w.lower()).strip("'")\nscript = [norm(x) for x in d["text"].split() if norm(x)]\nraw = [w for w in d["raw"] if norm(w[0])]\nheard = [norm(w[0]) for w in raw]\nsm = difflib.SequenceMatcher(a=script, b=heard, autojunk=False)\nfirst = next(b for a_, b, n in sm.get_matching_blocks() if n)\nprint(json.dumps({"first_script": script[:4], "first_heard_matched": raw[first][0], "start": raw[first][1]}))`,
    { raw: [["45", 0.0, 0.5], [".6", 0.58, 1.7], ["%", 1.74, 2.3], ...REST], text: SCRIPT });
  assert.equal(r.first_heard_matched, "That");
  assert.ok(r.start > 2.0);
});

test("ASR variants of the same figure: '45.6%' as one token, or '45.6' + 'percent'", () => {
  for (const head of [[["45.6%", 0.0, 2.3]], [["45.6", 0.0, 1.7], ["percent.", 1.74, 2.3]], [["forty-five", 0.0, 0.6], ["point", 0.6, 0.9], ["six", 0.9, 1.5], ["percent", 1.74, 2.3]]]) {
    const r = align([...head, ...REST], SCRIPT);
    assert.equal(r.words[0].start, 0);
    assert.equal(r.lead.script_unmatched, 0);
    assert.equal(r.cut, null);
  }
});

test("ordinary spoken opening: alignment is unchanged and nothing is cut", () => {
  const raw = [["Same", 0.1, 0.4], ["league.", 0.4, 0.9], ["Same", 1.1, 1.4], ["rules.", 1.4, 1.9], ["And", 2.0, 2.2], ["still", 2.2, 2.6]];
  const r = align(raw, "Same league. Same rules. And still");
  assert.deepEqual(r.words.map((w) => w.start), [0.1, 0.4, 1.1, 1.4, 2.0, 2.2]);
  assert.equal(r.matched, 6);
  assert.equal(r.cut, null);
});

test("genuine unwanted lead-in (delivery note read aloud, ~55 words, 20 s) is still cut", () => {
  const note = Array.from({ length: 55 }, (_, i) => [`note${i}`, i * 0.36, i * 0.36 + 0.3]);
  const raw = [...note, ["Same", 20.07, 20.4], ["league.", 20.4, 20.9], ["Same", 21.1, 21.4], ["rules.", 21.4, 21.9]];
  const r = align(raw, "Same league. Same rules.");
  assert.equal(r.words[0].start, 20.07);
  assert.equal(r.lead.heard_before, 55);
  assert.equal(r.lead.script_unmatched, 0);
  assert.equal(Math.round(r.cut * 100) / 100, 19.82);
  assert.equal(r.script, false);
});

test("genuine lead-in is still cut even when the script's first word is also misheard", () => {
  const note = Array.from({ length: 55 }, (_, i) => [`note${i}`, i * 0.36, i * 0.36 + 0.3]);
  const raw = [...note, ["Same", 20.07, 20.4], ["league.", 20.4, 20.9], ["Same", 21.1, 21.4], ["rules.", 21.4, 21.9]];
  const r = align(raw, "Zorblax Same league. Same rules.");
  assert.equal(r.lead.script_unmatched, 1);
  assert.equal(r.script, false, "55 recognised words cannot be one unmatched script word");
  assert.ok(r.cut > 19);
});

test("residual mismatch safety net: a short unmatched opening is the script's own, not foreign speech", () => {
  const raw = [["wun", 0.0, 0.5], ["too", 0.5, 1.0], ["three", 1.0, 1.6], ["That", 2.4, 2.6], ["is", 2.6, 2.7], ["it", 2.7, 2.9], ["now", 2.9, 3.1], ["and", 3.1, 3.2], ["then", 3.2, 3.4], ["we", 3.4, 3.5], ["go", 3.5, 3.8]];
  const r = align(raw, "Zorblax Quuxon Frabjous. That is it now and then we go");
  assert.equal(r.lead.script_unmatched, 3);
  assert.equal(r.lead.heard_before, 3);
  assert.ok(r.cut > 2, "lead_cut alone would cut");
  assert.equal(r.script, true, "but the recognised words before the first match are the opening script words");
});

test("lead_cut itself is unchanged (see tts-lead-guard.test.js) and main() consults lead_is_script before cutting", () => {
  const src = readFileSync("src/utils/tts_gemini.py", "utf8").replace(/\r\n/g, "\n");
  const at = src.indexOf("words, matched, total, lead = align_full(a.mp3, text)");
  assert.ok(at > 0);
  const near = src.slice(at, at + 700);
  assert.ok(near.includes("cut = lead_cut("));
  assert.ok(near.includes("lead_is_script(lead["));
  assert.ok(near.indexOf("cut = lead_cut(") < near.indexOf("lead_is_script("));
});
