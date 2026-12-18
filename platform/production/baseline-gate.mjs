// Runs scripts/gate-visual-baseline.mjs on a rendered Short. Approved channels (config/visual-baselines.json) fail hard on any
// finding. A channel with no approved baseline (exit 3, BLOCKED) is reported loudly and recorded in visual-baseline.json but only
// stops the run when VISUAL_BASELINE_ENFORCE=all, so existing locked templates (e.g. AI Tested) keep working until their new
// benchmark is approved. VISUAL_BASELINE_ENFORCE=off skips the check and says so.
import { spawnSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const GATE = fileURLToPath(new URL("../../scripts/gate-visual-baseline.mjs", import.meta.url));

export function baselineGate({ key, compositionId, video, outDir }) {
  const mode = process.env.VISUAL_BASELINE_ENFORCE || "approved";
  if (mode === "off") { console.warn(`[baseline-gate] SKIPPED for ${key}/${compositionId}: VISUAL_BASELINE_ENFORCE=off`); return { skipped: true }; }
  const json = join(outDir, "visual-baseline.json");
  const r = spawnSync("node", [GATE, "--channel", key, "--composition", compositionId, "--video", video, "--json", json], { encoding: "utf8" });
  const line = `[baseline-gate] ${key}/${compositionId}: exit ${r.status}`;
  console.log(line + "\n" + r.stdout);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Visual baseline gate\n${line}\n\n\`\`\`json\n${r.stdout}\n\`\`\`\n`);
  if (r.status === 0) return { pass: true };
  if (r.status === 3 && mode !== "all") { console.warn(`[baseline-gate] BLOCKED but report-only: ${key} has no approved baseline. Do not publish this as a new-system render.`); return { blocked: true }; }
  throw new Error(`visual baseline gate failed (exit ${r.status}) for ${key}/${compositionId}: ${(r.stdout.match(/RBL-[^"]*/g) || []).join("; ") || r.stderr}`);
}
