// Copies one fetched Class A Commons photo into the Remotion public folder and writes its ATTRIBUTIONS.json entry from the footage register (author and licence as read from the Commons API).
// usage: node scripts/footage/register-photo.mjs --entry RL-L2-commons --cid "commons:Title.jpg" --id rl2-kubo --claim "what the photo shows, checked by eye"
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const arg = (k) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : undefined; };
const [entryId, cid, id, claim] = ["entry", "cid", "id", "claim"].map(arg);
if (!entryId || !cid || !id || !claim) { console.error("usage: register-photo.mjs --entry <id> --cid <cid> --id <slug> --claim <text>"); process.exit(2); }

const regFile = join(ROOT, "data/rival-lines/footage-register.json");
const reg = JSON.parse(readFileSync(regFile, "utf8"));
const e = reg.entries.find((x) => x.id === entryId);
const c = e?.candidates.find((x) => x.cid === cid);
if (!c) throw new Error(`candidate ${cid} not in ${entryId}`);
if (c.class !== "A") throw new Error(`candidate is class ${c.class}; only class A may ship`);
const stem = `${entryId}-${cid.replace(/[^a-z0-9]+/gi, "_").slice(0, 40)}-0`;
const src = join(ROOT, "channels/rival-lines/assets/footage/A", `${stem}.jpg`);
const pub = join(ROOT, "src/skills/remotion-render/public/lf2/rival-lines");
const file = `${id}.jpg`;
const r = spawnSync("ffmpeg", ["-nostdin", "-y", "-v", "error", "-i", src, "-vf", "scale='min(1600,iw)':'min(1600,ih)':force_original_aspect_ratio=decrease", "-q:v", "3", join(pub, file)], { encoding: "utf8" });
if (r.status !== 0) throw new Error(r.stderr);

const attFile = join(pub, "ATTRIBUTIONS.json");
const att = JSON.parse(readFileSync(attFile, "utf8"));
att[id] = { id, description: c.description, role: "rival-lines correction phase (real match photo)", source: "Wikimedia Commons", source_url: c.url, licence: c.licence, licence_url: c.licence_url,
  author: c.uploader, retrieved: new Date().toISOString().slice(0, 10), claim, authenticity: "authentic", credit_line: `${c.uploader}, ${c.licence}, via Wikimedia Commons`, file };
writeFileSync(attFile, JSON.stringify(att, null, 2) + "\n");
console.log(`${id}: ${file} (${c.licence}, ${c.uploader})`);
