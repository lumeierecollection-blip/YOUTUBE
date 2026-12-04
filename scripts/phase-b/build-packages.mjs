// Renders the Phase B production packages (docs/batch-2026-12/phase-b/packages/*.md) from the data files in scripts/phase-b/packages/.
// Long-form narration and beats are read from the episode modules and tactic-story modules, so the package text can never drift from what renders.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "docs/batch-2026-12/phase-b/packages");
const FILES = ["rival-lines.mjs", "hidden-past.mjs", "ai-tested.mjs"];

const WPS = { "rival-lines": 2.7, "hidden-past": 2.5, "ai-tested": 3.2 };
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const list = (a) => a.map((x) => `- ${x}`).join("\n");
const table = (head, rows) => `| ${head.join(" | ")} |\n|${head.map(() => "---").join("|")}|\n${rows.map((r) => `| ${r.map((c) => String(c ?? "").replace(/\|/g, "/").replace(/\n/g, " ")).join(" | ")} |`).join("\n")}`;

function render(p) {
  const wps = p.wps || WPS[p.channel];
  let t = 0;
  const rows = p.beats.map((b) => {
    const w = b.vo.split(/\s+/).length, d = b.dur ?? Math.max(2, w / wps);
    const row = [b.id, b.part, fmt(t), `${d.toFixed(1)} s`, w, b.visual, b.footage];
    t += d;
    return row;
  });
  const words = p.beats.reduce((n, b) => n + b.vo.split(/\s+/).length, 0);
  const sim = p.similarity, total = Object.values(sim.scores).reduce((n, [s]) => n + s, 0);
  return `# ${p.id}: ${p.title}

Channel: ${p.channel} · Format: ${p.format} · Status: **PREPARATION ONLY. Nothing rendered for production, uploaded, scheduled or published.**

## 1. Working title and topic
- Working title: ${p.title}
- Topic: ${p.topic}
- Central question: ${p.question}
- Target viewer: ${p.viewer}
- Viewer promise: ${p.promise}
- Duplicate / reservation check: ${p.dupcheck}

## 2. Reference and formula
- Reference: ${p.reference.title} (\`${p.reference.id}\`)
${list(p.reference.timestamps.map(([ts, what]) => `${ts}: ${what}`))}
- Formula carried over: ${p.formula}
- Intentional differences: ${p.differences}

## 3. Why this topic (analytics-driven, nothing invented)
${list(p.why)}

## 4. Evidence and sources
${table(["ID", "Source", "URL", "Status", "Used for"], p.sources.map((s) => [s.id, s.title, s.url, s.status, s.use]))}

${p.evidence ? `Verbatim evidence quotes (each checked against the fetched article text when the package was built):\n${list(p.evidence.map((c) => `${c.id}: "${c.must}"`))}\n\n` : ""}Known limits stated on screen or in the script: ${p.limits}

## 5. Opening hook
${p.hook}

## 6. Complete narration (${words} words, about ${fmt(words / wps)} at ${wps} words per second; final timing comes from the voice track)
${p.beats.map((b) => `**${b.id}** ${b.vo}`).join("\n\n")}

## 7. Beat-by-beat structure, scene durations, visuals and footage/image requirements
Durations are estimates from word count; the voice track sets the real ones.

${table(["Beat", "Part", "Start", "Dur", "Words", "Visual", "Footage / image requirement"], rows)}

## 8. Motion and transitions
${list(p.motion)}

## 9. Music and SFX direction
${list(p.audio)}

## 10. Re-hooks and progression
${list(p.rehooks)}

## 11. Payoff and ending
${p.payoff}

## 12. Call to action
${p.cta}

## 13. SEO
- Title: ${p.seo.title}
- Description:

\`\`\`
${p.seo.description}
\`\`\`
- Hashtags: ${p.seo.hashtags}
- Tags: ${p.seo.tags}

## 14. Thumbnail concept
${p.thumbnail}

## 15. Asset and rights ledger
${table(["Asset", "Needed for", "Source / candidate", "Rights status", "Fallback if unavailable"], p.assets.map((a) => [a.name, a.for, a.src, a.rights, a.fallback]))}

## 16. Similarity to the reference formula (rubric total ${total} / 100)
${table(["Component", "Weight", "Score", "Why"], Object.entries(sim.scores).map(([k, [s, why]]) => [k, sim.weights[k], s, why]))}

${sim.note}

## 17. Open blockers
${list(p.blockers)}

## 18. Expected full-render time
${p.render}
${p.preview ? `
## 19. Preview result (measured from the preview run's own files)
- Run: ${p.preview.run}
${list(p.preview.facts)}

Similarity after the preview: **${p.preview.after} / 100**. ${p.preview.why}
` : ""}`;
}

mkdirSync(OUT, { recursive: true });
for (const f of FILES) {
  const mod = await import(pathToFileURL(join(ROOT, "scripts/phase-b/packages", f)).href);
  for (const p of await mod.packages()) {
    writeFileSync(join(OUT, `${p.id}.md`), render(p));
    console.log("wrote", p.id);
  }
}
