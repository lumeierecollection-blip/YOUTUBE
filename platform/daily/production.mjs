#!/usr/bin/env node
/**
 * The contract every daily production follows, whichever channel renders it. One folder per production:
 *   <data>/productions/<ID>/record.json        ID = <CHANNEL>-<YYYYMMDD>-<cycle>
 * Commands (data = a checkout of branch daily/data):
 *   node platform/daily/production.mjs new <data> <CHANNEL> <YYYYMMDD> <1|2>      creates the record once; running it again changes nothing
 *   node platform/daily/production.mjs topic <data> <ID> "<topic>"                refuses a topic the channel has already done
 *   node platform/daily/production.mjs done <data> <ID> <stage>                   marks a stage, only after every earlier one
 *   node platform/daily/production.mjs gate <data> <ID>                           reads record.scores and record.critical, sets ready or incomplete
 *   node platform/daily/production.mjs next <data> <ID>                           prints the first stage not done (resume point)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const CHANNELS = JSON.parse(readFileSync(new URL("./channels.json", import.meta.url)));
export const STAGES = ["lessons", "analytics", "topic", "research", "script", "assessment", "scene-plan", "assets", "narration", "sound", "render", "qa", "record"];
export const CATEGORIES = ["first-second hook", "specificity", "accuracy", "clarity", "visual relevance", "variety", "camera", "narration", "sound", "pacing", "payoff"];
export const PASS = 85, FLOOR = 70;

export function productionId(channel, date, cycle) {
  if (!CHANNELS[channel]) throw new Error(`unknown channel ${channel}`);
  if (!/^\d{8}$/.test(date)) throw new Error("date must be YYYYMMDD");
  if (![1, 2].includes(Number(cycle))) throw new Error("cycle must be 1 or 2");
  return `${channel}-${date}-${Number(cycle)}`;
}

const STOP = new Set("a an and are as at be but by did do does for from had has have how in is it its of on or so than that the their this to was were what when which who why will with you your".split(" "));
const words = (s) => new Set(String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g)?.filter((w) => !STOP.has(w)).map((w) => w.replace(/s$/, "")) || []);
/** The earlier topic this one repeats (at least 60% of the shorter one's meaningful words are shared), or null. */
export function repeats(topic, earlier) {
  const a = words(topic);
  for (const t of earlier) {
    const b = words(t), n = Math.min(a.size, b.size);
    if (n && [...a].filter((w) => b.has(w)).length / n >= 0.6) return t;
  }
  return null;
}

/** Quality gate: every category scored 0-100, average at least PASS, none under FLOOR, no critical failure. */
export function gate(scores = {}, critical = []) {
  const missing = CATEGORIES.filter((c) => !Number.isFinite(scores[c]) || scores[c] < 0 || scores[c] > 100);
  if (missing.length) return { pass: false, score: null, reasons: [`not scored: ${missing.join(", ")}`] };
  const score = Math.round(CATEGORIES.reduce((s, c) => s + scores[c], 0) / CATEGORIES.length);
  const reasons = [];
  if (score < PASS) reasons.push(`average ${score} is under ${PASS}`);
  for (const c of CATEGORIES) if (scores[c] < FLOOR) reasons.push(`${c} ${scores[c]} is under ${FLOOR}`);
  reasons.push(...critical.map((c) => `critical: ${c}`));
  return { pass: !reasons.length, score, reasons };
}

const path = (data, id) => join(data, "productions", id, "record.json");
export const load = (data, id) => JSON.parse(readFileSync(path(data, id)));
const save = (data, r) => { mkdirSync(join(data, "productions", r.id), { recursive: true }); writeFileSync(path(data, r.id), JSON.stringify(r, null, 2) + "\n"); return r; };

export function create(data, channel, date, cycle) {
  const id = productionId(channel, date, cycle);
  if (existsSync(path(data, id))) return load(data, id);
  return save(data, { id, channel, date, cycle: Number(cycle), status: "in-progress", done: [], topic: null, sources: [], assets: [], scores: {}, critical: [], notes: [] });
}

export function topicsOf(data, channel, except) {
  const dir = join(data, "productions");
  if (!existsSync(dir)) return [];
  const done = readdirSync(dir).filter((id) => id.startsWith(`${channel}-`) && id !== except).map((id) => load(data, id).topic).filter(Boolean);
  const seed = join(data, "topics", `${channel}.txt`); // topics used before this system existed, one a line
  return [...done, ...(existsSync(seed) ? readFileSync(seed, "utf8").split("\n").filter(Boolean) : [])];
}

export function setTopic(data, id, topic) {
  const r = load(data, id);
  const hit = repeats(topic, topicsOf(data, r.channel, id));
  if (hit) throw new Error(`repeats an earlier topic: ${hit}`);
  r.topic = topic;
  return save(data, r);
}

export const nextStage = (r) => STAGES.find((s) => !r.done.includes(s)) || null;

export function markDone(data, id, stage) {
  const r = load(data, id);
  if (r.done.includes(stage)) return r;
  if (stage !== nextStage(r)) throw new Error(`cannot mark ${stage}: ${nextStage(r)} comes first`);
  if (stage === "topic" && !r.topic) throw new Error("no topic set");
  r.done.push(stage);
  return save(data, r);
}

/** ready only when every stage before "record" ran and the gate passes. A deadline never changes this. */
export function judge(data, id) {
  const r = load(data, id), g = gate(r.scores, r.critical);
  const unfinished = STAGES.slice(0, -1).filter((s) => !r.done.includes(s));
  r.gate = g;
  r.status = g.pass && !unfinished.length ? "ready" : "incomplete";
  if (unfinished.length) r.gate = { ...g, pass: false, reasons: [...g.reasons, `stages not done: ${unfinished.join(", ")}`] };
  return save(data, r);
}

if (process.argv[1]?.endsWith("production.mjs")) {
  const [cmd, data, a, b, c] = process.argv.slice(2);
  try {
    if (cmd === "new") console.log(create(data, a, b, c).id);
    else if (cmd === "topic") console.log(setTopic(data, a, b).topic);
    else if (cmd === "done") console.log(nextStage(markDone(data, a, b)) || "all done");
    else if (cmd === "gate") { const r = judge(data, a); console.log(r.status, r.gate.reasons.join(" | ")); if (r.status !== "ready") process.exit(2); }
    else if (cmd === "next") console.log(nextStage(load(data, a)) || "all done");
    else throw new Error("commands: new, topic, done, gate, next");
  } catch (e) { console.error(e.message); process.exit(1); }
}
