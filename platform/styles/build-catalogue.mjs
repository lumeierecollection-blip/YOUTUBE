#!/usr/bin/env node
// Generates catalogue.json. Never hand-edited: entries come from an engine's own index plus the list of styles
// that failed to render. A style that is indexed but does not render is NOT in the catalogue.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const J = (f) => JSON.parse(readFileSync(join(here, f), "utf8"));
const engines = J("engines.json").engines, policy = J("channel-policy.json").channels;
const faceless = engines.find((e) => e.id === "faceless-canvas");
const index = J("sources/faceless-index.json");
const bad = new Set(readFileSync(join(here, "sources/faceless-unrenderable.txt"), "utf8").split("\n").map((l) => (l.match(/^(?:FAIL|FEWSTILLS) ([\w-]+)/) || [])[1]).filter(Boolean));

// Channels whose registry text makes a family a natural fit (policy.prefer) or a conflict (policy.warn).
const supported = (family) => Object.entries(policy).filter(([, p]) => !p.block.includes(family)).map(([k]) => k);

const styles = [];
for (const s of index.styles) {
  if (!s.built || bad.has(s.id)) continue;
  const preview = `previews/faceless/${s.id}.jpg`;
  styles.push({
    id: s.id,
    name: s.name,
    description: s.look,
    family: s.family,
    renderer: "faceless-canvas",
    engine_sha: faceless.sha,
    dependencies: faceless.deps,
    supported_channels: supported(s.family),
    supported_formats: ["short", "long"],
    aspect_ratios: ["16:9", "9:16"],
    capabilities: { animation: true, camera: false, sound: "synthesized (Web Audio, rendered offline)", photos: false, narration_mix: "--voiceover drops beds and music" },
    primitives: ["background", "title", "label", "arrow", "box", "counter", "emphasis", "transition", "finish"],
    preview: existsSync(join(here, preview)) ? preview : null,
    licence: faceless.licence,
    test_status: "stills_rendered_in_ci",
    test_evidence: "actions run 50425710858",
  });
}
writeFileSync(join(here, "catalogue.json"), JSON.stringify({ generated_from: { faceless_sha: faceless.sha, indexed: index.styles.length, built_in_index: index.styles.filter((s) => s.built).length, excluded_failed_render: [...bad] }, styles }, null, 2) + "\n");
console.log(`catalogue.json: ${styles.length} styles; excluded (render failed): ${bad.size}`);
