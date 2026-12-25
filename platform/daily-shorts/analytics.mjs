#!/usr/bin/env node
/**
 * Daily Shorts: read-only analytics pass (owner request 2026-12-24).
 *
 *   node platform/daily-shorts/analytics.mjs --date 2026-12-24 --out out
 *
 * For every slot NN that has CHANNEL_NN_CLIENT_ID / _CLIENT_SECRET / _REFRESH_TOKEN in the environment:
 *  - refreshes the token (a failure is reported as "login broken", never retried with anything else),
 *  - reads the channel title and its 50 newest uploads,
 *  - lists the Shorts published on --date (Africa/Johannesburg calendar day) and their privacy,
 *  - for every PUBLIC Short published in the last 28 days: views, engaged views (if the API offers it), average view
 *    duration and percentage, likes, shares, subscribers gained, and the retention curve with a diagnosis
 *    (scripts/analytics/retention.mjs: diagnose),
 *  - channel-level Shorts numbers for the last 28 days by country, by traffic source, by age group and gender, and by day.
 *
 * Honest limits, kept in the output on purpose:
 *  - YouTube Analytics data usually lags 1 to 3 days. "Yesterday" is often empty; the report says which latest day had data.
 *  - The Shorts feed "viewed vs swiped away" figure is not in the API (YouTube Studio only).
 *  - Private videos have no audience data.
 * It never uploads, edits or deletes anything, and never prints a token or a video's private data beyond its title and id.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { diagnose } from "../../scripts/analytics/retention.mjs";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const sast = (d) => new Date(d.getTime() + 2 * 3600e3).toISOString().slice(0, 10);
const DATE = arg("date", sast(new Date(Date.now() - 86400e3)));
const OUT = arg("out", "out");
const API = "https://www.googleapis.com/youtube/v3", AN = "https://youtubeanalytics.googleapis.com/v2/reports";

const get = async (url, token) => {
  const r = await fetch(url, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`HTTP ${r.status} ${j.error?.message || ""}`.trim());
  return j;
};
const seconds = (iso) => { const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || ""); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; };
const day = (offset) => new Date(Date.now() + offset * 86400e3).toISOString().slice(0, 10);

/** A login is either a numbered slot ("07" -> CHANNEL_07_*) or a named secret prefix ("RED_SPACE_FACTS" -> RED_SPACE_FACTS_*). */
const prefixOf = (slot) => (/^\d+$/.test(slot) ? `CHANNEL_${slot}` : slot);
async function accessToken(slot) {
  const P = prefixOf(slot);
  const id = process.env[`${P}_CLIENT_ID`], secret = process.env[`${P}_CLIENT_SECRET`], refresh = process.env[`${P}_REFRESH_TOKEN`];
  if (!(id && secret && refresh)) return { none: true };
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: "refresh_token" }), signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) return { error: j.error || `HTTP ${r.status}` };
  return { token: j.access_token };
}

/** Run an Analytics query; returns {headers, rows} or {error}. */
async function report(token, params) {
  try {
    const j = await get(`${AN}?ids=channel==MINE&${new URLSearchParams(params)}`, token);
    return { headers: (j.columnHeaders || []).map((h) => h.name), rows: j.rows || [] };
  } catch (e) { return { error: String(e.message).slice(0, 200) }; }
}
const asObjects = (r) => (r.rows || []).map((row) => Object.fromEntries(r.headers.map((h, i) => [h, row[i]])));

