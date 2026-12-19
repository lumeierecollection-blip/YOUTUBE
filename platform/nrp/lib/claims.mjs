// Claim gate: fetch every source, normalise the text, and require each claim's exact phrases to be present.
// Nothing renders when a phrase is missing. Writes the fetched excerpts next to the report as evidence.
// A source marked soft may be blocked from the runner (some publishers refuse CI addresses). Its claims are then reported as
// unverified in the gate report instead of failing the run; the channel's docs must say so.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const norm = (s) => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
const UA = { "User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)" };

export async function fetchSource(url) {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  const body = await r.text();
  if (url.includes("w/api.php")) {
    const j = JSON.parse(body);
    return norm(Object.values(j.query.pages)[0].extract || "");
  }
  return norm(body);
}

export async function verifyClaims({ sources, claims, outFile }) {
  const texts = {}, unreachable = {};
  for (const [k, s] of Object.entries(sources)) {
    try { texts[k] = await fetchSource(s.url); }
    catch (e) { if (!s.soft) throw e; texts[k] = null; unreachable[k] = String(e.message); }
  }
  const rows = [];
  for (const c of claims) {
    for (const m of c.musts) {
      const hay = texts[m.from];
      if (hay === null) { rows.push({ claim_id: c.claim_id, source: m.from, phrase: m.text, found: null, context: "source unreachable from the runner, not verified by this gate" }); continue; }
      const at = hay.indexOf(m.text.replace(/\s+/g, " "));
      rows.push({ claim_id: c.claim_id, source: m.from, phrase: m.text, found: at >= 0, context: at >= 0 ? hay.slice(Math.max(0, at - 60), at + m.text.length + 60) : null });
    }
  }
  const missing = rows.filter((r) => r.found === false);
  const unverified = rows.filter((r) => r.found === null).length;
  const report = { checked_at: new Date().toISOString(), sources: Object.fromEntries(Object.entries(sources).map(([k, s]) => [k, { url: s.url, chars: texts[k] ? texts[k].length : 0, unreachable: unreachable[k] || null }])), rows, missing: missing.length, unverified };
  if (outFile) { mkdirSync(dirname(outFile), { recursive: true }); writeFileSync(outFile, JSON.stringify(report, null, 2)); }
  if (missing.length) throw new Error("claim gate failed, phrases not found in source: " + missing.map((m) => `${m.claim_id}: ${m.phrase}`).join(" | "));
  return report;
}
