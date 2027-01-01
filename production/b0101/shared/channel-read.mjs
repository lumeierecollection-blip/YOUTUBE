// Read-only: channel profile, uploads and analytics for the eight channels. Logs no metric; output is encrypted.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { publicEncrypt, randomBytes, createCipheriv, constants } from "node:crypto";
const DATA = "https://www.googleapis.com/youtube/v3", AN = "https://youtubeanalytics.googleapis.com/v2/reports";
const KEYS = ["HP", "AIT", "TLC", "RL", "RSF", "DL", "GM", "MVL"];
const today = new Date().toISOString().slice(0, 10);
async function get(url, token) {
  const r = await fetch(url, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`HTTP ${r.status} ${j.error?.errors?.[0]?.reason || ""}`.trim());
  return j;
}
async function login(k) {
  const e = process.env;
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({
    client_id: e[`${k}_ID`] || "", client_secret: e[`${k}_SECRET`] || "", refresh_token: e[`${k}_TOKEN`] || "", grant_type: "refresh_token" }) });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw new Error(`token refresh failed: ${j.error || r.status}`);
  return j.access_token;
}
const out = {};
for (const k of KEYS) {
  try {
    const t = await login(k);
    const ch = (await get(`${DATA}/channels?part=snippet,statistics,contentDetails,brandingSettings&mine=true`, t)).items[0];
    const ids = []; let page = "";
    for (let i = 0; i < 4; i++) {
      const l = await get(`${DATA}/playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}${page}`, t);
      ids.push(...(l.items || []).map((x) => x.contentDetails.videoId));
      if (!l.nextPageToken) break; page = `&pageToken=${l.nextPageToken}`;
    }
    const videos = [];
    for (let i = 0; i < ids.length; i += 50) for (const v of (await get(`${DATA}/videos?part=snippet,status,statistics,contentDetails&id=${ids.slice(i, i + 50).join(",")}`, t)).items || [])
      videos.push({ id: v.id, title: v.snippet.title, description: v.snippet.description.slice(0, 400), tags: v.snippet.tags, published: v.snippet.publishedAt,
        privacy: v.status.privacyStatus, duration: v.contentDetails.duration, stats: v.statistics });
    const errors = [];
    const report = async (q) => { try { return await get(`${AN}?ids=channel==MINE&startDate=2025-01-01&endDate=${today}&${q}`, t); } catch (e) { errors.push(e.message); return null; } };
    const perVideo = (await report("dimensions=video&metrics=views,engagedViews,averageViewDuration,averageViewPercentage,likes,shares,comments,subscribersGained&sort=-views&maxResults=100"))?.rows;
    const traffic = (await report("dimensions=insightTrafficSourceType&metrics=views&sort=-views"))?.rows;
    const search = (await report("dimensions=insightTrafficSourceDetail&filters=insightTrafficSourceType==YT_SEARCH&metrics=views&sort=-views&maxResults=25"))?.rows;
    const ages = (await report("dimensions=ageGroup,gender&metrics=viewerPercentage"))?.rows;
    const countries = (await report("dimensions=country&metrics=views&sort=-views&maxResults=10"))?.rows;
    const curves = {};
    for (const v of videos.filter((v) => v.privacy === "public").sort((a, b) => b.published.localeCompare(a.published)).slice(0, 25)) {
      const c = await report(`filters=video==${v.id}&dimensions=elapsedVideoTimeRatio&metrics=audienceWatchRatio`);
      if (c?.rows?.length) curves[v.id] = c.rows; else if (!c) break;
    }
    out[k] = { title: ch.snippet.title, description: ch.snippet.description, keywords: ch.brandingSettings?.channel?.keywords, stats: ch.statistics, videos, perVideo, traffic, search, ages, countries, curves, errors: [...new Set(errors)] };
    console.log(`${k}: read`);
  } catch (e) { out[k] = { failed: e.message }; console.log(`${k}: FAILED (${e.message})`); }
}
const key = randomBytes(32), iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key, iv);
const body = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
mkdirSync("out", { recursive: true });
writeFileSync("out/data.json", JSON.stringify({ key: publicEncrypt({ key: readFileSync(new URL("./session.pub.pem", import.meta.url)), padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, key).toString("base64"),
  iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), body: body.toString("base64") }));