async function channel(slot) {
  const t = await accessToken(slot);
  if (t.none) return null;
  if (t.error) return { slot, status: "login broken", error: t.error };
  const token = t.token;
  const ch = (await get(`${API}/channels?part=snippet,contentDetails,statistics&mine=true`, token)).items?.[0];
  if (!ch) return { slot, status: "no channel for this login" };
  const list = await get(`${API}/playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}`, token);
  const ids = (list.items || []).map((i) => i.contentDetails.videoId);
  const vids = ids.length ? (await get(`${API}/videos?part=snippet,status,statistics,contentDetails&id=${ids.join(",")}`, token)).items || [] : [];
  const videos = vids.map((v) => ({
    id: v.id, title: v.snippet.title, published_utc: v.snippet.publishedAt, published_sast: sast(new Date(v.snippet.publishedAt)),
    privacy: v.status.privacyStatus, scheduled: !!v.status.publishAt, duration_s: seconds(v.contentDetails.duration),
    short: seconds(v.contentDetails.duration) <= 180, views: Number(v.statistics.viewCount || 0), likes: Number(v.statistics.likeCount || 0),
    comments: Number(v.statistics.commentCount || 0), tags: v.snippet.tags || [], description_start: (v.snippet.description || "").slice(0, 240),
  }));
  const start28 = day(-28), end = day(0);
  const shortsFilter = { filters: "creatorContentType==SHORTS" };

  // Per-video numbers for public Shorts from the last 28 days (and every Short published on DATE).
  const recent = videos.filter((v) => v.short && (v.published_sast >= start28 || v.published_sast === DATE));
  for (const v of recent) {
    if (v.privacy !== "public") { v.note = "not public: no audience data"; continue; }
    const q = { startDate: v.published_utc.slice(0, 10), endDate: end, filters: `video==${v.id}` };
    let s = await report(token, { ...q, metrics: "views,engagedViews,averageViewDuration,averageViewPercentage,likes,shares,subscribersGained" });
    if (s.error) s = await report(token, { ...q, metrics: "views,averageViewDuration,averageViewPercentage,likes,shares,subscribersGained" });
    if (s.error) { v.note = `analytics unavailable: ${s.error}`; continue; }
    v.analytics = asObjects(s)[0] || null;
    const c = await report(token, { ...q, metrics: "audienceWatchRatio", dimensions: "elapsedVideoTimeRatio" });
    v.diagnosis = c.error ? null : diagnose((c.rows || []).map(([x, y]) => [x, y]), v.duration_s);
    const geo = await report(token, { ...q, metrics: "views", dimensions: "country", sort: "-views", maxResults: 5 });
    v.top_countries = geo.error ? null : asObjects(geo);
    const src = await report(token, { ...q, metrics: "views", dimensions: "insightTrafficSourceType", sort: "-views" });
    v.traffic = src.error ? null : asObjects(src);
    if (!v.analytics) v.note = "no analytics rows yet (YouTube lag or too few views)";
  }

  // The Shorts-only filter (creatorContentType==SHORTS) was refused with HTTP 400 on 2026-12-24 for these channels, so each
  // channel-level query tries it first and falls back to all formats; the output says which one it got ("scope").
  const tryBoth = async (p) => { const a = await report(token, { ...p, ...shortsFilter }); if (!a.error) return { ...a, scope: "shorts" }; const b = await report(token, p); return { ...b, scope: "all formats", shorts_filter_error: a.error }; };
  const byCountry = await tryBoth({ startDate: start28, endDate: end, metrics: "views,averageViewDuration,averageViewPercentage", dimensions: "country", sort: "-views", maxResults: 15 });
  const byTraffic = await tryBoth({ startDate: start28, endDate: end, metrics: "views", dimensions: "insightTrafficSourceType", sort: "-views" });
  const byDemo = await report(token, { startDate: start28, endDate: end, metrics: "viewerPercentage", dimensions: "ageGroup,gender", sort: "-viewerPercentage" });
  const byDay = await tryBoth({ startDate: day(-10), endDate: end, metrics: "views,averageViewPercentage,subscribersGained", dimensions: "day", sort: "day" });
  const byType = await report(token, { startDate: start28, endDate: end, metrics: "views,averageViewPercentage", dimensions: "creatorContentType" });
  const days = asObjects(byDay);
  return {
    slot, status: "ok", channel: ch.snippet.title, channel_id: ch.id, subscribers: Number(ch.statistics.subscriberCount || 0),
    video_count: Number(ch.statistics.videoCount || 0), public_count: videos.filter((v) => v.privacy === "public").length,
    yesterday: { date: DATE, shorts: videos.filter((v) => v.short && v.published_sast === DATE).map((v) => v.id) },
    latest_day_with_data: days.filter((d) => d.views > 0).at(-1)?.day || null,
    shorts_28d: { scope: byCountry.scope, by_content_type: byType.error ? { error: byType.error } : asObjects(byType), by_country: byCountry.error ? { error: byCountry.error } : asObjects(byCountry), by_traffic: byTraffic.error ? { error: byTraffic.error } : asObjects(byTraffic), by_day: byDay.error ? { error: byDay.error } : days },
    demographics_28d: byDemo.error ? { error: byDemo.error } : asObjects(byDemo).slice(0, 8),
    recent_shorts: recent, newest_titles: videos.slice(0, 15).map((v) => ({ id: v.id, title: v.title, published_sast: v.published_sast, privacy: v.privacy, short: v.short, views: v.views })),
  };
}

