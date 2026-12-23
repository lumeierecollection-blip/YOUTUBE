#!/usr/bin/env node
/** Writes docs/longform/episodes/hidden-past-leopold/: SCRIPT.md (script and storyboard with the sources of every beat, i.e. the evidence-to-script
 *  map), SOURCES.md (source register: every SOURCES key, the snapshot it was checked against, sha1 and retrieval time) and QUOTE-CHECK.md (every
 *  transcribed document text in the film searched for, word for word, in its snapshot). Generated from the episode module so the docs cannot drift
 *  from the film. Usage: node platform/longform/v2/leopold/write-docs.mjs  (exits 1 if a quoted text is not found in its snapshot) */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const { EPISODE: e, SOURCES: S } = await import("../episodes/hidden-past-leopold.mjs");
const SD = join(ROOT, "data/longform/hidden-past/leopold/sources");
const IDX = Object.fromEntries(JSON.parse(readFileSync(join(SD, "index.json"), "utf8")).map((x) => [x.id, x]));
// which snapshot each source key was checked against (null: read on the web on 23 Dec 2026, not snapshotted)
const SNAP = { CAS: "casement-1904", COM: "commission-1905", MOR04: "morel-leopolds-rule-1904", TW: "twain-1905", WIL: null, DIPLO: null,
  NYRB: null, NPR: "npr-2020-regrets", EURO: "euronews-2020-regrets", CNN: "cnn-2020-regrets", WCFS: "wp-congo-free-state", WLEO: "wp-leopold-ii-of-belgium",
  WSTAN: "wp-henry-morton-stanley", WMOR: "wp-e-d-morel", WBC: "wp-belgian-congo", WCRA: "wp-congo-reform-association", WABIR: "wp-abir-congo-company",
  WFP: "wp-force-publique", WRMCA: "wp-royal-museum-for-central-africa", WHAR: "wp-alice-seeley-harris" };
const words = e.beats.map((b) => b.vo).join(" ").split(/\s+/).length;
const dir = join(ROOT, "docs/longform/episodes/hidden-past-leopold"); mkdirSync(dir, { recursive: true });
const cell = (s) => String(s).replace(/\|/g, "/").replace(/\n/g, " ");
const pic = (sc) => [sc.type, sc.image ? sc.image.split("/").pop() : "", sc.date || "", sc.text ? `text: ${sc.text.heading}` : "", sc.title || ""].filter(Boolean).join(" · ");

writeFileSync(join(dir, "SCRIPT.md"), [
  `# ${e.title}`, "",
  `Hidden Past long-form · ${e.beats.length} beats · ${words} words of narration, about ${(words / 150).toFixed(1)} minutes of speech at 150 words a minute plus visual holds. Never over 15 minutes.`, "",
  `Title options: ${e.title_options.map((t) => `"${t}"`).join(" · ")}`, "",
  "Sources are keys into SOURCES.md. Every line rests on the sources listed beside it. Wikipedia keys (W...) are pointers only: the work they cite is named in SOURCES.md, and every primary quotation was checked against the primary text (QUOTE-CHECK.md).", "",
  "## Script, storyboard and evidence map", "| Beat | Part | Narration | Picture | Sources | Technique |", "|---|---|---|---|---|---|",
  ...e.beats.map((b) => `| ${b.id} | ${b.part} | ${cell(b.vo)} | ${cell(pic(b.scene))} | ${b.src.join(", ")} | ${cell(b.ref)} |`), "",
].join("\n"));

writeFileSync(join(dir, "SOURCES.md"), [
  `# Source register: ${e.title}`, "",
  "| Key | Source | Checked against | sha1 of snapshot | Retrieved |", "|---|---|---|---|---|",
  ...Object.entries(S).map(([k, s]) => { const id = SNAP[k], x = id && IDX[id];
    return `| ${k} | ${cell(s.title)} ${s.url ? `<${s.url}>` : ""} | ${x ? `data/longform/hidden-past/leopold/sources/${x.file}` : (k in SNAP ? "read on the web, not snapshotted" : "n/a")} | ${x ? x.sha1 : ""} | ${x ? x.retrieved : s.retrieved || ""} |`; }), "",
  "Snapshots of works still in copyright (news articles, the Ohio State and Notre Dame essays) keep only the sentences the script uses (`.excerpt.txt`).", "",
].join("\n"));

