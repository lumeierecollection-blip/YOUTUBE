#!/usr/bin/env node
// Writes the prototype's timeline (narration trims, beats, shots, word cues) from the cached take. Usage: timeline-only.mjs <episode> <out-dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildTimeline } from "../pilots/timeline.mjs";
const [slug, out] = process.argv.slice(2);
const { EPISODE } = await import(`../../../longform/v2/episodes/${slug}.mjs`);
mkdirSync(out, { recursive: true });
const tl = buildTimeline(EPISODE, { voiceDir: `output/longform-prod/${slug}/voice`, trimDir: join(out, "voice-trim") });
writeFileSync(join(out, "timeline.json"), JSON.stringify(tl, null, 1));
console.log(`total ${tl.total} s, tempo ${tl.tempo}`); for (const s of tl.shots) console.log(s.id, s.start, s.end, JSON.stringify(s.cues));
