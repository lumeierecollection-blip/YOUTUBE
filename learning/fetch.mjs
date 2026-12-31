// Read-only: each channel's 3 newest PUBLIC Shorts and their analytics. Output is encrypted for the owner; nothing is printed.
import fs from "node:fs"; import crypto from "node:crypto";
const CH = { "hidden-past": "CH01", "ai-tested": "CH02", "last-clause": "CH03", "rival-lines": "CH04", "marvel": "CH54", "dopamine-loop": "DL", "gray-matter": "GM", "red-space-facts": "RSF" };
const OURS = { "hidden-past": "Jo972IEUCws", "ai-tested": "D8V_NMhZbEY", "rival-lines": "xgsGQbxlyN8", "dopamine-loop": "AYuoosuCjR8", "gray-matter": "POYFHiGhqYg", "red-space-facts": "M2QYM3XOmpY" };
const today = new Date().toISOString().slice(0, 10);
const api = async (tok, url) => { const r = await fetch(url, { headers: { authorization: `Bearer ${tok}` } }); const j = await r.json(); if (!r.ok) throw new Error(`${r.status} ${j.error?.errors?.[0]?.reason || j.error?.status || ""} ${(j.error?.message || "").slice(0, 160)}`); return j; };
const secs = (d) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || ""); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
const out = { date: today, note: "Viewed-versus-swiped-away is not offered by the API.", channels: {} };
for (const [name, p] of Object.entries(CH)) {
  const C = (out.channels[name] = { errors: [], videos: [] });
  try {
    const t = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: process.env[`${p}_ID`] || "", client_secret: process.env[`${p}_SECRET`] || "", refresh_token: process.env[`${p}_TOKEN`] || "", grant_type: "refresh_token" }) })).json();
    if (!t.access_token) throw new Error(`token: ${t.error} ${t.error_description || ""}`);
    const tok = t.access_token; C.scopes = t.scope;
    const D = "https://www.googleapis.com/youtube/v3";
    const ch = (await api(tok, `${D}/channels?part=snippet,contentDetails,statistics&mine=true`)).items[0];
    C.channel = ch.snippet.title; C.subscribers = ch.statistics.subscriberCount;
    const items = (await api(tok, `${D}/playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}`)).items;
    const ids = items.map((i) => i.contentDetails.videoId); if (OURS[name] && !ids.includes(OURS[name])) ids.push(OURS[name]);
    const vids = (await api(tok, `${D}/videos?part=snippet,status,statistics,contentDetails&id=${ids.slice(0, 50).join(",")}`)).items;
    const pub = vids.filter((v) => v.status.privacyStatus === "public" && secs(v.contentDetails.duration) <= 180).sort((a, b) => b.snippet.publishedAt.localeCompare(a.snippet.publishedAt)).slice(0, 3);
    const mine = vids.find((v) => v.id === OURS[name]);
    if (mine) C.newUpload = { id: mine.id, privacy: mine.status.privacyStatus, views: mine.statistics.viewCount };
    for (const v of pub) {
      const R = { id: v.id, title: v.snippet.title, published: v.snippet.publishedAt, seconds: secs(v.contentDetails.duration), description: v.snippet.description.slice(0, 200), stats: v.statistics, errors: [] };
      const q = async (k, extra) => { try { const j = await api(tok, `https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=2025-01-01&endDate=${today}&filters=video==${v.id}&${extra}`); R[k] = { cols: j.columnHeaders.map((h) => h.name), rows: j.rows || [] }; } catch (e) { R.errors.push(`${k}: ${e.message}`); } };
      await q("totals", "metrics=views,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained");
      await q("retention", "metrics=audienceWatchRatio,relativeRetentionPerformance&dimensions=elapsedVideoTimeRatio");
      await q("traffic", "metrics=views&dimensions=insightTrafficSourceType");
      C.videos.push(R);
    }
  } catch (e) { C.errors.push(e.message); }
}
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key, iv);
const data = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
fs.mkdirSync("out", { recursive: true });
fs.writeFileSync("out/analytics.enc", JSON.stringify({ k: crypto.publicEncrypt({ key: fs.readFileSync("learning/public.pem"), oaepHash: "sha256" }, key).toString("base64"), iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), d: data.toString("base64") }));
console.log("channels read:", Object.values(out.channels).filter((c) => !c.errors.length).length, "of", Object.keys(CH).length);
