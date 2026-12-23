#!/usr/bin/env node
// Fetches PubMed records (abstract text + summary) for the Dopamine Loop long-form research, from NCBI E-utilities, on GitHub Actions.
// Usage: node fetch-sources.mjs <request.json> <outDir>. Writes <pmid>.txt (efetch abstract text), index.json (esummary fields + which query found it).
// Read-only: no credentials, no writes anywhere but outDir.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [reqFile, out] = process.argv.slice(2);
const req = JSON.parse(readFileSync(reqFile, "utf8")); mkdirSync(out, { recursive: true });
const E = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url) { for (let i = 1; i <= 5; i++) { const r = await fetch(url, { headers: { "User-Agent": "youtube-automation-research/1.0" } }); if (r.ok) return r.text(); await sleep(1500 * i); } throw new Error("fetch failed " + url); }
const found = new Map(); for (const p of req.pmids || []) found.set(p, "listed");
for (const q of req.queries || []) { await sleep(400); const j = JSON.parse(await get(`${E}esearch.fcgi?db=pubmed&retmode=json&retmax=4&term=${encodeURIComponent(q)}`)); for (const id of j.esearchresult?.idlist || []) if (!found.has(id)) found.set(id, `query: ${q}`); console.log(q, "->", (j.esearchresult?.idlist || []).join(",")); }
const index = [];
for (const [pmid, why] of found) {
  await sleep(400);
  const txt = await get(`${E}efetch.fcgi?db=pubmed&id=${pmid}&retmode=text&rettype=abstract`);
  writeFileSync(join(out, `${pmid}.txt`), txt);
  await sleep(400);
  const s = JSON.parse(await get(`${E}esummary.fcgi?db=pubmed&retmode=json&id=${pmid}`)).result?.[pmid] || {};
  const pmc = (s.articleids || []).find((a) => a.idtype === "pmc")?.value || null, doi = (s.articleids || []).find((a) => a.idtype === "doi")?.value || null;
  index.push({ pmid, why, title: s.title, authors: (s.authors || []).map((a) => a.name).join(", "), journal: s.fulljournalname || s.source, pubdate: s.pubdate, doi, pmc, pubtype: s.pubtype, url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`, efetch: `${E}efetch.fcgi?db=pubmed&id=${pmid}&retmode=text&rettype=abstract` });
  console.log(pmid, s.title);
}
writeFileSync(join(out, "index.json"), JSON.stringify({ fetched: new Date().toISOString(), records: index }, null, 1));
