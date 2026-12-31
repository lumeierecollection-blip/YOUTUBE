#!/usr/bin/env node
/**
 * Per channel: take the 3 most recent PUBLISHED Shorts, read what YouTube gives, and write derived lessons.
 *   node platform/daily/analytics.mjs <data-dir>
 * Credentials: <KEY>_ID, <KEY>_SECRET, <KEY>_TOKEN (keys of channels.json). Writes <data-dir>/<KEY>/lessons.md and appends history.jsonl.
 * Prints no metric: the workflow log is public. One channel failing never stops the others.
 */
import { readFileSync, writeFileSync, appendFileSync, mkdirSync } from "node:fs";
import { derive, markdown } from "./lessons.mjs";

const CHANNELS = JSON.parse(readFileSync(new URL("./channels.json", import.meta.url)));
const OUT = process.argv[2] || "data";
const DATA = "https://www.googleapis.com/youtube/v3", AN = "https://youtubeanalytics.googleapis.com/v2/reports";
const today = new Date().toISOString().slice(0, 10);

async function get(url, token) {
  const r = await fetch(url, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`HTTP ${r.status} ${j.error?.errors?.[0]?.reason || j.error?.status || ""}`.trim());
  return j;
}
async function login(key) {
  const e = process.env;
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", signal: AbortSignal.timeout(30000),
    body: new URLSearchParams({ client_id: e[`${key}_ID`] || "", client_secret: e[`${key}_SECRET`] || "", refresh_token: e[`${key}_TOKEN`] || "", grant_type: "refresh_token" }) });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw new Error(`token refresh failed: ${j.error || r.status}`);
  return j.access_token;
}
const secs = (iso) => { const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || ""); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };

async function recentPublishedShorts(token, expect) {
  const ch = (await get(`${DATA}/channels?part=snippet,contentDetails&mine=true`, token)).items?.[0];
  if (ch?.snippet.title !== expect) throw new Error("this login is for a different channel: nothing read");
  const found = [];
  let page = "";
  for (let i = 0; i < 4 && found.length < 3; i++) {
    const list = await get(`${DATA}/playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}${page}`, token);
    const ids = (list.items || []).map((x) => x.contentDetails.videoId);
    if (ids.length) {
      const vids = (await get(`${DATA}/videos?part=snippet,status,statistics,contentDetails&id=${ids.join(",")}`, token)).items || [];
      for (const v of vids) {
        const duration = secs(v.contentDetails.duration);
        if (v.status.privacyStatus !== "public" || !duration || duration > 180) continue;
        const n = (x) => (x == null ? undefined : Number(x));
        found.push({ id: v.id, title: v.snippet.title, published: v.snippet.publishedAt.slice(0, 10), at: v.snippet.publishedAt, duration,
          views: n(v.statistics.viewCount), likes: n(v.statistics.likeCount), comments: n(v.statistics.commentCount) });
      }
    }
    if (!list.nextPageToken) break;
    page = `&pageToken=${list.nextPageToken}`;
  }
  return found.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 3);
}

/** Adds analytics fields in place. Returns the reason when analytics is refused; a missing value stays missing. */
async function addAnalytics(token, v) {
  const q = `ids=channel==MINE&startDate=${v.published}&endDate=${today}&filters=video==${v.id}`;
  try {
    const r = (await get(`${AN}?${q}&metrics=averageViewPercentage,subscribersGained,shares`, token)).rows?.[0];
    if (r) [v.avp, v.subs, v.shares] = r;
    v.curve = (await get(`${AN}?${q}&metrics=audienceWatchRatio&dimensions=elapsedVideoTimeRatio`, token)).rows || [];
  } catch (e) { return e.message; }
  try {
    const t = (await get(`${AN}?${q}&metrics=views&dimensions=insightTrafficSourceType&sort=-views`, token)).rows?.[0];
    if (t) v.traffic = String(t[0]).toLowerCase().replaceAll("_", " ");
  } catch { /* traffic sources stay unavailable */ }
  return null;
}

let failed = 0;
for (const [key, c] of Object.entries(CHANNELS)) {
  try {
    const token = await login(key);
    const videos = await recentPublishedShorts(token, c.youtube);
    let refused = null;
    for (const v of videos) refused = (await addAnalytics(token, v)) || refused;
    const d = derive(videos);
    if (refused) d.unavailable.push(`YouTube Analytics was refused (${refused}), so only public counts were compared`);
    mkdirSync(`${OUT}/${key}`, { recursive: true });
    writeFileSync(`${OUT}/${key}/lessons.md`, markdown(c.name, d, today));
    appendFileSync(`${OUT}/${key}/history.jsonl`, JSON.stringify({ date: today, ...d }) + "\n");
    console.log(`${c.name}: lessons written, ${d.compared} video(s), analytics ${refused ? "refused" : "ok"}`);
  } catch (e) { failed++; console.log(`${c.name}: FAILED (${e.message})`); }
}
if (failed === Object.keys(CHANNELS).length) process.exit(1);
