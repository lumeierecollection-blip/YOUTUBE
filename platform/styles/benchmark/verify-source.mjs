// Fetches the cited article and checks every phrase the script relies on actually appears in it. Fails the job otherwise.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const [planFile, out] = process.argv.slice(2);
const plan = JSON.parse(readFileSync(planFile, "utf8"));
const title = decodeURIComponent(new URL(plan.source.url).pathname.split("/").pop());
const api = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(title)}`;
const res = await fetch(api, { headers: { "User-Agent": "youtube-pipeline-style-benchmark/1.0 (research; contact via repo)" } });
if (!res.ok) throw new Error(`source fetch failed: HTTP ${res.status}`);
const page = Object.values((await res.json()).query.pages)[0];
const text = page.extract || "";
if (text.length < 500) throw new Error(`source article "${title}" came back with ${text.length} characters`);
const found = plan.musts.map((m) => ({ phrase: m, found: text.toLowerCase().includes(m.toLowerCase()), context: (() => { const i = text.toLowerCase().indexOf(m.toLowerCase()); return i < 0 ? null : text.slice(Math.max(0, i - 80), i + m.length + 80).replace(/\s+/g, " "); })() }));
const manifest = { url: plan.source.url, api, fetched_at: new Date().toISOString(), characters: text.length, sha256: createHash("sha256").update(text).digest("hex"), claims: found };
writeFileSync(out, JSON.stringify(manifest, null, 2));
const missing = found.filter((f) => !f.found).map((f) => f.phrase);
if (missing.length) throw new Error(`script relies on phrases that are NOT in the fetched source: ${missing.join(", ")}`);
console.log(`source verified: ${found.length} phrases found in ${text.length} characters`);
