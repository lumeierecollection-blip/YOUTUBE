#!/usr/bin/env node
/**
 * Upload one rendered daily Short as PRIVATE and read it back.
 *   node platform/daily-shorts/upload.mjs <short.mp4> <meta.json> <slot> <expect_channel> <category> <record.json>
 * Credentials: <PREFIX>_CLIENT_ID / _CLIENT_SECRET / _REFRESH_TOKEN, where <slot> "07" means prefix CHANNEL_07 and a name such as
 * RED_SPACE_FACTS is used as the prefix itself.
 * Safety (owner rule: private only, never public or scheduled):
 *  - privacyStatus is the literal "private" below and no publishAt is ever sent;
 *  - refuses unless the login's own channel title contains <expect_channel>, so a mis-mapped secret cannot post elsewhere;
 *  - refuses if the channel already has a video with the same title (avoids duplicates when a run is repeated);
 *  - after upload reads the video back and fails unless it is private, unscheduled and on the expected channel.
 * Writes the outcome (including YouTube's refusal reason, e.g. uploadLimitExceeded) to <record.json>. Prints no title or id.
 */
import { readFileSync, writeFileSync, statSync } from "node:fs";

const [mp4, metaPath, slotArg, expect, category, recordPath] = process.argv.slice(2);
const slot = /^\d+$/.test(String(slotArg)) ? String(slotArg).padStart(2, "0") : String(slotArg);
const P = /^\d+$/.test(slot) ? `CHANNEL_${slot}` : slot;
const meta = JSON.parse(readFileSync(metaPath, "utf8"));
const rec = { slot, expect_channel: expect, title: meta.title, at: new Date().toISOString() };
const done = (status, extra = {}) => { Object.assign(rec, { status }, extra); writeFileSync(recordPath, JSON.stringify(rec, null, 2)); console.log(`slot ${slot}: ${status}`); process.exit(status === "uploaded" ? 0 : 0); };

const id = process.env[`${P}_CLIENT_ID`], secret = process.env[`${P}_CLIENT_SECRET`], refresh = process.env[`${P}_REFRESH_TOKEN`];
if (!(id && secret && refresh)) done("no login for this slot");
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) done("login broken", { error: tok.error || "token refresh failed" });
const auth = { authorization: `Bearer ${tok.access_token}` };
const api = async (url, init = {}) => { const r = await fetch(url, { ...init, headers: { ...auth, ...(init.headers || {}) } }); const t = await r.text(); let b; try { b = JSON.parse(t); } catch { b = { raw: t.slice(0, 300) }; } return { ok: r.ok, status: r.status, body: b }; };

const me = await api("https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails&mine=true");
const ch = me.body.items?.[0];
if (!ch) done("no channel for this login");
rec.channel = ch.snippet.title; rec.channel_id = ch.id;
if (!ch.snippet.title.toLowerCase().includes(String(expect).toLowerCase())) done("refused: channel title does not match", { got: ch.snippet.title });

const clean = (s) => String(s).replace(/[<>]/g, "");
const title = clean(meta.title).slice(0, 100);
const list = await api(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}`);
// ALLOW_SAME_TITLE=1 only for an owner-asked remake of a Short already on the channel (the old one stays until it is deleted).
if (process.env.ALLOW_SAME_TITLE !== "1" && (list.body.items || []).some((i) => i.snippet.title === title)) done("skipped: a video with this title already exists on the channel");

const PRIVACY = "private";
const body = { snippet: { title, description: clean(meta.description).slice(0, 4990), tags: meta.tags || [], categoryId: String(category || "27") }, status: { privacyStatus: PRIVACY, selfDeclaredMadeForKids: false } };
if (body.status.privacyStatus !== "private" || "publishAt" in body.status) done("refused: privacy is not private");
const data = readFileSync(mp4);
const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", { method: "POST", headers: { ...auth, "content-type": "application/json; charset=UTF-8", "x-upload-content-length": String(statSync(mp4).size), "x-upload-content-type": "video/mp4" }, body: JSON.stringify(body) });
if (!init.ok) { const t = await init.text(); const reason = /"reason":\s*"([^"]+)"/.exec(t)?.[1] || `HTTP ${init.status}`; done("refused by YouTube", { reason, detail: t.slice(0, 400) }); }
const put = await fetch(init.headers.get("location"), { method: "PUT", headers: { "content-type": "video/mp4", "content-length": String(data.length) }, body: data });
const t = await put.text(); let vid = {}; try { vid = JSON.parse(t); } catch {}
if (!put.ok || !vid.id) { const reason = /"reason":\s*"([^"]+)"/.exec(t)?.[1] || `HTTP ${put.status}`; done("refused by YouTube", { reason, detail: t.slice(0, 400) }); }

const chk = await api(`https://www.googleapis.com/youtube/v3/videos?part=status,snippet&id=${vid.id}`);
const v = chk.body.items?.[0];
const verified = { private: v?.status?.privacyStatus === "private", not_scheduled: !v?.status?.publishAt, channel: v?.snippet?.channelId === ch.id, title: v?.snippet?.title === title };
done(Object.values(verified).every(Boolean) ? "uploaded" : "uploaded but read-back failed", { video_id: vid.id, url: `https://www.youtube.com/watch?v=${vid.id}`, verified });
