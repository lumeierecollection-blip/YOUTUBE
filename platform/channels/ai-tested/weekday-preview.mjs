// AI Tested Short AT-S1 preview: the weekday question from the stored consistency run, 25 to 40 seconds at the voice's own measured pace (never sped up).
import { spawnSync } from "node:child_process";
import { renameSync } from "node:fs";
import { runFixedShort } from "../../production/fixed-short.mjs";
import { compactScenes, fitScript } from "../../production/fitscript.mjs";
import { narrate } from "../../production/index.mjs";
import { metadata, plan } from "./weekday.mjs";

const STYLE = "Clear, curious and brisk, like a tech reviewer";
const EDGE = "en-US-AndrewNeural";
const CALIBRATION = "The first model answered in under a second. The second took longer, and its reply was twice as long. Both were asked the same question, using the same words, one after the other, ten times.";

export default async function weekdayPreview({ key, runId, tools }) {
  tools.stage("research_complete", "ok");
  const cal = await narrate({ text: CALIBRATION, edgeVoice: EDGE, outDir: tools.outDir, name: "calibration", style: STYLE });
  const fitFor = (wpm) => { const fit = fitScript({ slots: plan.slots, wpm, targetSeconds: 31, minSeconds: 27, maxSeconds: 37.5 }); return { fit, ...compactScenes({ scenes: plan.scenes, sentences: fit.sentences }) }; };
  const first = fitFor(cal.wpm * 0.88);
  tools.write("script-fit.json", { measured_wpm: cal.wpm, voice: cal.engine, ...first.fit });
  console.log(`script fit: ${cal.wpm} wpm -> ${first.fit.words} words, about ${first.fit.estimated_seconds}s, ${first.sentences.length} beats`);
  const spec = { topic: "Does an AI give the same answer when you ask the same question again?", claims: plan.claims, sources: plan.sources, sentences: first.sentences, scenes: first.scenes, compositionId: "AiTestedWeekday", edgeVoice: EDGE, style: STYLE, metadata, minSeconds: 25, maxSeconds: 40, refit: (wpm) => { const x = fitFor(wpm * 0.98); return { sentences: x.sentences, scenes: x.scenes }; }, makeProps: () => ({ data: plan.data }) };
  const result = await runFixedShort({ key, runId, tools, spec });

  const ff = (args) => spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 1 << 26 });
  const m = JSON.parse(ff(["-hide_banner", "-nostats", "-i", result.video, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  const tmp = result.video.replace(/\.mp4$/, ".norm.mp4");
  const n = ff(["-y", "-i", result.video, "-c:v", "copy", "-af", `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", tmp]);
  if (n.status !== 0) throw new Error(`loudnorm failed: ${String(n.stderr).slice(-300)}`);
  renameSync(tmp, result.video);
  tools.write("loudness.json", { before: m, target: "I=-14 TP=-1.5" });
  tools.write("quality-report.json", { format: "ai_tested_weekday_short", technical: result.qa });
}
