#!/usr/bin/env node
// Writes the review documents for one Dopamine Loop long-form episode from its episode file:
//   SCRIPT.md (beat by beat, what is said and what is on screen), STORYBOARD.md (scene by scene visual instructions),
//   HOOKS.md (five hooks scored: vendored hookscore.py + the storytelling-hooks lever checklist), PACKAGING.md (titles, thumbnail),
//   RETENTION.md (pre-publish structure check from the long-form-youtube and retention-audit skills: no analytics exist for an unpublished video).
// Usage: node write-docs.mjs <slug> <outDir> [voiceDir]  (voiceDir: real beat lengths when the voice exists; otherwise 2.6 words/s)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const [slug, out, vdir] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const { EPISODE: ep, SOURCES: SRC } = await import(`../episodes/${slug}.mjs`);
const dur = (f) => Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim());
let t = 0; const T = {};
for (const b of ep.beats) { const f = vdir && join(vdir, `${b.id}.mp3`); const L = f && existsSync(f) ? dur(f) : b.vo.split(/\s+/).length / 2.6; T[b.id] = [t, L]; t += L; }
const ts = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const shotName = (z) => (z >= 2.4 ? "close-up" : z >= 1.6 ? "medium" : z >= 1.2 ? "medium-wide" : "wide");
const camText = (cam = []) => { const a = cam[0] || { z: 1 }, b = cam[cam.length - 1] || a; if (cam.length < 2 || Math.abs(a.z - b.z) < 0.05 && Math.abs(a.x - b.x) < 30) return `${shotName(a.z)}, held`; return `${shotName(a.z)} to ${shotName(b.z)}, ${b.z > a.z ? "slow push in" : b.z < a.z ? "slow pull back" : "pan"}`; };
const who = (s) => (s.actors || []).map((a) => { const look = typeof a.look === "string" ? a.look : "extra"; const ks = a.keys; const ex = [...new Set(ks.map((k) => k.expr).filter(Boolean))].join(" -> "), ar = [...new Set(ks.map((k) => k.arms).filter(Boolean))].join(" -> "), po = [...new Set(ks.map((k) => (k.stride ? "walks" : k.pose)).filter(Boolean))].join(" -> "); return `${look}${po ? ` (${po})` : ""}${ar ? `, hands: ${ar}` : ""}${ex ? `, face: ${ex}` : ""}`; }).join("; ");
const treat = (s) => { const d = s.dark; return d === true ? "scratchboard (dark treatment) throughout" : Array.isArray(d) ? `turns to scratchboard at ${d.map(([a, b]) => `${Math.round(a * 100)}-${Math.round(b * 100)}%`).join(", ")} of the beat` : s.grade === "memory" ? "warm memory grade (faded, sepia)" : s.grade === "cool" ? "cool grade" : "warm practical light"; };
const sndText = (sd) => sd ? [sd.amb && `ambience ${sd.amb.replace("snd.amb.", "")}`, ...(sd.sfx || []).map((x) => `${x.id.split(".").slice(1).join(" ")} at ${Math.round((x.at || 0) * 100)}%`)].filter(Boolean).join(", ") : "";
// SCRIPT.md
let sc = `# ${ep.title}\n\nDopamine Loop long form. Estimated length ${ts(t)} ${vdir ? "(measured from the voice)" : "(estimated at 2.6 words a second)"}. Lead character: ${[...new Set(ep.beats.flatMap((b) => (b.scene.actors || []).map((a) => a.look)).filter((x) => typeof x === "string" && !/^x\d/.test(x)))].join(", ")}.\n\nOpening hook (selected): **${ep.hooks[ep.selected_hook].text}**\n\n`;
let part = null;
for (const b of ep.beats) { if (b.part !== part) { part = b.part; sc += `\n## ${part}\n\n`; } const [a] = T[b.id]; sc += `**${b.id} · ${ts(a)}**${(b.src || []).length ? ` · sources: ${b.src.join(", ")}` : ""}${b.editorial ? ` · ${b.editorial}` : ""}\n\n${b.vo}\n\n> ON SCREEN: ${b.scene.set}, ${camText(b.scene.cam)}; ${who(b.scene)}; ${treat(b.scene)}${b.scene.card ? `; study card "${b.scene.card.title}" (${b.scene.card.cite})` : ""}${b.scene.word ? `; on-screen words "${b.scene.word.text}"` : ""}.${b.sound ? ` SOUND: ${sndText(b.sound)}.` : ""}\n\n`; }
writeFileSync(join(out, "SCRIPT.md"), sc);
// STORYBOARD.md
let sb = `# Storyboard: ${ep.title}\n\nOne row per beat. Every scene is drawn by the film renderer (src/skills/remotion-render/channels/dopamine-loop/film): painted set, people acting with posture and face, practical light map, and the scratchboard treatment for the darker moments.\n\n| Beat | Time | Set | Camera | Action | Treatment | Text on screen | Sound |\n|---|---|---|---|---|---|---|---|\n`;
for (const b of ep.beats) { const s = b.scene; sb += `| ${b.id} | ${ts(T[b.id][0])} | ${s.set} | ${camText(s.cam)} | ${who(s).replace(/\|/g, "/")} | ${treat(s)} | ${s.card ? `card: ${s.card.title}` : s.word ? s.word.text : ""} | ${sndText(b.sound)} |\n`; }
writeFileSync(join(out, "STORYBOARD.md"), sb);
// HOOKS.md
const tmp = join(out, "hooks.txt"); writeFileSync(tmp, ep.hooks.map((h) => h.text).join("\n") + "\n");
const hs = JSON.parse(spawnSync("python3", ["-I", join(HERE, "vendor/hookscore.py"), "--json", tmp], { encoding: "utf8" }).stdout || "[]");
const CHECKS = [["opens on an experience, not science", (h) => !/\b(stud(y|ies)|research|psycholog|scientists?|brain is wired)\b/i.test(h.text)], ["curiosity gap", (h) => h.levers.includes("curiosity")], ["emotional mirror", (h) => h.levers.includes("emotional mirror")], ["conflict (want + obstacle)", (h) => h.levers.includes("conflict")], ["relatability", (h) => h.levers.includes("relatability")], ["pattern + surprise", (h) => h.levers.includes("pattern + surprise")], ["confirms the title's promise", (h) => h.confirmsTitle]];
let hk = `# Hooks: ${ep.title}\n\nFive hooks, each scored two ways and combined: **0.4 x hookscore.py verdict** (vendored from Jakeschincariol/youtube-agent-skill; a keyword model whose own notes say it separates bad hooks from real ones but barely separates hits from misses) **+ 0.6 x the lever checklist** (yaxeen/storytelling-hooks pre-publish checklist plus the owner's rule that the first sentence is an experience). The lever labels are the writer's judgement, listed so they can be disputed.\n\n| # | Hook | hookscore | Levers met | Combined |\n|---|---|---|---|---|\n`;
const rows = ep.hooks.map((h, i) => { const r = hs.find((x) => x.hook === h.text) || { verdict: 0, band: "?" }; const met = CHECKS.filter(([, f]) => f(h)).map(([n]) => n); const comb = Math.round(0.4 * r.verdict + 0.6 * (met.length / CHECKS.length) * 100); return { i, h, r, met, comb }; });
for (const x of rows) hk += `| ${x.i + 1}${x.i === ep.selected_hook ? " (selected)" : ""} | ${x.h.text} | ${x.r.verdict} ${x.r.band} | ${x.met.length}/7: ${x.met.join(", ")} | ${x.comb} |\n`;
const best = rows.slice().sort((a, b) => b.comb - a.comb)[0], sel = rows[ep.selected_hook];
hk += `\n**Selected: hook ${ep.selected_hook + 1}.** ${ep.hook_reason || ""}${best.i !== ep.selected_hook ? ` (Hook ${best.i + 1} scored ${best.comb} against ${sel.comb}; the reason above is why it was not used.)` : ""}\n\nNotes on the others: ${rows.filter((x) => x.h.note).map((x) => `hook ${x.i + 1}: ${x.h.note}`).join("; ")}.\n`;
writeFileSync(join(out, "HOOKS.md"), hk); writeFileSync(join(out, "hooks.json"), JSON.stringify(rows.map((x) => ({ hook: x.h.text, hookscore: x.r, levers: x.met, combined: x.comb, selected: x.i === ep.selected_hook })), null, 1));
// PACKAGING.md
writeFileSync(join(out, "PACKAGING.md"), `# Title and thumbnail: ${ep.title}\n\nWorking title from the brief, kept as the subject. Variants (titles-and-thumbnails skill: at least four formulas, front-loaded, under about 60 characters):\n\n${ep.title_options.map((x) => `- ${x} (${x.length} characters)`).join("\n")}\n\n**Selected:** ${ep.title}\n\n**Thumbnail:** ${ep.thumbnail.concept}\n\n**Thumbnail text:** ${ep.thumbnail.text}\n\n**Why they pair:** ${ep.thumbnail.why}\n\n**Description:**\n\n${ep.blurb.join("\n\n")}\n`);
// RETENTION.md: structural pre-check (retention-audit needs a real graph, which an unpublished video does not have)
const events = []; part = null;
for (const b of ep.beats) { const [a, L] = T[b.id]; if (b.part !== part) { events.push([a, `new chapter: ${b.part}`]); part = b.part; } if (b.scene.dark) events.push([a + L * (Array.isArray(b.scene.dark) ? b.scene.dark[0][0] : 0), "turn to scratchboard"]); if (b.scene.card) events.push([a, `study card: ${b.scene.card.kicker}`]); if (/\?/.test(b.vo)) events.push([a, "question to the viewer"]); if (b.scene.set !== (ep.beats[ep.beats.indexOf(b) - 1]?.scene.set)) events.push([a, `scene change: ${b.scene.set}`]); }
events.sort((a, b) => a[0] - b[0]); const gaps = []; for (let i = 1; i < events.length; i++) gaps.push(events[i][0] - events[i - 1][0]);
const maxGap = Math.max(0, ...gaps), over = events.filter((e, i) => i && events[i][0] - events[i - 1][0] > 45);
const sag = ep.beats.find((b) => T[b.id][0] >= t * 0.4);
writeFileSync(join(out, "RETENTION.md"), `# Retention structure check: ${ep.title}\n\nThis video is unpublished, so there is no retention graph to audit (the retention-audit skill says: no graph, no audit). This is the structure check from long-form-youtube instead.\n\n- First 30 seconds: ${ep.beats.filter((b) => T[b.id][0] < 30).map((b) => b.id).join(", ")}; opens on: "${ep.beats[0].vo.slice(0, 90)}..."\n- Pattern interrupts / retention beats: ${events.length} over ${ts(t)}; longest gap ${maxGap.toFixed(0)} s${over.length ? ` (gaps over 45 s before: ${over.map((e) => ts(e[0])).join(", ")})` : " (none over 45 s)"}\n- Sag point (40-60%): starts around ${ts(t * 0.4)} at ${sag?.id}: "${sag?.vo.slice(0, 100)}..."\n- Payoff and bookend: ${ep.beats.filter((b) => b.part === "Ending").map((b) => b.id).join(", ")}\n- One CTA: ${ep.beats.filter((b) => b.cta).length === 1 ? "yes" : "CHECK"}\n\n| Time | Event |\n|---|---|\n${events.map(([a, e]) => `| ${ts(a)} | ${e} |`).join("\n")}\n`);
console.log("docs written", out, ts(t));
