// Style selection at channel, video and scene level. Never falls back silently: an unknown or unrenderable style
// throws, and a style that conflicts with a channel's editorial rules is returned with a warning that the
// caller must record in the production manifest.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const J = (f) => JSON.parse(readFileSync(join(here, f), "utf8"));
export const catalogue = () => J("catalogue.json").styles;
export const policy = () => J("channel-policy.json").channels;
export const registry = () => JSON.parse(readFileSync(join(here, "../../config/channel-registry.json"), "utf8"));

export function getStyle(id) {
  const s = catalogue().find((x) => x.id === id);
  if (!s) throw new Error(`style "${id}" is not in platform/styles/catalogue.json (indexed-but-unrenderable styles are excluded on purpose)`);
  return s;
}

/** Assess one style for one channel: { style, level: 'ok'|'preferred'|'warn', warnings[] }. Throws on a block or an unknown channel. */
export function assess(channelKey, styleId) {
  const reg = registry().channels.find((c) => c.key === channelKey);
  if (!reg) throw new Error(`no channel "${channelKey}" in config/channel-registry.json`);
  const rule = policy()[channelKey];
  if (!rule) throw new Error(`channel "${channelKey}" has no entry in platform/styles/channel-policy.json`);
  const style = getStyle(styleId);
  if (rule.block.includes(style.family)) throw new Error(`style "${styleId}" (${style.family}) is blocked for ${channelKey}: ${rule.warn_reason}`);
  const warnings = [];
  if (rule.warn.includes(style.family)) warnings.push(`CONFLICT ${channelKey} x ${styleId} (${style.family}): ${rule.warn_reason}`);
  if (rule.photo_motion_forbidden && style.capabilities.camera) warnings.push(`${styleId} has camera motion; ${channelKey} photos must never move`);
  return { style, level: warnings.length ? "warn" : rule.prefer.includes(style.family) ? "preferred" : "ok", warnings };
}

/** Resolve the style for one scene. Precedence: scene, then video, then channel default. Records which level supplied it. */
export function resolve({ channel, scene = null, video = null, channelDefault = null }) {
  const hit = [["scene", scene], ["video", video], ["channel", channelDefault]].find(([, id]) => id);
  if (!hit) throw new Error(`no style given for ${channel}: pass a scene, video or channel-default style id (there is no implicit default)`);
  return { channel, chosen_by: hit[0], ...assess(channel, hit[1]) };
}
