// Scene-by-scene pass with the repo's hook engine (platform/script-engine/hooks.mjs). For every scene: the current line and
// rewrites are gated for honesty (figures and names must be in the claims, and the line must deliver the scene's content)
// and scored; the best honest one wins, so a scene's score never drops. The score ranks; it is not a retention forecast.
// usage: node scenescore.mjs films/<id>/scenes.json  ->  writes script.json and SCORES.md next to it
import fs from "node:fs";
import path from "node:path";
import { chooseHook } from "../../../platform/script-engine/hooks.mjs";

const file = process.argv[2], S = JSON.parse(fs.readFileSync(file, "utf8")), dir = path.dirname(file);
const claims = [{ claim: S.claims, excerpt: S.scenes.map((s) => s.text).join(" ") }];
const rows = [], beats = [];
for (const s of S.scenes) {
  const ctx = { claims, payoff: `${s.text} ${s.gist || ""}`, central_question: S.question };
  const r = chooseHook([{ text: s.text }, ...(s.alt || []).map((text) => ({ text }))], ctx);
  for (const o of r.options) if (!o.honest) console.log("  rejected", s.id, o.text, "|", o.dishonest_reasons.join("; "));
  const was = r.options[0], best = r.options.slice(1).filter((o) => o.honest && o.score > was.score).sort((a, b) => b.score - a.score)[0];
  const pick = best || was;
  beats.push({ id: s.id, text: pick.text });
  rows.push([s.id, was.score, pick.score, pick.text]);
}
const avg = (i) => Math.round(rows.reduce((a, r) => a + r[i], 0) / rows.length);
fs.writeFileSync(path.join(dir, "script.json"), JSON.stringify({ id: S.id, beats }, null, 1));
fs.writeFileSync(path.join(dir, "SCORES.md"), `# ${S.id}: scene scores (hooks.mjs)\n\n| scene | before | after | line |\n|---|---|---|---|\n${rows.map((r) => `| ${r.join(" | ")} |`).join("\n")}\n| **average** | **${avg(1)}** | **${avg(2)}** | |\n`);
console.log(rows.map((r) => `${r[0]} ${r[1]}->${r[2]}  ${r[3]}`).join("\n"), `\naverage ${avg(1)} -> ${avg(2)}`);
