#!/usr/bin/env node
/**
 * Production director: the one place a channel, a format and a style become a production plan.
 *
 * Identity comes from config/channel-registry.json. config/autopilot.json (scheduling, topic pillars, the older numbered
 * slots) is read through the compatibility layer below, matched on the registry's legacy_channel_id, and any disagreement
 * on key or YouTube channel id is an error, not a quiet pick. Nothing here renders or uploads. It validates, plans, records
 * what is blocked and why, and refuses the upload steps unless every upload condition is met.
 *
 *   node platform/production/director.mjs --check-all
 *   node platform/production/director.mjs --channel court-and-spotlight --format vox_explainer --style editorial-collage [--out plan.json]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { assess } from "../styles/select.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const J = (f, d = null) => (existsSync(join(ROOT, f)) ? JSON.parse(readFileSync(join(ROOT, f), "utf8")) : d);

export const UPLOAD_CHANNELS = ["ai-tested", "hidden-past", "rival-lines", "court-and-spotlight"];

/** The registry channel, joined to its legacy autopilot entry when one exists. */
export function resolveChannel(keyOrSlot) {
  const reg = J("config/channel-registry.json"), auto = J("config/autopilot.json", { channels: {} });
  const c = reg.channels.find((x) => x.key === keyOrSlot || (x.legacy_channel_id != null && String(x.legacy_channel_id) === String(keyOrSlot)));
  if (!c) throw new Error(`"${keyOrSlot}" is not one of the ${reg.channels.length} channels in config/channel-registry.json (${reg.channels.map((x) => x.key).join(", ")})`);
  const legacy = c.legacy_channel_id != null ? auto.channels?.[String(c.legacy_channel_id)] ?? null : null;
  if (legacy) {
    if (legacy.key !== c.key) throw new Error(`registry says slot ${c.legacy_channel_id} is "${c.key}" but config/autopilot.json says "${legacy.key}"`);
    if (c.upload?.youtube_channel_id && legacy.youtube_channel_id !== c.upload.youtube_channel_id) throw new Error(`YouTube channel id differs between the registry and config/autopilot.json for ${c.key}`);
  }
  return { ...c, autopilot: legacy, white_motion_graphics_default: reg.white_motion_graphics_default, max_shorts_seconds: reg.max_shorts_seconds };
}

/** Court & Spotlight's three formats are real choices: the caller must name one. */
export function resolveFormat(channel, format) {
  const list = channel.formats || [];
  if (!list.length) throw new Error(`${channel.key} declares no formats in the registry`);
  if (!format) {
    if (list.length > 1) throw new Error(`${channel.key} has ${list.length} formats (${list.join(", ")}); pick one explicitly, there is no default`);
    return list[0];
  }
  if (!list.includes(format)) throw new Error(`${channel.key} has no format "${format}"; registry formats: ${list.join(", ")}`);
  return format;
}

const chan = (key, f) => join("platform/channels", key, f);
const has = (f) => existsSync(join(ROOT, f));

/** The 17 steps, channel select to private upload. `run` names the code that does the step today; null means no executor exists yet. */
export function steps(channel, format, styleId) {
  const k = channel.key, prev = has(chan(k, "preview.mjs"));
  const eng = has("platform/script-engine/channels.mjs");
  return [
    ["channel_select", "config/channel-registry.json", "registry lookup"],
    ["format_select", "platform/production/director.mjs", format ? `format ${format}` : "single format"],
    ["topic_discovery", has("platform/channels/_script-engine/topics.mjs") ? "platform/channels/_script-engine/topics.mjs" : null],
    ["research", eng ? "platform/script-engine" : null],
    ["claim_records", has("platform/contracts/claim-record.schema.json") ? "platform/contracts/claim-record.schema.json" : null],
    ["script_and_gates", eng ? "platform/script-engine/channels.mjs (CHANNEL_RULES)" : null],
    ["scene_plan", has("platform/contracts/scene-plan.schema.json") ? "platform/contracts/scene-plan.schema.json" : null],
    ["style_select", styleId ? "platform/styles/select.mjs" : null],
    ["sound_plan", null],
    ["voice", has("platform/production/index.mjs") ? "platform/production/index.mjs narrate()" : null],
    ["asset_sourcing", has("platform/production/commons.mjs") ? "platform/production/commons.mjs" : null],
    ["render", prev ? chan(k, "preview.mjs") : null],
    ["audio_mix_and_loudness", has("platform/production/mix.mjs") ? "platform/production/mix.mjs" : null],
    ["qa_and_frame_review", has(chan(k, "qa.mjs")) ? chan(k, "qa.mjs") : null],
    ["human_review", "owner approval in chat (never automated)"],
    ["metadata", null],
    ["private_upload", has("platform/production/upload-approved.mjs") ? "platform/production/upload-approved.mjs" : null],
  ].map(([id, run, note], i) => ({ n: i + 1, id, run, note: note || null }));
}

