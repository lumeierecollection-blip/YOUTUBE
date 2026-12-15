// Deletes the owner-listed PRIVATE videos in data/uploads/batch/delete.json for ONE slot (owner 2026-12-15: "delete all the shorts
// that have been taken to the privates"). Guards per video: listed for this slot, on the token's own channel, private. Else skipped.
// usage: node delete-private-batch.mjs <slot> ; env CH_CLIENT_ID, CH_CLIENT_SECRET, CH_REFRESH_TOKEN
import { readFileSync } from "node:fs";
const slot = process.argv[2];
const job = JSON.parse(readFileSync("data/uploads/batch/delete.json", "utf8")).slots[slot];
if (!job) { console.log(`nothing listed for slot ${slot}`); process.exit(0); }
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: process.env.CH_CLIENT_ID, client_secret: process.env.CH_CLIENT_SECRET, refresh_token: process.env.CH_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) throw new Error(`token refresh failed: ${tok.error || ""}`);
const auth = { authorization: `Bearer ${tok.access_token}` };
const me = (await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: auth })).json()).items?.[0];
if (!me || !me.snippet.title.toLowerCase().includes(job.expect.toLowerCase())) throw new Error(`token channel "${me?.snippet?.title}" is not ${job.expect}; aborting`);
for (const id of job.ids) {
  const v = (await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,status&id=${id}`, { headers: auth })).json()).items?.[0];
  if (!v) { console.log(`${id}: not found (already deleted?)`); continue; }
  if (v.snippet.channelId !== me.id) { console.log(`${id}: on another channel, skipped`); continue; }
  if (v.status.privacyStatus !== "private") { console.log(`${id}: ${v.status.privacyStatus}, not private, skipped`); continue; }
  const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?id=${id}`, { method: "DELETE", headers: auth });
  console.log(r.status === 204 ? `${id}: DELETED ("${v.snippet.title}")` : `${id}: delete failed ${r.status} ${await r.text()}`);
}
