#!/usr/bin/env node
/**
 * PRIVATE upload of one finished Short for owner review (7 AM batch, 2026-12-28). Never public, never publishAt.
 * Based on tools/youtube-upload/upload_private.mjs, which stays private-only and unchanged.
 * Usage: node upload_public.mjs <mp4> <meta.json> <expect_channel> <category> <record.json> [thumb.jpg]
 * Credentials: env CH_CLIENT_ID / CH_CLIENT_SECRET / CH_REFRESH_TOKEN.
 * Safety: refuses unless the token's channel title contains <expect_channel>; skips if a video with the same title is already
 * among the channel's latest 50 uploads (no double posts on a re-run); reads the video back and requires privacy "private".
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const [mp4, metaPath, expect, category, recPath, thumb] = process.argv.slice(2);
const meta = JSON.parse(readFileSync(metaPath, "utf8"));
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ client_id: process.env.CH_CLIENT_ID, client_secret: process.env.CH_CLIENT_SECRET, refresh_token: process.env.CH_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) throw new Error(`token refresh failed: ${tok.error || "unknown"}`);
const auth = { Authorization: `Bearer ${tok.access_token}` };
const me = await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails&mine=true", { headers: auth })).json();
const ch = me.items?.[0]; const chTitle = ch?.snippet?.title || "";
if (!chTitle.toLowerCase().includes(expect.toLowerCase())) throw new Error(`channel "${chTitle}" does not match "${expect}" - refusing`);
const clean = (s) => String(s).replace(/[<>]/g, "");
const title = clean(meta.chosen_title || meta.title).slice(0, 100);
const up = ch.contentDetails?.relatedPlaylists?.uploads;
if (up) {
  const pl = await (await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${up}`, { headers: auth })).json();
  const dup = (pl.items || []).find((i) => i.snippet?.title === title);
  if (dup) { const vid = dup.snippet.resourceId.videoId;
    writeFileSync(recPath, JSON.stringify({ skipped: "same title already on channel", video_id: vid, url: `https://youtu.be/${vid}`, channel: chTitle, title }, null, 2));
    console.log(`skip: "${title}" already on ${chTitle}`); process.exit(0); }
}
const body = { snippet: { title, description: clean(meta.description).slice(0, 4990), tags: meta.tags || [], categoryId: category || "27" },
  status: { privacyStatus: "private", selfDeclaredMadeForKids: false } };
const data = readFileSync(mp4);
const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", { method: "POST",
  headers: { ...auth, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Length": String(data.length), "X-Upload-Content-Type": "video/mp4" }, body: JSON.stringify(body) });
if (!init.ok) throw new Error(`upload init ${init.status}: ${(await init.text()).slice(0, 300)}`);
const put = await fetch(init.headers.get("location"), { method: "PUT", headers: { "Content-Type": "video/mp4", "Content-Length": String(data.length) }, body: data });
const vid = await put.json();
if (!put.ok || !vid.id) throw new Error(`upload ${put.status}: ${JSON.stringify(vid).slice(0, 300)}`);
const chk = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status,snippet&id=${vid.id}`, { headers: auth })).json();
const st = chk.items?.[0]?.status || {};
let th = "not set";
if (thumb && existsSync(thumb)) { const t = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${vid.id}&uploadType=media`, { method: "POST", headers: { ...auth, "Content-Type": "image/jpeg" }, body: readFileSync(thumb) });
  th = t.ok ? "set" : `failed ${t.status}`; }
const rec = { video_id: vid.id, url: `https://youtu.be/${vid.id}`, channel: chTitle, title, privacy_verified: st.privacyStatus, upload_status: st.uploadStatus, publish_at: st.publishAt || null, thumbnail: th, uploaded_at: new Date().toISOString() };
writeFileSync(recPath, JSON.stringify(rec, null, 2)); console.log(JSON.stringify(rec));
if (st.privacyStatus !== "private" || st.publishAt) throw new Error(`privacy read back as ${st.privacyStatus}`);