/**
 * Builds the plan. Upload is allowed only when ALL hold: channel is one of the four upload channels, the registry says
 * configured with a YouTube channel id, the caller passed the exact authorisation string, and visibility is private.
 */
export function plan({ channel: keyOrSlot, format = null, style = null, authorizePrivateUpload = null }) {
  const channel = resolveChannel(keyOrSlot), fmt = resolveFormat(channel, format);
  let styleVerdict = null;
  if (style) styleVerdict = assess(channel.key, style);
  const st = steps(channel, fmt, style).map((s) => ({ ...s, status: s.run ? "ready" : "blocked", reason: s.run ? null : `no executor for "${s.id}" for ${channel.key}` }));
  const up = st.find((s) => s.id === "private_upload");
  const why = [];
  if (!UPLOAD_CHANNELS.includes(channel.key)) why.push(`${channel.key} is not an upload channel (uploads: ${UPLOAD_CHANNELS.join(", ")})`);
  if (channel.upload?.status !== "configured" || !channel.upload?.youtube_channel_id) why.push(`registry upload status is "${channel.upload?.status}"`);
  if (authorizePrivateUpload !== `private-upload:${channel.key}`) why.push("no explicit human authorisation (--authorize-private-upload private-upload:<key>)");
  if (why.length) { up.status = "refused"; up.reason = why.join("; "); }
  else if (up.run) up.reason = "authorised for a PRIVATE upload only; public publishing is never done here";
  const blocked = st.filter((s) => s.status !== "ready");
  return {
    channel: channel.key, name: channel.name, legacy_slot: channel.legacy_channel_id, format: fmt,
    style: style ? { id: style, level: styleVerdict.level, warnings: styleVerdict.warnings } : null,
    white_motion_graphics_default: channel.white_motion_graphics_default, max_shorts_seconds: channel.max_shorts_seconds,
    visibility: "private", steps: st, producible: blocked.every((s) => s.id === "private_upload" || s.id === "human_review") && !blocked.some((s) => s.status === "blocked"),
    blocked: blocked.map((s) => `${s.n} ${s.id}: ${s.reason}`),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = Object.fromEntries(process.argv.slice(2).reduce((r, v, i, all) => (v.startsWith("--") && r.push([v.slice(2), v.startsWith("--check") ? true : all[i + 1]]), r), []));
  if (a["check-all"]) {
    const reg = J("config/channel-registry.json");
    for (const c of reg.channels) {
      const out = plan({ channel: c.key, format: c.formats.length > 1 ? c.formats[0] : null });
      console.log(`${c.key.padEnd(20)} formats=${c.formats.join("|").padEnd(48)} blocked steps: ${out.blocked.filter((b) => !/private_upload|human_review/.test(b)).length}`);
    }
  } else {
    const out = plan({ channel: a.channel, format: a.format, style: a.style, authorizePrivateUpload: a["authorize-private-upload"] });
    if (a.out) writeFileSync(a.out, JSON.stringify(out, null, 2));
    console.log(JSON.stringify(out, null, 2));
  }
}
