#!/usr/bin/env node
/**
 * Reference discipline for Hidden Past and Rival Lines long-form work (CHECK-REGISTER.md DIR-01 to DIR-03).
 *
 *   node scripts/gate-reference-discipline.mjs
 *
 * The designated reference channels are the ones docs/longform/REFERENCES.md lists for each of our channels. That file is the owner's record,
 * so this gate reads it and never keeps a second list.
 *
 * DIR-01  Every episode file of a covered channel that names a structure reference ("CLONE of X,", "Structure reference (...): X,",
 *         "owner-approved reference (X,") names a designated channel, or is listed in config/reference-exceptions.json.
 * DIR-02  Hidden Past carries one identity block in channels.json, channel-registry.json, longform-formats.json and longform-v2.json, all equal,
 *         naming the designated reference channel from REFERENCES.md.
 * DIR-03  In config/longform-formats.json every reference is marked `designated`, and the mark agrees with REFERENCES.md.
 *
 * Known limit: it reads the episode's comments and SOURCES text for a reference name. A reference copied without being named there is not seen.
 * Exceptions are recorded, not approved: an entry with approved_by_owner false is reported on every run until the owner decides.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const COVERED = { "hidden-past": "Hidden Past", "rival-lines": "Rival Lines" };
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");

export function designatedFromReferences(md) {
  const out = {};
  for (const line of md.split(/\r?\n/)) {
    const c = line.split("|").map((x) => x.trim());
    if (c.length > 4 && c[1] && c[2] && /^[\w-]{11}$/.test(c[3])) (out[c[1]] ||= new Set()).add(c[2]);
  }
  return out;
}

export function referencesNamedIn(text) {
  const re = /(?:clone of|structure reference \([^)]*\):|owner-approved reference \()\s*([^,"\n(]+?)\s*[,(]/gi;
  const names = new Set();
  for (const m of text.matchAll(re)) names.add(m[1].trim());
  return [...names];
}

export function checkEpisodes(episodes, designated, exceptions = []) {
  const problems = [], excepted = [];
  for (const { file, text } of episodes) {
    const base = file.split(/[\\/]/).pop();
    const key = Object.keys(COVERED).find((k) => base.startsWith(k));
    if (!key) continue;
    const allowed = [...(designated[COVERED[key]] || [])];
    const ok = new Set(allowed.map(norm));
    for (const name of referencesNamedIn(text)) {
      if (ok.has(norm(name))) continue;
      const ex = exceptions.find((e) => e.episode === base && norm(e.reference_channel) === norm(name));
      if (ex) excepted.push({ episode: base, reference: name, approved_by_owner: !!ex.approved_by_owner, note: ex.note });
      else problems.push(`DIR-01 ${base}: names "${name}" as a reference; designated for ${COVERED[key]}: ${allowed.join(", ") || "none"}. Use a designated reference, or record the owner's approval in config/reference-exceptions.json.`);
    }
  }
  return { problems, excepted };
}

export function checkIdentity(configs, designated) {
  const problems = [], want = [...(designated["Hidden Past"] || [])];
  const blocks = {
    "channels.json": configs.channels.find((c) => c.channel_name === "Hidden Past")?.identity,
    "channel-registry.json": configs.registry.channels.find((c) => c.key === "hidden-past")?.identity,
    "longform-formats.json": configs.formats.channels["hidden-past"]?.identity,
    "longform-v2.json": configs.v2["hidden-past"]?.identity,
  };
  const ref = JSON.stringify(Object.values(blocks)[0] ?? null);
  for (const [name, b] of Object.entries(blocks)) {
    if (!b) problems.push(`DIR-02 ${name}: no identity block for Hidden Past`);
    else if (JSON.stringify(b) !== ref) problems.push(`DIR-02 ${name}: identity block differs from channels.json`);
    else if (!want.some((w) => norm(w) === norm(b.designated_reference_channel))) problems.push(`DIR-02 ${name}: designated_reference_channel "${b.designated_reference_channel}" is not in docs/longform/REFERENCES.md (${want.join(", ")})`);
  }
  for (const [chKey, label] of Object.entries(COVERED)) {
    const ok = new Set([...(designated[label] || [])].map(norm));
    for (const r of configs.formats.channels[chKey]?.references || []) {
      if (typeof r.designated !== "boolean") problems.push(`DIR-03 longform-formats.json ${chKey}: reference "${r.channel}" has no designated true/false mark`);
      else if (r.designated !== ok.has(norm(r.channel))) problems.push(`DIR-03 longform-formats.json ${chKey}: reference "${r.channel}" is marked designated=${r.designated} but docs/longform/REFERENCES.md says ${ok.has(norm(r.channel))}`);
    }
  }
  return problems;
}

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));

export function runAll(root = ".") {
  const designated = designatedFromReferences(readFileSync(join(root, "docs/longform/REFERENCES.md"), "utf8"));
  const dir = join(root, "platform/longform/v2/episodes");
  const episodes = readdirSync(dir).filter((f) => f.endsWith(".mjs")).map((f) => ({ file: f, text: readFileSync(join(dir, f), "utf8") }));
  const exFile = join(root, "config/reference-exceptions.json");
  const exceptions = existsSync(exFile) ? readJson(exFile).exceptions || [] : [];
  const channelsJson = readJson(join(root, "config/channels.json"));
  const configs = {
    channels: Array.isArray(channelsJson) ? channelsJson : channelsJson.channels,
    registry: readJson(join(root, "config/channel-registry.json")),
    formats: readJson(join(root, "config/longform-formats.json")),
    v2: readJson(join(root, "config/longform-v2.json")),
  };
  const e = checkEpisodes(episodes, designated, exceptions);
  return { designated, problems: [...e.problems, ...checkIdentity(configs, designated)], excepted: e.excepted };
}

if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("scripts/gate-reference-discipline.mjs")) {
  const r = runAll();
  for (const k of ["Hidden Past", "Rival Lines"]) console.log(`designated for ${k}: ${[...(r.designated[k] || [])].join(", ") || "none"}`);
  for (const x of r.excepted) console.log(`recorded exception (${x.approved_by_owner ? "owner approved" : "NOT approved by owner"}): ${x.episode} uses ${x.reference}`);
  for (const p of r.problems) console.error(p);
  console.log(r.problems.length ? `${r.problems.length} problem(s)` : "ok");
  process.exit(r.problems.length ? 1 : 0);
}
