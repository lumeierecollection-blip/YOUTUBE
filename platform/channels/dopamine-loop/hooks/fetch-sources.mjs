// Fetches the PubMed records the Dopamine Loop hook remakes are written from, so every quoted excerpt can be checked against the real abstract.
// Usage: node fetch-sources.mjs <outDir>
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = process.argv[2] || "sources";
mkdirSync(out, { recursive: true });
const E = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
const get = async (u) => { for (let i = 1; i <= 4; i++) { const r = await fetch(u); if (r.ok) return r.text(); await new Promise((s) => setTimeout(s, 1500 * i)); } throw new Error(`fetch failed: ${u}`); };
const ids = ["24994650", "25535358", "7473022", "21169522", "9054347", "26158958", "1757671"];
const searches = ["Bushman BJ[au] AND catharsis aggression persuasive influence", "Mischkowski D[au] AND Kross E[au] AND aggression", "Bushman BJ[au] AND catharsis punching bag", "Kross E[au] AND Ayduk O[au] AND self-distancing anger"];
for (const term of searches) {
  const j = JSON.parse(await get(`${E}/esearch.fcgi?db=pubmed&retmode=json&retmax=5&term=${encodeURIComponent(term)}`));
  writeFileSync(join(out, `search-${searches.indexOf(term)}.json`), JSON.stringify(j, null, 2));
  for (const id of j.esearchresult?.idlist || []) if (!ids.includes(id)) ids.push(id);
}
for (const id of ids) {
  writeFileSync(join(out, `${id}.txt`), await get(`${E}/efetch.fcgi?db=pubmed&id=${id}&retmode=text&rettype=abstract`));
  writeFileSync(join(out, `${id}.xml`), await get(`${E}/efetch.fcgi?db=pubmed&id=${id}&retmode=xml`));
  await new Promise((s) => setTimeout(s, 400));
}
console.log(`fetched ${ids.length} records: ${ids.join(", ")}`);
