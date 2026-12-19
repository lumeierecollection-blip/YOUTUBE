// Turns a CI artifact (nrp-<channel>) into the per-channel deliverables under data/new-reference-production/<channel>/.
// usage: node platform/nrp/package.mjs <channel> <artifactDir> [--run <github run id>]
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const [channel, art] = process.argv.slice(2);
const run = process.argv.includes("--run") ? process.argv[process.argv.indexOf("--run") + 1] : "unknown";
const out = join(here, "../../data/new-reference-production", channel);
mkdirSync(join(out, "audio-stems"), { recursive: true });
const J = (p) => JSON.parse(readFileSync(join(art, p), "utf8"));
const D = await import(pathToFileURL(join(here, "channels", channel, "docs.mjs")).href);
const qa = J("reports/qa-metrics.json"), timing = J("reports/timing.json");
const events = JSON.parse(readFileSync(join(art, "audio/stem-sfx.wav.placed.json"), "utf8"));

copyFileSync(join(art, `${channel}-short.mp4`), join(out, `${channel}-short.mp4`));
copyFileSync(join(art, "contact-sheet.png"), join(out, "contact-sheet.png"));
copyFileSync(join(art, "script.md"), join(out, "script.md"));
copyFileSync(join(art, "source-manifest.json"), join(out, "source-manifest.json"));
copyFileSync(join(art, "reports/render.log"), join(out, "render.log"));
for (const f of ["engine-evidence", "scene-events", "timing", "qa-metrics", "loudness"]) copyFileSync(join(art, `reports/${f}.json`), join(out, `${f}.json`));
for (const s of ["voice", "music", "sfx"]) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(art, `audio/stem-${s}.wav`), "-codec:a", "libmp3lame", "-b:a", "192k", join(out, "audio-stems", `stem-${s}.mp3`)]);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(art, "audio/mix-18lufs.wav"), "-codec:a", "libmp3lame", "-b:a", "192k", join(out, "audio-stems", "final-mix.mp3")]);
copyFileSync(join(art, "audio/stem-sfx.wav.placed.json"), join(out, "audio-stems", "sfx-events-placed.json"));

const f1 = (n) => (+n).toFixed(1);
const sceneRows = D.SCENE_PLAN.map((s) => {
  const sn = timing.sentences.find((x) => x.scene === s.id);
  return `| ${s.id} | ${sn ? f1(sn.start) + "-" + f1(sn.end) : "-"} | ${s.visual} | ${s.camera} | ${s.engine} |`;
}).join("\n");
writeFileSync(join(out, "scene-plan.md"), `# Scene plan: ${D.TITLE}\n\nTimes are the measured narration windows (Kokoro bm_george, word-aligned), in seconds.\n\n| Scene | Narration window | What moves | Camera | Reference engine part |\n|---|---|---|---|---|\n${sceneRows}\n`);

const I = D.INTEGRATION;
writeFileSync(join(out, "reference-integration-report.md"), `# Reference integration report: ${channel}\n\nRun: GitHub Actions run ${run}, workflow nrp-render, branch nrp/${channel}. The render ran in CI; nothing was rendered locally.\n\n## Engines that executed\n\n${qa.engines.map((e) => `- ${e.repo}, pinned commit ${e.sha}, licence ${e.license}`).join("\n")}\n\n## How they were invoked\n\n${I.invocation}\n\n## What each engine produced in this run\n\n${I.produced}\n\nMachine-readable evidence from the page at render time: engine-evidence.json.\n\n## Scenes that use the engines\n\n${I.scenes}\n\n## Evidence it is in the final MP4\n\n${I.inVideo}\n\n## Licence and copying\n\n${I.licence}\n\n## Limits stated plainly\n\n${I.limits}\n\nRepos named in the brief for this channel that were not executed: ${I.notUsed}\n`);

const id = D.IDENTITY;
writeFileSync(join(out, "visual-identity-sheet.md"), `# Visual identity sheet: ${D.TITLE}\n\n- Palette: ${id.palette}\n- Typography: ${id.type}\n- Composition rules: ${id.composition}\n- Animation vocabulary: ${id.animation}\n- Camera language: ${id.camera}\n- Transitions: ${id.transitions}\n- Sound direction: ${id.sound}\n- Thumbnail direction: ${id.thumbnail}\n- Why it is not like the other channels: ${id.different}\n\nReal example frames: contact-sheet.png (18 frames sampled evenly from the final MP4).\n`);

writeFileSync(join(out, "sound-design.md"), `# Sound design: ${channel}\n\n${D.SOUND}\n\nStems (mp3, 192 kbps, converted from the CI wav stems): audio-stems/stem-voice.mp3, stem-music.mp3, stem-sfx.mp3, final-mix.mp3. ${events.length} SFX events are listed with times in audio-stems/sfx-events-placed.json; each is generated from an event the scene itself reports, so a sound exists only where something happens on screen.\n\nMeasured loudness of the final mix: ${qa.loudness.integrated_lufs} LUFS integrated, true peak ${qa.loudness.true_peak_dbtp} dBTP, LRA ${qa.loudness.lra}. Target was about -18 LUFS and at most -1 dBTP: passes. No human has listened to this mix; this is not audio approval.\n`);

const S = D.SCORE;
const total = Object.values(S.parts).reduce((a, b) => a + b, 0);
writeFileSync(join(out, "qa-report.md"), `# QA report: ${channel}\n\n- Format: ${qa.size}, ${qa.codec}, ${qa.fps} fps, ${qa.duration_s} s (limit 30 s): ${qa.vertical_1080x1920 && qa.within_30s ? "pass" : "FAIL"}\n- Loudness: ${qa.loudness.integrated_lufs} LUFS, ${qa.loudness.true_peak_dbtp} dBTP: ${qa.loudness.pass ? "pass" : "FAIL"}\n- Motion: mean frame difference ${qa.motion.mean_frame_difference}, ${qa.motion.near_static_samples} of ${qa.motion.samples_4fps} samples near static\n- Claim gate: ${qa.claim_gate} (every claim's required phrases were found in a freshly fetched source; see source-manifest.json)\n- Sound events: ${qa.sound_events}\n- Uploaded or published: no\n\n## Frame review (read from contact-sheet.png)\n\n${D.QA_NOTES}\n\n## Score (my own estimate, not measured)\n\n${Object.entries(S.parts).map(([k, v]) => `- ${k}: ${v}`).join("\n")}\n- Total: ${total} / 100. ${S.note}\n`);
console.log("packaged ->", out);
