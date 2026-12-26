#!/usr/bin/env node
// Uploads ONE of the five Dopamine Loop Shorts to @dopamineloop1 as a PRIVATE video (owner's ask, 26 Dec 2026: "send to YouTube on each
// day, start now"; one a day, Replay first). Privacy is fixed to private here: never public, unlisted or scheduled. Refuses if the channel
// is not @dopamineloop1 or a video with the same title is already there. Reads the video back after upload.
// Usage: upload-private.mjs <short> <mp4>   (secrets DOPAMINE_LOOP_REFRESH / _ID / _SECRET in the environment)
import { readFileSync, statSync } from "node:fs";
const [short, mp4] = process.argv.slice(2), OK = ["replay", "tone", "lonely", "pushaway", "missing"];
if (!OK.includes(short)) throw new Error("unknown short " + short);
const { EPISODE } = await import(`../../../longform/v2/episodes/dopamine-loop-dl5-${short}.mjs`);
const env = (k) => (process.env[k] || "").trim();
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ client_id: env("DOPAMINE_LOOP_ID"), client_secret: env("DOPAMINE_LOOP_SECRET"), refresh_token: env("DOPAMINE_LOOP_REFRESH"), grant_type: "refresh_token" }) })).json();
if (!tok.access_token) throw new Error("login refused");
const H = { authorization: `Bearer ${tok.access_token}` }, api = async (u, o = {}) => { const r = await fetch(u, { ...o, headers: { ...H, ...(o.headers || {}) } }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${r.status} ${JSON.stringify(j).slice(0, 400)}`); return j; };
const ch = (await api("https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails&mine=true")).items?.[0];
if (String(ch?.snippet?.customUrl || "").toLowerCase() !== "@dopamineloop1") throw new Error("this login is not @dopamineloop1; nothing uploaded");
// no duplicate: look through the channel's uploads for the same title
let page = "", titles = [];
do { const pl = await api(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}${page ? "&pageToken=" + page : ""}`); titles.push(...pl.items.map((i) => i.snippet.title)); page = pl.nextPageToken || ""; } while (page);
if (titles.includes(EPISODE.title)) { console.log(`already on the channel: "${EPISODE.title}"; nothing uploaded`); process.exit(0); }
const meta = { snippet: { title: EPISODE.title, description: EPISODE.description.join("\n\n") + "\n\n#Shorts #psychology #mentalhealth", tags: ["psychology", "shorts", "dopamine loop", "animation"], categoryId: "27", defaultLanguage: "en", defaultAudioLanguage: "en" },
  status: { privacyStatus: "private", selfDeclaredMadeForKids: false, embeddable: true } };
const size = statSync(mp4).size;
const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", { method: "POST", headers: { ...H, "content-type": "application/json; charset=UTF-8", "x-upload-content-type": "video/mp4", "x-upload-content-length": String(size) }, body: JSON.stringify(meta) });
if (!init.ok) throw new Error(`upload start refused: ${init.status} ${(await init.text()).slice(0, 400)}`);
const put = await fetch(init.headers.get("location"), { method: "PUT", headers: { "content-type": "video/mp4", "content-length": String(size) }, body: readFileSync(mp4) });
const v = await put.json(); if (!put.ok || !v.id) throw new Error(`upload refused: ${put.status} ${JSON.stringify(v).slice(0, 400)}`);
await new Promise((r) => setTimeout(r, 15000));
const back = (await api(`https://www.googleapis.com/youtube/v3/videos?part=snippet,status,processingDetails&id=${v.id}`)).items?.[0];
console.log(`uploaded: "${back?.snippet?.title}" id ${v.id}, privacy ${back?.status?.privacyStatus}, upload status ${back?.status?.uploadStatus}, processing ${back?.processingDetails?.processingStatus || "n/a"}`);
if (back?.status?.privacyStatus !== "private") throw new Error("read-back privacy is not private");
