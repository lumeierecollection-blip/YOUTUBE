#!/usr/bin/env node
/**
 * PRIVATE upload of one reviewed-by-machine video for the owner's review package. Never public, never scheduled.
 * Pattern: platform/seven/publish/upload_public.mjs (seven/publish) for the channel-title check, duplicate-title guard and
 * read-back; tools/youtube-upload/upload_private.mjs (main) stays unchanged.
 * Usage: node upload_private.mjs <video.mp4> <request.json> <expect_channel> <category> <checks-dir> <record.json> [thumb.jpg]
 * Credentials: env CH_CLIENT_ID / CH_CLIENT_SECRET / CH_REFRESH_TOKEN (GitHub secrets, mapped by the workflow).
 * Safety, in order:
 *   1. Refuses unless every stage report in <checks-dir> (request, script, route, qc) says pass:true (slip rule: no upload after a failure).
 *   2. Refuses unless the login's own channel title contains <expect_channel>.
 *   3. Refuses (exit 3) if a video with the same title is among the channel's latest 50 uploads.
 *   4. privacyStatus is the constant "private"; the body never carries publishAt.
 *   5. Reads the video back and requires privacyStatus "private" and no publishAt.
 * The video id goes only into <record.json> (then the review record on seven-data), never into the Actions log.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const [mp4, reqPath, expect, category, checksDir, recPath, thumb] = process.argv.slice(2);
const PRIVACY = "private";
const rec = { stage: "upload", pass: false, privacy_requested: PRIVACY };
const done = (code, extra = {}) => { Object.assign(rec, extra); writeFileSync(recPath, JSON.stringify(rec, null, 1)); process.exit(code); };
const log = (m) => console.log(`upload: ${m}`);

for (const s of ["request", "script", "route", "qc"]) {
  const p = join(checksDir, `${s}.json`);
  const r = existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
  if (!r || r.pass !== true) { log(`refused: stage ${s} did not pass`); done(1, { reason: `stage ${s} did not pass; nothing uploaded (slip rule)` }); }
}
const req = JSON.parse(readFileSync(reqPath, "utf8"));
const clean = (s) => String(s ?? "").replace(/[<>]/g, "");
const title = clean(req.upload.title).slice(0, 100);
if (req.test && !title.startsWith("[TEST private]")) done(1, { reason: "test request without [TEST private] title prefix" });

const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ client_id: process.env.CH_CLIENT_ID || "", client_secret: process.env.CH_CLIENT_SECRET || "", refresh_token: process.env.CH_REFRESH_TOKEN || "", grant_type: "refresh_token" }) })).json();
if (!tok.access_token) { log("token refresh failed"); done(1, { reason: `token refresh failed: ${tok.error || "unknown"}` }); }
const auth = { Authorization: `Bearer ${tok.access_token}` };

const me = await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails&mine=true", { headers: auth })).json();
const ch = me.items?.[0]; const chTitle = ch?.snippet?.title || "";
const matched = chTitle.toLowerCase().includes(String(expect).toLowerCase());
log(`channel title check: ${matched ? "match" : "MISMATCH"}`);
rec.channel = chTitle; rec.channel_check = { expect, matched };
if (!matched) done(2, { reason: `login's channel "${chTitle}" does not contain "${expect}"; refusing` });

const up = ch.contentDetails?.relatedPlaylists?.uploads;
if (!up) done(1, { reason: "channel has no uploads playlist; cannot run the duplicate guard, refusing" });
const pl = await (await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${up}`, { headers: auth })).json();
if (pl.error) done(1, { reason: `duplicate guard could not list uploads (${pl.error.code}); refusing` });
const dup = (pl.items || []).find((i) => i.snippet?.title === title);
rec.duplicate_guard = { checked_latest: (pl.items || []).length, duplicate: Boolean(dup) };
if (dup) { log("refused: same title already on channel"); done(3, { reason: "same title already among the channel's latest 50 uploads; not uploaded again", existing_video_id: dup.snippet.resourceId.videoId }); }

const body = {
  snippet: { title, description: clean(req.upload.description).slice(0, 4990), tags: req.upload.tags || [], categoryId: category || "27" },
  status: { privacyStatus: PRIVACY, selfDeclaredMadeForKids: false },
};
if (body.status.privacyStatus !== "private" || "publishAt" in body.status) done(1, { reason: "internal: body must be private with no publishAt" });
const data = readFileSync(mp4);
const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", { method: "POST",
  headers: { ...auth, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Length": String(data.length), "X-Upload-Content-Type": "video/mp4" }, body: JSON.stringify(body) });
if (!init.ok) done(1, { reason: `upload init ${init.status}: ${(await init.text()).slice(0, 300)}` });
const put = await fetch(init.headers.get("location"), { method: "PUT", headers: { "Content-Type": "video/mp4", "Content-Length": String(data.length) }, body: data });
const vid = await put.json();
if (!put.ok || !vid.id) done(1, { reason: `upload ${put.status}: ${JSON.stringify(vid).slice(0, 300)}` });
rec.video_id = vid.id; rec.url = `https://youtu.be/${vid.id}`; rec.title = title; rec.uploaded_at = new Date().toISOString();
log("uploaded; reading back");

const chk = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status,snippet&id=${vid.id}`, { headers: auth })).json();
const it = chk.items?.[0]; const st = it?.status || {};
rec.read_back = { privacy: st.privacyStatus || "unknown", publish_at: st.publishAt || null, upload_status: st.uploadStatus || null,
  channel_id_matches: it?.snippet?.channelId === ch.id, title_matches: it?.snippet?.title === title };
log(`read-back privacy = ${rec.read_back.privacy}, publishAt ${rec.read_back.publish_at ? "SET" : "none"}`);

let th = "not attempted";
if (thumb && existsSync(thumb)) {
  const t = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${vid.id}&uploadType=media`, { method: "POST", headers: { ...auth, "Content-Type": "image/jpeg" }, body: readFileSync(thumb) });
  th = t.ok ? "set" : `failed ${t.status} (not blocking; can be set in Studio)`;
}
rec.thumbnail = th; log(`thumbnail ${th}`);
const ok = st.privacyStatus === "private" && !st.publishAt && rec.read_back.channel_id_matches;
done(ok ? 0 : 1, ok ? { pass: true } : { reason: `read-back not private-and-unscheduled on this channel: ${JSON.stringify(rec.read_back)}` });
