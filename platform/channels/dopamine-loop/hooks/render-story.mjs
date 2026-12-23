#!/usr/bin/env node
// Renders one Dopamine Loop hook remake through the channel's fixed-short path. Usage: node render-story.mjs <story-key>
// Before anything is voiced, every claim excerpt and every quote shown on a study card is checked against the PubMed abstract fetched on
// this run; a single mismatch stops the render. The run holds no YouTube credentials and never uploads.
import { join } from "node:path";
import { ROOT, makeTools } from "../../../preview/lib.mjs";
import { runFixedShort } from "../../../production/fixed-short.mjs";
import { HOOK_SCENE_KINDS } from "./kinds.mjs";
import { STORIES } from "./stories.mjs";

const key = process.argv[2];
const story = STORIES[key];
if (!story) throw new Error(`no story "${key}"; have ${Object.keys(STORIES).join(", ")}`);
const runId = `hooks-${key}-${process.env.GITHUB_RUN_ID || Date.now()}`;
const outDir = join(ROOT, "output/previews/dopamine-loop", runId);
const tools = makeTools({ key: "dopamine-loop", runId, outDir, agent: "agent-dopamine-loop", publish: () => {} });

const norm = (x) => String(x).replace(/\s+/g, " ").trim();
const abstracts = {};
for (const src of story.sources) {
  let text = null;
  for (let i = 1; i <= 4 && !text; i++) { const r = await fetch(src.url); if (r.ok) text = await r.text(); else await new Promise((s) => setTimeout(s, 2000 * i)); }
  if (!text) throw new Error(`could not fetch ${src.url}`);
  abstracts[src.source_id] = norm(text);
  tools.write(`sources/${src.pmid}.txt`, text);
}
const missing = story.claims.filter((c) => !abstracts[c.source_id].includes(norm(c.excerpt))).map((c) => c.claim_id);
if (missing.length) throw new Error(`claim excerpts not found in the fetched abstract: ${missing.join(", ")}`);
for (const sc of story.scenes) {
  if (!HOOK_SCENE_KINDS.includes(sc.kind)) throw new Error(`unknown scene kind ${sc.kind}`);
  if (sc.kind !== "study") continue;
  for (const q of [sc.p.quote, ...(sc.p.hl || [])]) for (const part of norm(q).split("…").map((x) => x.trim()).filter(Boolean))
    if (!Object.values(abstracts).some((a) => a.includes(part))) throw new Error(`study card text is not in the fetched abstract: ${part}`);
}
tools.write("story.json", { key: story.key, original: story.original, sources: story.sources, note: "every claim excerpt and study-card quote matched the abstract fetched on this run" });

tools.stage("started", "running");
const channel = { voice: { tts: "en-US-EmmaNeural", style: "Warm, natural and conversational, lively and engaging, with clear articulation and no sleepy or theatrical delivery. The first sentence lands with quiet confidence, like telling a friend something surprising." } };
await runFixedShort({ key: "dopamine-loop", runId, tools, spec: { topic: story.metadata.title, claims: story.claims, sources: story.sources, sentences: story.sentences, scenes: story.scenes, compositionId: "DopamineHookShort", edgeVoice: channel.voice.tts, style: channel.voice.style, metadata: story.metadata, minSeconds: 20, maxSeconds: 30, writtenBy: "written directly on the owner's instruction from PubMed abstracts fetched and matched on this run" } });
tools.stage("finished", "ok");
console.log(`done: ${outDir}`);
