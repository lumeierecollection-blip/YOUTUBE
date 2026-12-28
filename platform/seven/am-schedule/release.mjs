#!/usr/bin/env node
// Owner-approved 07:00 SAST release. Modes:
//   try-schedule <video_id> <expect> <at> <rec>   : PUT status (full object) with publishAt; records what YouTube returns. Never fails.
//   make-public  <video_id> <expect> <rec>        : flips an existing private video to public, reads back, requires "public".
//   upload-public <mp4> <meta.json> <expect> <category> <rec> : new public upload (for a token that can only upload). Skips only if a
//                                                    PUBLIC video with the same title already exists.
import { readFileSync, writeFileSync } from "node:fs";
const [mode, ...a] = process.argv.slice(2);
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ client_id: process.env.CH_CLIENT_ID, client_secret: process.env.CH_CLIENT_SECRET, refresh_token: process.env.CH_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) throw new Error(`token refresh failed: ${tok.error}`);
const H = { Authorization: `Bearer ${tok.access_token}` };
const get = async (p) => (await fetch(`https://www.googleapis.com/youtube/v3/${p}`, { headers: H })).json();
const me = (await get("channels?part=snippet,contentDetails&mine=true")).items?.[0];
const expect = mode === "upload-public" ? a[2] : a[1];
if (!me?.snippet?.title?.toLowerCase().includes(expect.toLowerCase())) throw new Error(`channel "${me?.snippet?.title}" does not match "${expect}"`);
const save = (p, o) => { writeFileSync(p, JSON.stringify(o, null, 2)); console.log(JSON.stringify(o)); };
if (mode === "try-schedule" || mode === "make-public") {
  const [vid] = a; const rec = mode === "try-schedule" ? a[3] : a[2];
  const v = (await get(`videos?part=status,snippet&id=${vid}`)).items?.[0];
  if (!v || v.snippet.channelId !== me.id) throw new Error("video not found on this channel");
  if (v.status.privacyStatus === "public") { save(rec, { video_id: vid, note: "already public", privacy_read_back: "public" }); process.exit(0); }
  const st = { ...v.status }; delete st.uploadStatus; delete st.failureReason; delete st.rejectionReason; delete st.madeForKids;
  st.embeddable = true; st.publicStatsViewable = true; // an earlier status PUT without these fields reset them to false
  if (mode === "try-schedule") { st.privacyStatus = "private"; st.publishAt = new Date(Date.parse(a[2])).toISOString(); }
  else { st.privacyStatus = "public"; delete st.publishAt; }
  const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=status", { method: "PUT", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ id: vid, status: st }) });
  const body = await r.json();
  await new Promise((s) => setTimeout(s, 3000));
  const b = (await get(`videos?part=status&id=${vid}`)).items?.[0]?.status || {};
  const out = { mode, video_id: vid, channel: me.snippet.title, title: v.snippet.title, http: r.status, put_returned: body.status || body.error?.message, privacy_read_back: b.privacyStatus, publish_at_read_back: b.publishAt || null, at: new Date().toISOString() };
  save(rec, out);
  if (mode === "make-public" && b.privacyStatus !== "public") throw new Error("read-back is not public");
} else if (mode === "upload-public") {
  const [mp4, metaPath, , category, rec] = a; const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  const title = String(meta.title).replace(/[<>]/g, "").slice(0, 100);
  const pl = await get(`playlistItems?part=snippet,status&maxResults=50&playlistId=${me.contentDetails.relatedPlaylists.uploads}`);
  const dup = (pl.items || []).find((i) => i.snippet?.title === title && i.status?.privacyStatus === "public");
  if (dup) { save(rec, { skipped: "public video with this title already exists", video_id: dup.snippet.resourceId.videoId }); process.exit(0); }
  const data = readFileSync(mp4);
  const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", { method: "POST",
    headers: { ...H, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Length": String(data.length), "X-Upload-Content-Type": "video/mp4" },
    body: JSON.stringify({ snippet: { title, description: String(meta.description).replace(/[<>]/g, "").slice(0, 4990), tags: meta.tags || [], categoryId: category }, status: { privacyStatus: "public", selfDeclaredMadeForKids: false } }) });
  if (!init.ok) throw new Error(`upload init ${init.status}: ${(await init.text()).slice(0, 300)}`);
  const put = await fetch(init.headers.get("location"), { method: "PUT", headers: { "Content-Type": "video/mp4", "Content-Length": String(data.length) }, body: data });
  const vid = await put.json(); if (!put.ok || !vid.id) throw new Error(`upload ${put.status}`);
  const b = (await get(`videos?part=status&id=${vid.id}`)).items?.[0]?.status || {};
  save(rec, { mode, video_id: vid.id, url: `https://youtu.be/${vid.id}`, channel: me.snippet.title, title, privacy_read_back: b.privacyStatus, at: new Date().toISOString() });
  if (b.privacyStatus !== "public") throw new Error(`read back ${b.privacyStatus}`);
}