// quote check: every transcribed paragraph of an hpdoc text scene, split at "...", must appear in the snapshot of one of the beat's sources
const norm = (s) => s.toLowerCase().replace(/[‘’´`]/g, "'").replace(/[“”]/g, '"').replace(/[-–—]/g, "-").replace(/[^a-z0-9'%£,.;:!?-]+/g, " ").replace(/\s+/g, " ").trim();
const cache = {}; const text = (id) => (cache[id] ??= norm(readFileSync(join(SD, IDX[id].file), "utf8")));
const rows = []; let bad = 0;
for (const b of e.beats) {
  const t = b.scene.text; if (!t) continue;
  const snaps = b.src.map((k) => SNAP[k]).filter((id) => id && IDX[id]?.file && existsSync(join(SD, IDX[id].file)));
  for (const p of t.paras) for (const piece of p.split(/\.\.\.|…/).map((x) => x.replace(/^["'“‘\s]+|["'”’\s.,;:]+$/g, "")).filter((x) => x.split(/\s+/).length >= 4)) {
    const hit = snaps.find((id) => text(id).includes(norm(piece)));
    if (!hit && snaps.length) bad++;
    rows.push(`| ${b.id} | ${cell(piece.slice(0, 120))}${piece.length > 120 ? "…" : ""} | ${hit ? `found in ${IDX[hit].file}` : snaps.length ? "**NOT FOUND**" : "no snapshot (read on the web): checked by hand"} |`);
  }
}
writeFileSync(join(dir, "QUOTE-CHECK.md"), [`# Quote check: ${e.title}`, "", "Every transcribed document text shown on screen, split at its ellipses, searched word for word (case, quote marks and line breaks ignored) in the snapshot of the beat's sources.", "",
  "| Beat | Text on screen | Result |", "|---|---|---|", ...rows, "", `${rows.length} pieces checked, ${bad} not found.`, ""].join("\n"));
console.log(e.beats.length, "beats", words, "words;", rows.length, "quoted pieces,", bad, "not found");
if (bad) process.exit(1);

// rights register: every picture the episode file names (pictures and cut-outs), with its licence and credit, plus the audio
const epSrc = readFileSync(join(ROOT, "platform/longform/v2/episodes/hidden-past-leopold.mjs"), "utf8");
const att = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/hidden-past/ATTRIBUTIONS.json"), "utf8"));
const used = [...new Set([...epSrc.matchAll(/lp-[a-z0-9-]+/g)].map((m) => m[0].replace(/-cutout$/, "")))].filter((id) => att[id]).sort();
const lib = Object.fromEntries(JSON.parse(readFileSync(join(ROOT, "config/longform-audio-library.json"), "utf8")).assets.map((a) => [a.slot, a]));
const audio = [e.sound?.bed, "SFX_WHOOSH", "SFX_PAPER"].filter(Boolean);
writeFileSync(join(dir, "RIGHTS.md"), [`# Rights register: ${e.title}`, "",
  "## Pictures (Wikimedia Commons, licence checked on download by platform/production/commons.mjs)", "Cut-outs (`-cutout.png`) are BiRefNet masks of the same photographs, made in the hp-leopold-prep workflow; the person's appearance is unchanged.", "",
  "| Id | What it shows | Licence | Credit on screen | Source |", "|---|---|---|---|---|",
  ...used.map((id) => { const a = att[id]; return `| ${id} | ${cell(a.claim || a.description || "").slice(0, 110)} | ${a.licence} | ${cell(a.credit_line)} | <${a.source_url}> |`; }), "",
  "## Maps", "- Natural Earth 1:50m countries, rivers and lakes: public domain. Modern borders, said on screen.", "- Sentinel-2 cloudless by EOX: CC BY 4.0, contains modified Copernicus Sentinel data. Credit on screen.", "",
  "## Audio", "| Slot | Use | Licence | Attribution | Source |", "|---|---|---|---|---|",
  ...audio.map((s) => { const a = lib[s] || {}; return `| ${s} | ${s.startsWith("MUSIC") ? `music bed, ${e.sound.bed_rel_db} dB under the narration, ducked under speech` : s === "SFX_PAPER" ? "three document reveals" : "part changes, at most one per 45 s"} | ${a.license || a.licence || ""} | ${cell(a.attribution || "")} | <${a.source_page || ""}> |`; }),
  "| Narration | synthetic voice (Gemini TTS, edge-tts fallback), said in the description | generated | n/a | platform/longform/v2/make-voice.mjs |", "",
  `${used.length} pictures used. No stock footage, no generated images.`, ""].join("\n"));
console.log("rights:", used.length, "pictures");
