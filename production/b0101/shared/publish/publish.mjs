// Makes the listed videos PUBLIC (owner's instruction, 2027-01-02: only the ones made that day). Only ids or exact titles
// in list.json. Refuses a channel whose title does not match, or a video uploaded before 2027-01-01T22:00Z (2 Jan, Lusaka).
import { readFileSync } from "node:fs";
const L = JSON.parse(readFileSync(new URL("./list.json", import.meta.url))); let bad = 0;
const api = async (path, token, opt = {}) => {
  const r = await fetch("https://www.googleapis.com/youtube/v3/" + path, { ...opt, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } });
  const j = await r.json(); if (!r.ok) throw new Error(`${r.status} ${j.error?.message}`); return j;
};
for (const v of L) {
  try {
    const env = (k) => process.env[`${v.key.toUpperCase()}_${k}`];
    const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: env("ID"), client_secret: env("SECRET"), refresh_token: env("TOKEN"), grant_type: "refresh_token" }) })).json();
    if (!tok.access_token) throw new Error("token refresh failed: " + tok.error);
    const t = tok.access_token;
    const ch = (await api("channels?part=snippet,contentDetails&mine=true", t)).items[0];
    if (!ch.snippet.title.toLowerCase().includes(v.expect.toLowerCase())) throw new Error(`channel "${ch.snippet.title}" is not "${v.expect}"`);
    let id = v.id;
    if (!id) {
      const it = (await api(`playlistItems?part=snippet&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}`, t)).items.filter((x) => x.snippet.title === v.title);
      if (it.length !== 1) throw new Error(`${it.length} videos titled "${v.title}"`);
      id = it[0].snippet.resourceId.videoId;
    }
    const cur = (await api(`videos?part=status,snippet&id=${id}`, t)).items?.[0];
    if (!cur || cur.snippet.channelId !== ch.id) throw new Error("video not on this channel");
    if (Date.parse(cur.snippet.publishedAt) < Date.parse("2027-01-01T22:00:00Z")) throw new Error("uploaded before today: " + cur.snippet.publishedAt);
    if (cur.status.privacyStatus !== "public") {
      const s = cur.status, status = { privacyStatus: "public", embeddable: s.embeddable, license: s.license, publicStatsViewable: s.publicStatsViewable, selfDeclaredMadeForKids: s.selfDeclaredMadeForKids ?? false };
      if (s.containsSyntheticMedia !== undefined) status.containsSyntheticMedia = s.containsSyntheticMedia;
      await api("videos?part=status", t, { method: "PUT", body: JSON.stringify({ id, status }) });
    }
    await new Promise((r) => setTimeout(r, 20000));
    const now = (await api(`videos?part=status,contentDetails&id=${id}`, t)).items[0];
    console.log(`RESULT ${v.key} https://youtube.com/shorts/${id} privacy=${now.status.privacyStatus} upload=${now.status.uploadStatus} rejection=${now.status.rejectionReason || "none"} blocked=${JSON.stringify(now.contentDetails.regionRestriction || null)} rating=${JSON.stringify(now.contentDetails.contentRating || {})}`);
    if (now.status.privacyStatus !== "public") bad = 1;
  } catch (e) { console.log(`RESULT ${v.key} FAILED ${e.message}`); bad = 1; }
}
process.exit(bad);
