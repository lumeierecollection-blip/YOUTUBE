#!/usr/bin/env node
/**
 * Delete ONE private daily Short that the owner asked to replace, then read it back as gone.
 *   node platform/daily-shorts/delete.mjs <slot|PREFIX> <expect_channel> <video_id> <expect_title> <record.json>
 * Safety: refuses unless the login's channel title contains <expect_channel>, the video is on that channel,
 * it is PRIVATE, and its title equals <expect_title> exactly. Deletes nothing else.
 */
import { writeFileSync } from "node:fs";
const [slotArg, expect, videoId, expectTitle, recordPath] = process.argv.slice(2);
const slot = /^\d+$/.test(String(slotArg)) ? String(slotArg).padStart(2, "0") : String(slotArg);
const P = /^\d+$/.test(slot) ? `CHANNEL_${slot}` : slot;
const rec = { slot, expect_channel: expect, video_id: videoId, at: new Date().toISOString() };
const done = (status, extra = {}) => { Object.assign(rec, { status }, extra); writeFileSync(recordPath, JSON.stringify(rec, null, 2)); console.log(`slot ${slot}: ${status}`); process.exit(0); };
if (!/^[A-Za-z0-9_-]{11}$/.test(String(videoId))) done("refused: bad video id");
const id = process.env[`${P}_CLIENT_ID`], secret = process.env[`${P}_CLIENT_SECRET`], refresh = process.env[`${P}_REFRESH_TOKEN`];
if (!(id && secret && refresh)) done("no login for this slot");
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) done("login broken", { error: tok.error || "token refresh failed" });
const auth = { authorization: `Bearer ${tok.access_token}` };
const api = async (url, init = {}) => { const r = await fetch(url, { ...init, headers: { ...auth, ...(init.headers || {}) } }); const t = await r.text(); let b; try { b = JSON.parse(t); } catch { b = { raw: t.slice(0, 300) }; } return { ok: r.ok, status: r.status, body: b }; };
const me = await api("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true");
const ch = me.body.items?.[0];
if (!ch) done("no channel for this login");
rec.channel = ch.snippet.title;
if (!ch.snippet.title.toLowerCase().includes(String(expect).toLowerCase())) done("refused: channel title does not match");
const v = (await api(`https://www.googleapis.com/youtube/v3/videos?part=status,snippet&id=${videoId}`)).body.items?.[0];
if (!v) done("not found (already gone?)");
rec.title = v.snippet.title; rec.privacy = v.status.privacyStatus;
if (v.snippet.channelId !== ch.id) done("refused: video is on another channel");
if (v.status.privacyStatus !== "private") done("refused: video is not private");
if (v.snippet.title !== expectTitle) done("refused: title does not match the upload log");
const del = await api(`https://www.googleapis.com/youtube/v3/videos?id=${videoId}`, { method: "DELETE" });
if (!del.ok) { const reason = del.body?.error?.errors?.[0]?.reason || `HTTP ${del.status}`; done("delete refused by YouTube", { reason }); }
await new Promise((r) => setTimeout(r, 4000));
const after = (await api(`https://www.googleapis.com/youtube/v3/videos?part=id&id=${videoId}`)).body.items || [];
done(after.length === 0 ? "deleted and confirmed gone" : "delete sent but video still listed");
