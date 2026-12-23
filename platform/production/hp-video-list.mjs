#!/usr/bin/env node
/**
 * Read-only list of every upload on slot 01 (Hidden Past): video id, title, privacy, publishAt (scheduled public time, if any),
 * published date and duration. Uploads and changes nothing; no secret value is printed or written.
 * Usage: node platform/production/hp-video-list.mjs OUT.json
 */
import { writeFileSync } from "node:fs";
import { accessToken, ytGet } from "../../scripts/autopilot/deliver.mjs";

const tok = await accessToken("01");
const ch = (await ytGet("channels?part=id,snippet,contentDetails,statistics&mine=true", tok)).items?.[0];
if (!ch) throw new Error("slot 01 login reaches no channel");
const up = ch.contentDetails.relatedPlaylists.uploads;
const ids = [];
let page = "";
do {
  const pl = await ytGet(`playlistItems?part=contentDetails&maxResults=50&playlistId=${up}${page ? `&pageToken=${page}` : ""}`, tok);
  for (const it of pl.items || []) ids.push(it.contentDetails.videoId);
  page = pl.nextPageToken || "";
} while (page);
const videos = [];
for (let i = 0; i < ids.length; i += 50) {
  const v = await ytGet(`videos?part=snippet,status,contentDetails&id=${ids.slice(i, i + 50).join(",")}`, tok);
  for (const x of v.items || []) videos.push({ id: x.id, title: x.snippet.title, privacy: x.status.privacyStatus, publish_at: x.status.publishAt || null, published: x.snippet.publishedAt, duration: x.contentDetails.duration });
}
videos.sort((a, b) => String(b.published).localeCompare(String(a.published)));
writeFileSync(process.argv[2] || "hp-videos.json", JSON.stringify({ checked_at: new Date().toISOString(), channel_id: ch.id, channel_title: ch.snippet.title, public_count: Number(ch.statistics?.videoCount ?? 0), videos }, null, 2));
console.log(`${ch.snippet.title} (${ch.id}): ${videos.length} uploads`);
for (const v of videos) console.log([v.published?.slice(0, 10), v.privacy, v.publish_at || "-", v.duration, v.title].join(" | "));
