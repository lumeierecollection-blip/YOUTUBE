#!/usr/bin/env node
/**
 * Counted-figure consistency (CHECK-REGISTER.md DIR-06).
 *
 *   node scripts/gate-stat-consistency.mjs --episode <slug>
 *
 * DIR-06  For every ixstat scene (the counted opening figure): the text the count-up settles on (src/skills/remotion-render/channels/lf2/stat-count.mjs, the same
 *         maths IxStat renders with) must be a number the beat's own narration says, and so must the secondary figure. Born from the Rival Lines opening card,
 *         whose approval still showed 45.2% (frame 45 of a count-up to 45.6%) under a script that says "Forty-five point six percent".
 *
 * Known limits: it compares the SETTLED text with the script, not the frames on the way there (a counted figure shows a lower number until it settles; the stills
 * workflow renders that timeline for the eye). It does not know when the narrator says the figure, so it cannot tell that the card settles after the words. It
 * reads only ixstat scenes; a figure in any other scene type (ixdots labels, thumbnails, callouts) is not covered.
 */
import { statSettles } from "../src/skills/remotion-render/channels/lf2/stat-count.mjs";
import { toUnits } from "./gate-opening.mjs";

const words = (s) => String(s).toLowerCase().replace(/(\d),(\d)/g, "$1$2").replace(/%/g, " percent ").replace(/[^a-z0-9.'\s-]/g, " ").replace(/-/g, " ").replace(/\.(?!\d)/g, " ").split(/\s+/).filter(Boolean);
const spokenNumbers = (vo) => new Set(toUnits(words(vo)).filter((u) => /^\d+(\.\d+)?$/.test(u)));
const num = (text) => String(Number(String(text).replace(/[^0-9.]/g, "")));

export function checkStatConsistency(episode) {
  const out = [];
  for (const b of episode.beats) {
    if (b.scene?.type !== "ixstat") continue;
    const spoken = spokenNumbers(b.vo), settle = statSettles(b.scene);
    const figures = [{ role: "main", text: settle.text }];
    if (b.scene.sub?.value != null) figures.push({ role: "secondary", text: String(b.scene.sub.value) });
    for (const f of figures) {
      const n = num(f.text);
      out.push({ beat: b.id, role: f.role, displayed: f.text, number: n, spoken: [...spoken], settle_frame: f.role === "main" ? settle.frame : null, ok: spoken.has(n) });
    }
  }
  return out;
}

if (process.argv[1] && process.argv[1].split("\\").join("/").endsWith("scripts/gate-stat-consistency.mjs")) {
  const i = process.argv.indexOf("--episode"), slug = i > 0 ? process.argv[i + 1] : null;
  if (!slug) { console.error("usage: gate-stat-consistency.mjs --episode <slug>"); process.exit(2); }
  const { EPISODE } = await import(new URL(`../platform/longform/v2/episodes/${slug}.mjs`, import.meta.url));
  const r = checkStatConsistency(EPISODE);
  if (!r.length) console.log("DIR-06 n/a: no counted-figure (ixstat) scene in this episode");
  for (const x of r) console.log(`DIR-06 ${x.ok ? "pass" : "FAIL"}: beat ${x.beat} ${x.role} figure shows ${x.displayed}${x.settle_frame != null ? ` once settled (frame ${x.settle_frame}, ${(x.settle_frame / 30).toFixed(2)} s)` : ""}; narration says ${x.spoken.join(", ") || "no number"}`);
  process.exit(r.some((x) => !x.ok) ? 1 : 0);
}
