#!/usr/bin/env node
// Owner-approved release of ONE private video: schedules publishAt (or makes it public now if that time has passed).
// Usage: node schedule.mjs <video_id> <expect_channel> <publish_at_iso> <record.json>. Credentials: CH_CLIENT_ID/SECRET/REFRESH_TOKEN.
// Refuses unless the token's channel matches, the video belongs to that channel and is still private. Reads back the result.
import { writeFileSync } from "node:fs";
const [vid, expect, at, recPath] = process.argv.slice(2);
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ client_id: process.env.CH_CLIENT_ID, client_secret: process.env.CH_CLIENT_SECRET, refresh_token: process.env.CH_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) throw new Error(`token refresh failed: ${tok.error}`);
const H = { Authorization: `Bearer ${tok.access_token}` };
const me = (await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: H })).json()).items?.[0];
if (!me?.snippet?.title?.toLowerCase().includes(expect.toLowerCase())) throw new Error(`channel "${me?.snippet?.title}" does not match "${expect}"`);
const v = (await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status,snippet&id=${vid}`, { headers: H })).json()).items?.[0];
if (!v) throw new Error(`video ${vid} not found`);
if (v.snippet.channelId !== me.id) throw new Error("video is not on this channel");
if (v.status.privacyStatus !== "private") throw new Error(`video is ${v.status.privacyStatus}, not private - refusing`);
const now = Date.now(), when = Date.parse(at);
const status = when - now > 120000 ? { privacyStatus: "private", publishAt: new Date(when).toISOString(), selfDeclaredMadeForKids: false }
                                  : { privacyStatus: "public", selfDeclaredMadeForKids: false };
const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=status", { method: "PUT", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ id: vid, status }) });
if (!r.ok) throw new Error(`update ${r.status}: ${(await r.text()).slice(0, 300)}`);
const b = (await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${vid}`, { headers: H })).json()).items?.[0]?.status || {};
const rec = { video_id: vid, channel: me.snippet.title, title: v.snippet.title, requested: status, privacy_read_back: b.privacyStatus, publish_at_read_back: b.publishAt || null, at: new Date().toISOString() };
writeFileSync(recPath, JSON.stringify(rec, null, 2)); console.log(JSON.stringify(rec));
const ok = status.publishAt ? (b.privacyStatus === "private" && b.publishAt && Date.parse(b.publishAt) === when) : b.privacyStatus === "public";
if (!ok) throw new Error("read-back does not match the request");
