#!/usr/bin/env node
/**
 * Hidden Past long-form "Leopold II and the Congo Free State": research snapshot.
 * Downloads every text source the script may cite into data/longform/hidden-past/leopold/sources/ (one file per source, plus index.json
 * with url, retrieval time, bytes and sha1), so every claim in the script can be checked against the exact text that was read.
 * Primary documents first (Casement 1904, Commission of Enquiry 1905, Berlin General Act 1885, Williams 1890, Morel, Twain 1905);
 * Wikipedia pages are fetched ONLY as pointers to their citations (the hidden-past bible, section 3), never as the sole source.
 * Runs on GitHub Actions (the owner's sandbox cannot reach these hosts). Usage: node platform/longform/v2/leopold/snapshot-sources.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const OUT = join(ROOT, "data/longform/hidden-past/leopold/sources");
mkdirSync(OUT, { recursive: true });
const UA = "HiddenPastResearch/1.0 (documentary fact-checking; one request at a time)";
const WP = (t) => `https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(t)}&action=raw`;
export const SOURCES = [
  // primary documents (public domain)
  ["casement-1904", "https://www.gutenberg.org/cache/epub/50573/pg50573.txt", "Roger Casement, Correspondence and Report from His Majesty's Consul at Boma respecting the Administration of the Independent State of the Congo (1904), Project Gutenberg 50573"],
  ["commission-1905", "https://www.gutenberg.org/cache/epub/79841/pg79841.txt", "The Congo: a report of the Commission of Enquiry appointed by the Congo Free State government (English translation, 1906), Project Gutenberg 79841"],
  ["twain-1905", "https://www.gutenberg.org/cache/epub/62739/pg62739.txt", "Mark Twain, King Leopold's Soliloquy (1905), Project Gutenberg 62739"],
  ["doyle-1909", "https://www.gutenberg.org/cache/epub/37712/pg37712.txt", "Arthur Conan Doyle, The Crime of the Congo (1909), Project Gutenberg 37712"],
  ["berlin-act-1885", "https://en.wikisource.org/w/index.php?title=General_Act_of_the_Berlin_Conference&action=raw", "General Act of the Conference of Berlin, 26 February 1885 (Wikisource transcription)"],
  ["williams-1890", "https://www.blackpast.org/global-african-history/primary-documents-global-african-history/george-washington-williams-open-letter-king-leopold-congo-1890/", "George Washington Williams, An Open Letter to His Serene Majesty Leopold II (18 July 1890), as transcribed by BlackPast"],
  ["frus-1905-116", "https://history.state.gov/historicaldocuments/frus1905/d116", "Foreign Relations of the United States 1905, document 116 (US Office of the Historian)"],
  // scholarly / reference secondary
  ["origins-osu-1885", "https://origins.osu.edu/read/1885-colonial-dream-african-nightmare", "Origins (Ohio State University / Miami University), 1885: A European Colonial Dream and an African Nightmare"],
  ["breac-casement", "https://breac.nd.edu/articles/the-three-lives-of-the-casement-report-its-impact-on-official-reactions-and-popular-opinion-in-belgium/", "Breac (University of Notre Dame), The Three Lives of the Casement Report"],
  // the present: news reports quoting the 2020 letter and the statue removal
  ["npr-2020-regrets", "https://www.npr.org/sections/live-updates-protests-for-racial-justice/2020/06/30/885178095/belgian-king-conveys-deepest-regrets-for-brutal-colonial-past-in-congo", "NPR, 30 June 2020: Belgian King Conveys 'Deepest Regrets' for Brutal Colonial Past in Congo"],
  ["euronews-2020-regrets", "https://www.euronews.com/2020/06/30/belgian-king-expresses-deepest-regret-for-colonial-era-cruelty", "Euronews, 30 June 2020: Belgian king expresses 'deepest regret' for colonial-era cruelty"],
  ["cnn-2020-regrets", "https://amp.cnn.com/cnn/2020/06/30/europe/belgium-drc-leopold-ii-regrets-scli-intl", "CNN, 30 June 2020"],
  // Wikipedia: pointers to citations only
  ...["Congo Free State", "Leopold II of Belgium", "Atrocities in the Congo Free State", "Casement Report", "E. D. Morel", "George Washington Williams", "Congo Reform Association", "Force Publique", "Berlin Conference", "Henry Morton Stanley", "Abir Congo Company", "Alice Seeley Harris", "Belgian Congo", "International Association of the Congo", "King Leopold's Soliloquy", "Roger Casement", "Statues of Leopold II", "Royal Museum for Central Africa", "Crown Domain (Congo Free State)", "Congo Arab war", "Kinshasa", "Sjambok", "Congo River", "Elder Dempster Lines", "Antwerp", "Population decline in the Congo Free State", "Lado Enclave", "Katanga", "Belgium"]
    .map((t) => [`wp-${t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`, WP(t), `Wikipedia: ${t} (pointer to citations, not a fact source)`]),
];
const index = [];
for (const [id, url, title] of SOURCES) {
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(60000) });
    const body = Buffer.from(await r.arrayBuffer());
    if (!r.ok || body.length < 500) throw new Error(`HTTP ${r.status}, ${body.length} bytes`);
    let ext = "txt", keep = body;
    if (!/action=raw|\.txt/.test(url)) {   // web pages: kept as plain text; copyrighted articles (news, scholarly) only as the sentences this episode may quote
      const text = body.toString("utf8").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/\s+/g, " ");
      const PD = /^(frus|williams)/.test(id);
      keep = Buffer.from(PD ? text : text.split(/(?<=[.!?])\s+/).filter((x) => /Leopold|Congo|Philippe|regret|colonial|statue|Casement|Morel|rubber|Stanley|Free State|Tshisekedi/i.test(x) && x.length < 600).slice(0, 60).join("\n"));
      ext = PD ? "txt" : "excerpt.txt";
    }
    writeFileSync(join(OUT, `${id}.${ext}`), keep);
    index.push({ id, title, url, file: `${id}.${ext}`, bytes: keep.length, sha1: createHash("sha1").update(body).digest("hex"), retrieved: new Date().toISOString() });
    console.log("ok", id, body.length);
  } catch (e) { index.push({ id, title, url, error: String(e.message).slice(0, 200), retrieved: new Date().toISOString() }); console.log("FAILED", id, e.message); }
  await new Promise((ok) => setTimeout(ok, 1500));
}
// archive.org full texts of E. D. Morel's books (public domain): found by search, text file of the first match
for (const [id, q] of [["morel-red-rubber-1906", 'title:("red rubber") AND creator:(morel)'], ["morel-leopolds-rule-1904", 'title:("king leopold\'s rule in africa")'], ["morel-affairs-west-africa-1902", 'title:("affairs of west africa") AND creator:(morel)']]) {
  try {
    const s = await (await fetch(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier&fl[]=title&fl[]=year&rows=5&output=json`, { headers: { "User-Agent": UA } })).json();
    const doc = s.response.docs[0]; if (!doc) throw new Error("no match");
    const meta = await (await fetch(`https://archive.org/metadata/${doc.identifier}`, { headers: { "User-Agent": UA } })).json();
    const txt = meta.files.find((f) => f.name.endsWith("_djvu.txt")); if (!txt) throw new Error("no text file");
    const url = `https://archive.org/download/${doc.identifier}/${txt.name}`, body = Buffer.from(await (await fetch(url, { headers: { "User-Agent": UA } })).arrayBuffer());
    writeFileSync(join(OUT, `${id}.txt`), body);
    index.push({ id, title: `${doc.title} (${doc.year || "n.d."}), Internet Archive ${doc.identifier}`, url, file: `${id}.txt`, bytes: body.length, sha1: createHash("sha1").update(body).digest("hex"), retrieved: new Date().toISOString() });
    console.log("ok", id, doc.identifier, body.length);
  } catch (e) { index.push({ id, query: q, error: String(e.message).slice(0, 200) }); console.log("FAILED", id, e.message); }
}
writeFileSync(join(OUT, "index.json"), JSON.stringify(index, null, 1));
console.log(index.filter((x) => !x.error).length, "of", index.length, "sources saved");
