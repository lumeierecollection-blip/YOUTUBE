#!/usr/bin/env node
/**
 * Voice-stage trace of an episode's opening (see scripts/diag_opening_trace.py). Builds section 0 exactly as platform/longform/v2/make-voice.mjs does
 * (same grouping, same voice, same style string read from that file's source) and hands it to the Python trace. No video, nothing published.
 *
 *   node scripts/diag-opening-trace.mjs <episode-slug> [takes=3]
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const slug = process.argv[2];
const takes = process.argv[3] || "3";
const ch = ["hidden-past", "ai-tested", "rival-lines"].find((c) => slug.startsWith(c));
const src = readFileSync("platform/longform/v2/make-voice.mjs", "utf8");
const edgeVoice = JSON.parse(src.match(/const VOICE = (\{[^}]*\})/)[1])[ch];
const style = JSON.parse(`"${src.match(new RegExp(`"${ch}": "((?:[^"\\\\]|\\\\.)*)"`))[1]}"`);
const MAX_WORDS = Number(process.env.VOICE_SECTION_WORDS || 170);
const tok = (t) => (t.match(/\S+/g) || []).filter((x) => /[\w']/.test(x));
const { EPISODE: ep } = await import(pathToFileURL(join("platform/longform/v2/episodes", `${slug}.mjs`)).href);
const group = []; let w = 0;
for (const b of ep.beats) { const n = tok(b.vo).length; if (group.length && w + n > MAX_WORDS) break; group.push(b); w += n; }
const { geminiVoiceFor } = await import(pathToFileURL(join("src/utils/gemini-voice.js")).href);
const g = geminiVoiceFor(edgeVoice, null, null);
const out = join("output", "diag", slug);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "section0.txt"), group.map((b) => b.vo).join(" "));
console.log(`section 0 of ${slug}: beats ${group.map((b) => b.id).join(",")}, ${w} words, edge voice ${edgeVoice} -> Gemini voice ${g.voice}`);
const r = spawnSync("python3", ["scripts/diag_opening_trace.py", "--voice", g.voice, "--style", style, "--file", join(out, "section0.txt"), "--out", out, "--takes", takes], { stdio: "inherit" });
process.exit(r.status ?? 1);
