#!/usr/bin/env node
/**
 * Read-only: the most-watched YouTube Shorts of the last N days in Hidden Past's niche (maps, borders, geography, history), US region,
 * through the YouTube Data API search with the slot 01 login. Changes nothing on YouTube; prints and writes public video data only.
 * Usage: node platform/production/hp-niche-trends.mjs OUT.json [days]
 */
import { writeFileSync } from "node:fs";
import { accessToken, ytGet } from "../../scripts/autopilot/deliver.mjs";

const days = Number(process.argv[3] || 7);
const after = new Date(Date.now() - days * 864e5).toISOString();
const QUERIES = ["geography", "borders map", "enclave exclave", "country border", "maps history", "why does this country", "history facts", "weird borders", "map of", "geopolitics"];
const tok = await accessToken("01");
const seen = new Map();
for (const q of QUERIES) {
  const r = await ytGet(`search?part=snippet&type=video&videoDuration=short&order=viewCount&regionCode=US&relevanceLanguage=en&maxResults=25&publishedAfter=${encodeURIComponent(after)}&q=${encodeURIComponent(q)}`, tok);
  for (const it of r.items || []) { const id = it.id.videoId; if (!seen.has(id)) seen.set(id, { id, queries: [q] }); else seen.get(id).queries.push(q); }
}
const ids = [...seen.keys()], out = [];
for (let i = 0; i < ids.length; i += 50) {
  const v = await ytGet(`videos?part=snippet,statistics,contentDetails&id=${ids.slice(i, i + 50).join(",")}`, tok);
  for (const x of v.items || []) {
    const hours = Math.max(1, (Date.now() - Date.parse(x.snippet.publishedAt)) / 36e5), views = Number(x.statistics.viewCount || 0);
    out.push({ id: x.id, title: x.snippet.title, channel: x.snippet.channelTitle, published: x.snippet.publishedAt, duration: x.contentDetails.duration, views, likes: Number(x.statistics.likeCount || 0), comments: Number(x.statistics.commentCount || 0), views_per_hour: Math.round(views / hours), tags: (x.snippet.tags || []).slice(0, 12), queries: seen.get(x.id).queries });
  }
}
out.sort((a, b) => b.views_per_hour - a.views_per_hour);
writeFileSync(process.argv[2] || "hp-niche-trends.json", JSON.stringify({ checked_at: new Date().toISOString(), days, region: "US", queries: QUERIES, videos: out }, null, 2));
console.log(`${out.length} Shorts from the last ${days} days`);
for (const v of out.slice(0, 40)) console.log([v.views_per_hour, v.views, v.published.slice(0, 10), v.channel, v.title].join(" | "));
