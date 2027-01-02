// The .opencode/skills/trend-research process: search.list per channel niche (last 30 days, Shorts, most viewed),
// then one videos.list per channel for real views and dates. Public API key only; no channel logins.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const Q = JSON.parse(readFileSync(new URL("./queries.json", import.meta.url)));
const key = process.env.YOUTUBE_API_KEY; if (!key) throw new Error("no YOUTUBE_API_KEY");
const api = async (path, p) => { const r = await fetch(`https://www.googleapis.com/youtube/v3/${path}?${new URLSearchParams({ ...p, key })}`); const j = await r.json(); if (!r.ok) throw new Error(`${r.status} ${j.error?.message}`); return j; };
const after = new Date(Date.now() - 30 * 864e5).toISOString(); const out = {};
for (const [ch, queries] of Object.entries(Q)) {
  try {
    const ids = new Set();
    for (const q of queries) for (const i of (await api("search", { part: "id", q, type: "video", videoDuration: "short", order: "viewCount", publishedAfter: after, relevanceLanguage: "en", maxResults: "25" })).items) ids.add(i.id.videoId);
    const all = [...ids], vids = [];
    for (let i = 0; i < all.length; i += 50) vids.push(...(await api("videos", { part: "snippet,statistics,contentDetails", id: all.slice(i, i + 50).join(",") })).items);
    out[ch] = vids.map((v) => { const days = Math.max(1, (Date.now() - Date.parse(v.snippet.publishedAt)) / 864e5), views = +v.statistics.viewCount || 0; return { id: v.id, title: v.snippet.title, channel: v.snippet.channelTitle, published: v.snippet.publishedAt.slice(0, 10), views, per_day: Math.round(views / days), likes: +v.statistics.likeCount || 0 }; }).sort((a, b) => b.per_day - a.per_day).slice(0, 30);
    console.log(`${ch}: ${out[ch].length}`);
  } catch (e) { out[ch] = { failed: e.message }; console.log(`${ch}: FAILED ${e.message}`); }
}
mkdirSync("out", { recursive: true }); writeFileSync("out/trends.json", JSON.stringify(out, null, 1));
