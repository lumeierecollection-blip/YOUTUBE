#!/usr/bin/env node
// Script check for one request, using the Script Writer validator (src/skills/script-writer/validate.js, branch
// seven/script-writer-validation; the workflow puts a copy next to this file as validate.js when the repo has none).
// Usage: node check_script.mjs <request.json> <validate.js> <report.json>
// Accepts produce.yml beats[].sentences[], top-level sentences[] (route kits), and Script Writer sections[].voiceover.
// Pace: request.voice_wpm > channels.json voice_wpm > generic style WPM (flagged unmeasured, as the validator does).
// Fails (exit 1) on validator errors (Shorts estimated over 35.0 s), an empty script, or a channel/format mismatch.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const [reqPath, validatorPath, outPath] = process.argv.slice(2);
const HERE = dirname(fileURLToPath(import.meta.url));
const v = await import(pathToFileURL(resolve(validatorPath)).href);
const req = JSON.parse(readFileSync(reqPath, "utf8"));
const reg = JSON.parse(readFileSync(join(HERE, "channels.json"), "utf8"));
const script = JSON.parse(readFileSync(join(dirname(reqPath), req.files.script), "utf8"));
const errors = [], notes = [];

let sections;
if (Array.isArray(script.beats)) {
  sections = script.beats.map((b, i) => ({
    id: b.function === "hook" || (i === 0 && !script.beats.some((x) => x.function === "hook")) ? "hook" : b.id || `b${i + 1}`,
    voiceover: (b.sentences || []).join(" "),
  }));
  notes.push("script form: beats[].sentences[] (produce.yml)");
} else if (Array.isArray(script.sentences)) {
  sections = script.sentences.map((s, i) => ({ id: i === 0 ? "hook" : s.id || `s${i + 1}`, voiceover: typeof s === "string" ? s : s.text || "" }));
  notes.push("script form: sentences[] (one sentence per line; first is the hook)");
} else if (Array.isArray(script.sections)) {
  sections = script.sections.map((s) => ({ id: s.id, voiceover: s.voiceover || "" }));
  notes.push("script form: sections[].voiceover (Script Writer)");
} else {
  errors.push("script.json has neither beats[] nor sections[]");
  sections = [];
}
if (script.channel && script.channel !== req.channel) errors.push(`script.channel ${script.channel} is not request channel ${req.channel}`);
const sfmt = script.format === "shorts" || script.format === "short" ? "short" : script.format === "long" || script.format === "longform" ? "long" : null;
if (sfmt && sfmt !== req.format) errors.push(`script.format ${script.format} does not match request format ${req.format}`);

const format = req.format === "short" ? "shorts" : "longform";
const words = v.countSectionWords(sections);
if (!words) errors.push("script has no narration words");
const ch = reg.channels[req.channel] || {};
const wpmInfo = v.resolveWpm({ cliWpm: req.voice_wpm ?? null, research: null, channel: { voice_wpm: ch.voice_wpm }, style: null });
const seconds = words ? v.estimateSeconds(words, wpmInfo.wpm) : 0;
const q = v.qualityCheck({ sections, total_words: words, estimated_duration_seconds: seconds }, format, { seconds });
errors.push(...q.errors);
const rep = {
  stage: "script", pass: errors.length === 0, errors, warnings: [...(wpmInfo.warning ? [wpmInfo.warning] : []), ...q.warnings], notes,
  validator: "src/skills/script-writer/validate.js (seven/script-writer-validation)",
  format, words, estimated_seconds: seconds,
  wpm: wpmInfo.wpm, wpm_source: wpmInfo.source === "channel.voice_wpm" ? `channels.json: ${ch.voice_wpm_source || "voice_wpm"}` : wpmInfo.source,
  wpm_measured: wpmInfo.measured,
};
writeFileSync(outPath, JSON.stringify(rep, null, 1));
console.log(JSON.stringify(rep, null, 1));
process.exit(rep.pass ? 0 : 1);
