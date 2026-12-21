#!/usr/bin/env node
/**
 * Read-only channel inventory: for every CHANNEL_NN slot whose three OAuth secrets are configured, ask YouTube which
 * channel the login reaches, its title and handle, and how many videos it has (public count from statistics, and every
 * upload including private ones from the uploads playlist). Uploads and changes nothing; no secret value is printed or written.
 * Usage: node platform/production/channel-inventory.mjs OUT.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../scripts/autopilot/lib.mjs";
import { accessToken, ytGet } from "../../scripts/autopilot/deliver.mjs";

const PARTS = ["CLIENT_ID", "CLIENT_SECRET", "REFRESH_TOKEN"];
const slots = [...new Set(Object.keys(process.env).filter((k) => process.env[k]).map((k) => (k.match(/^CHANNEL_(\d{2})_(CLIENT_ID|CLIENT_SECRET|REFRESH_TOKEN)$/) || [])[1]).filter(Boolean))].sort();
const J = (f) => { try { return JSON.parse(readFileSync(join(ROOT, f), "utf8")); } catch { return {}; } };
const reg = J("config/channel-registry.json"), auto = J("config/autopilot.json"), legacy = J("config/channels.json");
const regList = reg.channels || [];
const legacyList = Array.isArray(legacy) ? legacy : legacy.channels || [];
const rows = [];
for (const s of slots) {
  const n = Number(s);
  const r = regList.find((x) => x.upload?.secret_prefix === `CHANNEL_${s}`);
  const row = { slot: s, registry_key: r?.key || null, config_names: legacyList.filter((c) => c.id === n).map((c) => c.channel_name), autopilot_name: auto.channels?.[String(n)]?.name || null,
    configured: PARTS.every((p) => process.env[`CHANNEL_${s}_${p}`]) };
  if (!row.configured) { row.reason = "incomplete secrets"; rows.push(row); continue; }
  try {
    const tok = await accessToken(s);
    const ch = (await ytGet("channels?part=id,snippet,statistics,contentDetails,status&mine=true", tok)).items?.[0];
    if (!ch) { row.reason = "login reaches no channel"; rows.push(row); continue; }
    row.channel_id = ch.id; row.title = ch.snippet?.title ?? null; row.custom_url = ch.snippet?.customUrl ?? null; row.description_chars = (ch.snippet?.description || "").length;
    row.public_videos = Number(ch.statistics?.videoCount ?? 0); row.subscribers = ch.statistics?.hiddenSubscriberCount ? "hidden" : Number(ch.statistics?.subscriberCount ?? 0);
    row.privacy = ch.status?.privacyStatus ?? null; row.created = ch.snippet?.publishedAt ?? null;
    const up = ch.contentDetails?.relatedPlaylists?.uploads;
    if (up) {
      const pl = await ytGet(`playlistItems?part=status&maxResults=50&playlistId=${up}`, tok);
      row.all_uploads = pl.pageInfo?.totalResults ?? null;
      row.uploads_by_privacy = (pl.items || []).reduce((a, it) => { const k = it.status?.privacyStatus || "?"; a[k] = (a[k] || 0) + 1; return a; }, {});
    }
    row.reason = "ok";
  } catch (e) { row.reason = `failed: ${String(e.message).replace(/[A-Za-z0-9_\-.]{30,}/g, "[redacted]")}`; }
  rows.push(row);
}
writeFileSync(process.argv[2] || "inventory.json", JSON.stringify({ checked_at: new Date().toISOString(), slots: rows }, null, 2));
for (const r of rows) console.log([r.slot, r.title ?? "-", r.custom_url ?? "-", `public ${r.public_videos ?? "-"}`, `all ${r.all_uploads ?? "-"}`, r.reason].join(" | "));
