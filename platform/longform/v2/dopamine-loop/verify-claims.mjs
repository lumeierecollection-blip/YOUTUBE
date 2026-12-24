#!/usr/bin/env node
// Gate for a Dopamine Loop long-form script, run on GitHub before anything is voiced:
//  1. every research claim's excerpt must appear in the PubMed abstract fetched on this run (whitespace-normalised; "..." splits parts)
//  2. every beat that names research must list claims; every source must be used
//  3. the opening must not start with the openings the owner banned (brief, 23 Dec 2026)
// Writes <out>/claims-check.json and <out>/SOURCES.md (the source register). Exits 1 on any failure.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [slug, out] = process.argv.slice(2);
const mod = await import(`../episodes/${slug}.mjs`), ep = mod.EPISODE, SRC = mod.SOURCES;
mkdirSync(out, { recursive: true });
const norm = (x) => String(x).replace(/\s+/g, " ").replace(/[\u2010-\u2015]/g, "-").trim().toLowerCase();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const abs = {}, problems = [];
for (const [k, s] of Object.entries(SRC)) {
  let txt = null; for (let i = 1; i <= 5 && !txt; i++) { const r = await fetch(s.efetch, { headers: { "User-Agent": "youtube-automation-research/1.0" } }).catch(() => null); if (r?.ok) txt = await r.text(); else await sleep(1500 * i); }
  if (!txt) { problems.push(`could not fetch ${k} (${s.pmid})`); continue; }
  abs[k] = norm(txt); writeFileSync(join(out, `abstract-${s.pmid}.txt`), txt); await sleep(400);
}
const BANNED = [/^studies have shown/i, /^research suggests/i, /^psychologists have found/i, /^the human brain is wired to/i, /^today we('| a)re going to talk about/i];
const first = ep.beats[0].vo.trim(); for (const b of BANNED) if (b.test(first)) problems.push(`opening line uses a banned opening: ${first.slice(0, 60)}`);
// the first 30 seconds (about 75 words) must not lead with research language either
// (a Short is only ~75 words long: there the rule covers its first two beats, the experience before the explanation)
const open30 = (ep.format === "short" ? ep.beats.slice(0, 2) : ep.beats).map((b) => b.vo).join(" ").split(/\s+/).slice(0, 75).join(" ");
if (/\b(study|studies|research|researchers|psycholog)/i.test(open30)) problems.push("research language inside the first ~30 seconds");
const used = new Set(), rows = [];
for (const b of ep.beats) {
  for (const k of b.src || []) { used.add(k); if (!SRC[k]) problems.push(`${b.id}: unknown source ${k}`); }
  if ((b.src || []).length && !(b.claims || []).length) problems.push(`${b.id}: names a source but lists no claims`);
  for (const c of b.claims || []) {
    const parts = norm(c.excerpt).split(/\.\.\.|…/).map((x) => x.trim()).filter(Boolean);
    const ok = abs[c.src] && parts.every((p) => abs[c.src].includes(p));
    rows.push({ beat: b.id, src: c.src, status: c.status, ok, excerpt: c.excerpt, note: c.note || "" });
    if (!ok) problems.push(`${b.id}: excerpt not found in ${c.src}: "${c.excerpt.slice(0, 80)}"`);
  }
}
for (const k of Object.keys(SRC)) if (!used.has(k)) problems.push(`source ${k} is never used`);
writeFileSync(join(out, "claims-check.json"), JSON.stringify({ slug, checked: new Date().toISOString(), ok: !problems.length, problems, claims: rows }, null, 1));
const STATUS = { experiment: "experimental finding", correlation: "correlation (no cause shown)", review: "finding of a review", "meta-analysis": "meta-analysis finding", theory: "theory", interpretation: "authors' interpretation", comment: "published comment" };
let md = `# Source register: ${ep.title}\n\nFetched from PubMed on ${new Date().toISOString().slice(0, 10)} by the dl-longform workflow. Each claim's excerpt is copied from the abstract and was matched automatically (\`claims-check.json\`). Only abstracts were read for these claims; nothing here quotes a paywalled full text.\n\n| Key | Source | Design | PubMed | DOI |\n|---|---|---|---|---|\n`;
for (const [k, s] of Object.entries(SRC)) md += `| ${k} | ${s.cite}: *${s.title}* | ${s.design || ""} | [${s.pmid}](${s.url}) | ${s.doi || ""} |\n`;
md += `\n## Claims by beat\n\n| Beat | Source | Kind of evidence | Matched | Excerpt | Note |\n|---|---|---|---|---|---|\n`;
for (const r of rows) md += `| ${r.beat} | ${r.src} | ${STATUS[r.status] || r.status} | ${r.ok ? "yes" : "NO"} | ${r.excerpt.replace(/\|/g, "/")} | ${r.note} |\n`;
const ed = ep.beats.filter((b) => b.editorial || b.cta); if (ed.length) md += `\n## Lines that make no research claim\n\n${ed.map((b) => `- ${b.id}: ${b.editorial || "call to action"}`).join("\n")}\n`;
writeFileSync(join(out, "SOURCES.md"), md);
console.log(problems.length ? "FAILED\n" + problems.join("\n") : `ok: ${rows.length} claims matched across ${Object.keys(SRC).length} sources`);
process.exit(problems.length ? 1 : 0);
