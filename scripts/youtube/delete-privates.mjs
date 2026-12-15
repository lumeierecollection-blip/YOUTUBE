#!/usr/bin/env node
/**
 * PERMANENTLY delete the private videos named in a confirmed list (owner confirmed 2026-12-15:
 * "Delete all 179", the list in docs/youtube/PRIVATES-2026-12-15.md).
 * Usage: node scripts/youtube/delete-privates.mjs data/youtube/delete-2026-12-15.json
 *
 * Safety, per video, checked live just before the delete:
 *   - the slot's token must belong to the channel named in the list (title match), else the whole slot is skipped;
 *   - the video must still exist, belong to that channel, and still be privacyStatus "private";
 *   - anything public or unlisted is never deleted, even if it is in the list.
 * Writes delete-result.json (one row per video: deleted / skipped:<why> / error:<why>). Tokens are never printed.
 * A quota error stops that slot; re-running is safe (already-deleted videos report "gone").
 */
import { readFileSync, writeFileSync } from "node:fs";

const list = JSON.parse(readFileSync(process.argv[2], "utf8")).videos;
const YT = "https://www.googleapis.com/youtube/v3/";
const out = [];
const bySlot = new Map();
for (const v of list) { if (!bySlot.has(v.slot)) bySlot.set(v.slot, []); bySlot.get(v.slot).push(v); }

async function token(n) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: process.env[`CH${n}_CLIENT_ID`] || "", client_secret: process.env[`CH${n}_CLIENT_SECRET`] || "", refresh_token: process.env[`CH${n}_REFRESH_TOKEN`] || "", grant_type: "refresh_token" }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw new Error(`token refresh failed: ${j.error || r.status}`);
  return j.access_token;
}

for (const [slot, vids] of bySlot) {
  let tok, chId;
  try {
    tok = await token(slot);
    const me = await (await fetch(YT + "channels?part=snippet&mine=true", { headers: { Authorization: `Bearer ${tok}` } })).json();
    const ch = me.items?.[0];
    const want = vids[0].channel;
    if (!ch || ch.snippet.title !== want) throw new Error(`slot ${slot} is channel "${ch?.snippet?.title}", list says "${want}"`);
    chId = ch.id;
    console.log(`slot ${slot}: "${want}" (${vids.length} to delete)`);
  } catch (e) {
    for (const v of vids) out.push({ ...v, result: `skipped: ${e.message}` });
    console.log(`slot ${slot}: SKIPPED - ${e.message}`);
    continue;
  }
  const H = { Authorization: `Bearer ${tok}` };
  let stop = null;
  for (let i = 0; i < vids.length; i += 50) {
    const chunk = vids.slice(i, i + 50);
    const st = await (await fetch(YT + `videos?part=status,snippet&id=${chunk.map((v) => v.video_id).join(",")}`, { headers: H })).json();
    const live = new Map((st.items || []).map((x) => [x.id, x]));
    for (const v of chunk) {
      if (stop) { out.push({ ...v, result: `skipped: ${stop}` }); continue; }
      const x = live.get(v.video_id);
      if (!x) { out.push({ ...v, result: "gone (already deleted or not found)" }); continue; }
      if (x.snippet.channelId !== chId) { out.push({ ...v, result: "skipped: belongs to another channel" }); continue; }
      if (x.status.privacyStatus !== "private") { out.push({ ...v, result: `skipped: now ${x.status.privacyStatus}` }); continue; }
      const r = await fetch(YT + `videos?id=${v.video_id}`, { method: "DELETE", headers: H });
      if (r.status === 204) { out.push({ ...v, title: x.snippet.title, result: "deleted" }); continue; }
      const err = (await r.json().catch(() => ({}))).error;
      const reason = err?.errors?.[0]?.reason || err?.message || r.status;
      out.push({ ...v, result: `error: ${reason}` });
      if (/quota/i.test(String(reason))) stop = `quota exhausted (${reason}); re-run later`;
    }
  }
  const n = out.filter((o) => o.slot === slot && o.result === "deleted").length;
  console.log(`slot ${slot}: deleted ${n} of ${vids.length}`);
}

writeFileSync("delete-result.json", JSON.stringify({ at: new Date().toISOString(), results: out }, null, 1));
const tally = out.reduce((a, o) => ((a[o.result.split(":")[0]] = (a[o.result.split(":")[0]] || 0) + 1), a), {});
console.log("TOTAL", JSON.stringify(tally));
for (const o of out.filter((o) => o.result !== "deleted")) console.log(`NOT DELETED ${o.slot} ${o.video_id}: ${o.result}`);
