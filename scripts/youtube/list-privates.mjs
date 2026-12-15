#!/usr/bin/env node
/**
 * READ-ONLY inventory of every PRIVATE video on every upload slot (owner request 2026-12-15:
 * "delete everything in the privates" — this script only produces the list the owner confirms
 * before any deletion; it never deletes, never edits, never uploads).
 *
 * For each slot NN in 01..60 with CHNN_CLIENT_ID / CHNN_CLIENT_SECRET / CHNN_REFRESH_TOKEN set:
 *   token refresh -> channels?mine=true -> uploads playlist -> videos.list(status,snippet,contentDetails)
 * Slots that resolve to the same channel are listed once. A private video that carries
 * status.publishAt is a SCHEDULED auto-publish (the pipeline's "private first, public later"),
 * and is flagged as such, because deleting it also cancels that publish.
 *
 * Re-run 2026-12-15 after yt-privates-delete run 49433798117, to confirm the deletions.
 * Output: privates.json + PRIVATES.md in the cwd. Tokens are never printed.
 */
import { writeFileSync } from "node:fs";

const YT = "https://www.googleapis.com/youtube/v3/";
const slots = Array.from({ length: 60 }, (_, i) => String(i + 1).padStart(2, "0"));
const seen = new Map(); // channelId -> { slots, title }
const slotStatus = [];
const rows = [];

async function token(n) {
  const id = process.env[`CH${n}_CLIENT_ID`], secret = process.env[`CH${n}_CLIENT_SECRET`], refresh = process.env[`CH${n}_REFRESH_TOKEN`];
  if (!id || !secret || !refresh) return { skip: "no secrets" };
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: "refresh_token" }),
  });
  const j = await r.json().catch(() => ({}));
  return j.access_token ? { tok: j.access_token } : { skip: j.error || `http ${r.status}` };
}
async function get(path, tok) {
  const r = await fetch(YT + path, { headers: { Authorization: `Bearer ${tok}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${path.split("?")[0]} ${r.status}: ${j.error?.message || ""}`);
  return j;
}

for (const n of slots) {
  const t = await token(n);
  if (t.skip) { if (t.skip !== "no secrets") slotStatus.push({ slot: n, status: t.skip }); continue; }
  try {
    const me = await get("channels?part=snippet,contentDetails&mine=true", t.tok);
    const ch = me.items?.[0];
    if (!ch) { slotStatus.push({ slot: n, status: "token has no channel" }); continue; }
    if (seen.has(ch.id)) { seen.get(ch.id).slots.push(n); slotStatus.push({ slot: n, status: `same channel as slot ${seen.get(ch.id).slots[0]}`, channel: ch.snippet.title }); continue; }
    seen.set(ch.id, { slots: [n], title: ch.snippet.title });
    const ids = []; let page = "";
    do {
      const p = await get(`playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}${page}`, t.tok);
      for (const i of p.items || []) ids.push(i.contentDetails.videoId);
      page = p.nextPageToken ? `&pageToken=${p.nextPageToken}` : "";
    } while (page);
    let priv = 0;
    for (let i = 0; i < ids.length; i += 50) {
      const v = await get(`videos?part=snippet,status,contentDetails&id=${ids.slice(i, i + 50).join(",")}`, t.tok);
      for (const x of v.items || []) {
        if (x.status.privacyStatus !== "private") continue;
        priv++;
        rows.push({
          slot: n, channel: ch.snippet.title, channel_id: ch.id, video_id: x.id, title: x.snippet.title,
          uploaded: x.snippet.publishedAt, duration: x.contentDetails.duration,
          scheduled_publish_at: x.status.publishAt || null, upload_status: x.status.uploadStatus,
        });
      }
    }
    slotStatus.push({ slot: n, status: "ok", channel: ch.snippet.title, uploads: ids.length, private: priv });
  } catch (e) {
    slotStatus.push({ slot: n, status: `error: ${e.message}` });
  }
}

rows.sort((a, b) => a.channel.localeCompare(b.channel) || b.uploaded.localeCompare(a.uploaded));
writeFileSync("privates.json", JSON.stringify({ generated_at: new Date().toISOString(), slots: slotStatus, private_videos: rows }, null, 2));
const esc = (s) => String(s).replace(/\|/g, "\\|");
const md = [
  `# Private videos on every upload slot (${new Date().toISOString().slice(0, 16)} UTC)`, "",
  `Read-only inventory. ${rows.length} private videos; ${rows.filter((r) => r.scheduled_publish_at).length} of them are SCHEDULED to go public (deleting those cancels the publish).`, "",
  "## Slots", "", "| slot | status | channel | uploads | private |", "|---|---|---|---|---|",
  ...slotStatus.map((s) => `| ${s.slot} | ${esc(s.status)} | ${esc(s.channel || "")} | ${s.uploads ?? ""} | ${s.private ?? ""} |`), "",
  "## Private videos", "", "| slot | channel | video | uploaded | duration | scheduled public | title |", "|---|---|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.slot} | ${esc(r.channel)} | https://youtu.be/${r.video_id} | ${r.uploaded.slice(0, 16)} | ${r.duration} | ${r.scheduled_publish_at || "no"} | ${esc(r.title)} |`),
].join("\n");
writeFileSync("PRIVATES.md", md + "\n");
console.log(md);
