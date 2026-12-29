#!/usr/bin/env node
// Read-only research: own channel's latest uploads with stats, plus competitor Shorts for the niche queries.
// Usage: node views.mjs <label> <out.json> [query1|query2|...]   Credentials: CH_CLIENT_ID / CH_CLIENT_SECRET / CH_REFRESH_TOKEN.
import { writeFileSync } from "node:fs";
const [label, out, queries = ""] = process.argv.slice(2);
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ client_id: process.env.CH_CLIENT_ID, client_secret: process.env.CH_CLIENT_SECRET, refresh_token: process.env.CH_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) throw new Error(`token refresh failed: ${tok.error}`);
const H = { Authorization: `Bearer ${tok.access_token}` };
const api = async (p) => { const r = await fetch(`https://www.googleapis.com/youtube/v3/${p}`, { headers: H }); const j = await r.json(); if (!r.ok) throw new Error(`${p.split("?")[0]} ${r.status}: ${JSON.stringify(j.error?.message)}`); return j; };
const dur = (s = "") => { const m = s.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
const vids = async (ids) => { const outv = []; for (let i = 0; i < ids.length; i += 50) { const j = await api(`videos?part=snippet,statistics,contentDetails,status&id=${ids.slice(i, i + 50).join(",")}`);
  for (const v of j.items || []) outv.push({ id: v.id, title: v.snippet.title, channel: v.snippet.channelTitle, channel_id: v.snippet.channelId, published: v.snippet.publishedAt,
    seconds: dur(v.contentDetails.duration), views: +v.statistics.viewCount || 0, likes: +v.statistics.likeCount || 0, comments: +v.statistics.commentCount || 0,
    privacy: v.status?.privacyStatus, tags: (v.snippet.tags || []).slice(0, 12), description: (v.snippet.description || "").slice(0, 300) }); } return outv; };
const res = { label, read_at: new Date().toISOString() };
const me = (await api("channels?part=snippet,statistics,contentDetails&mine=true")).items?.[0];
res.channel = { title: me.snippet.title, subscribers: +me.statistics.subscriberCount || 0, views: +me.statistics.viewCount || 0, videos: +me.statistics.videoCount || 0 };
const pl = await api(`playlistItems?part=contentDetails&maxResults=50&playlistId=${me.contentDetails.relatedPlaylists.uploads}`);
res.own = await vids((pl.items || []).map((i) => i.contentDetails.videoId));
res.competitors = [];
const after = new Date(Date.now() - 120 * 864e5).toISOString();
for (const q of queries.split("|").filter(Boolean)) {
  try { const s = await api(`search?part=snippet&type=video&videoDuration=short&order=viewCount&maxResults=25&relevanceLanguage=en&publishedAfter=${after}&q=${encodeURIComponent(q)}`);
    const v = await vids((s.items || []).map((i) => i.id.videoId));
    const chIds = [...new Set(v.map((x) => x.channel_id))];
    const chs = chIds.length ? (await api(`channels?part=statistics,snippet&id=${chIds.slice(0, 50).join(",")}`)).items : [];
    const subs = Object.fromEntries(chs.map((c) => [c.id, { subs: +c.statistics.subscriberCount || 0, videos: +c.statistics.videoCount || 0 }]));
    res.competitors.push({ query: q, results: v.map((x) => ({ ...x, channel_subs: subs[x.channel_id]?.subs, channel_videos: subs[x.channel_id]?.videos })) });
  } catch (e) { res.competitors.push({ query: q, error: String(e.message) }); }
}
writeFileSync(out, JSON.stringify(res, null, 1)); console.log(`${label}: ${res.channel.title}, ${res.own.length} own uploads, ${res.competitors.length} queries`);