function md(all) {
  const L = [`# Daily Shorts analytics for ${DATE} (SAST)`, "", `Generated ${new Date().toISOString()}. Read-only. Analytics usually lag 1 to 3 days; swipe-away rate is Studio-only.`, ""];
  for (const c of all) {
    L.push(`## Slot ${c.slot}: ${c.channel || c.status}${c.error ? ` (${c.error})` : ""}`, "");
    if (c.status !== "ok") continue;
    L.push(`Subscribers ${c.subscribers}; uploads ${c.video_count}; public among newest 50: ${c.public_count}. Latest day with Shorts views: ${c.latest_day_with_data || "none in last 10 days"}.`);
    L.push(`Shorts published ${DATE}: ${c.yesterday.shorts.length ? c.yesterday.shorts.join(", ") : "none"}.`);
    const bc = c.shorts_28d.by_country; if (Array.isArray(bc)) L.push(`Top countries 28d (${c.shorts_28d.scope}): ${bc.slice(0, 8).map((r) => `${r.country} ${r.views} (${Math.round(r.averageViewPercentage)}% viewed)`).join(", ") || "none"}.`);
    const bt = c.shorts_28d.by_traffic; if (Array.isArray(bt)) L.push(`Traffic 28d: ${bt.map((r) => `${r.insightTrafficSourceType} ${r.views}`).join(", ") || "none"}.`);
    const dm = c.demographics_28d; if (Array.isArray(dm)) L.push(`Audience 28d: ${dm.map((r) => `${r.gender} ${r.ageGroup} ${r.viewerPercentage}%`).join(", ") || "none"}.`);
    L.push("");
    for (const v of c.recent_shorts) {
      L.push(`- ${v.published_sast} ${v.privacy} ${v.duration_s}s "${v.title}" (${v.id}) views ${v.views}${v.analytics ? `, avg viewed ${Math.round(v.analytics.averageViewPercentage)}% (${v.analytics.averageViewDuration}s)${v.analytics.engagedViews != null ? `, engaged ${v.analytics.engagedViews}` : ""}, subs +${v.analytics.subscribersGained}` : ""}${v.diagnosis ? `; weakest part ${v.diagnosis.weakest_segment}, still watching at 3s ${Math.round(v.diagnosis.at_3s * 100)}%, end ${Math.round(v.diagnosis.at_end * 100)}%` : ""}${v.top_countries ? `; countries ${v.top_countries.map((r) => `${r.country} ${r.views}`).join(" ")}` : ""}${v.note ? `; ${v.note}` : ""}`);
    }
    L.push("");
  }
  return L.join("\n");
}

// Numbered slots 01..60, then any named logins (RED_SPACE_FACTS_REFRESH_TOKEN etc.) the workflow passes in.
const named = Object.keys(process.env).filter((k) => k.endsWith("_REFRESH_TOKEN") && !k.startsWith("CHANNEL_") && process.env[k]).map((k) => k.slice(0, -"_REFRESH_TOKEN".length)).sort();
const slots = [...Array.from({ length: 60 }, (_, i) => String(i + 1).padStart(2, "0")), ...named];
const all = [];
for (const s of slots) { try { const r = await channel(s); if (r) all.push(r); } catch (e) { all.push({ slot: s, status: "error", error: String(e.message).slice(0, 200) }); } }
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "analytics.json"), JSON.stringify({ date: DATE, generated_at: new Date().toISOString(), channels: all }, null, 2));
writeFileSync(join(OUT, "ANALYTICS.md"), md(all));
// No console output of the report: the repo and its logs are public. The workflow seals out/ instead.
