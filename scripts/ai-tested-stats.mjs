// Read-only: prints views/likes/comments for every video on the AI Tested channel (credentials in env), plus
// retention numbers when the token's scope allows the YouTube Analytics API. Never writes to YouTube.
const { CH02_CLIENT_ID: id, CH02_CLIENT_SECRET: secret, CH02_REFRESH_TOKEN: rt } = process.env;
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: rt, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) { console.log("TOKEN FAIL", JSON.stringify(tok)); process.exit(1); }
const H = { authorization: "Bearer " + tok.access_token };
const get = async (u) => { const r = await fetch(u, { headers: H }); const j = await r.json().catch(() => ({})); return { status: r.status, j }; };
console.log("scope:", tok.scope);
const ch = await get("https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true");
const c = ch.j.items?.[0]; console.log("channel:", c?.id, c?.snippet?.title, JSON.stringify(c?.statistics));
const up = c?.contentDetails?.relatedPlaylists?.uploads; const ids = []; let pt = "";
do { const p = await get(`https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${up}${pt}`); (p.j.items || []).forEach((i) => ids.push(i.contentDetails.videoId)); pt = p.j.nextPageToken ? "&pageToken=" + p.j.nextPageToken : ""; } while (pt);
const rows = [];
for (let i = 0; i < ids.length; i += 50) { const v = await get(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,status,contentDetails&id=${ids.slice(i, i + 50).join(",")}`); for (const x of v.j.items || []) rows.push({ id: x.id, title: x.snippet.title, published: x.snippet.publishedAt.slice(0, 16), privacy: x.status.privacyStatus, dur: x.contentDetails.duration, views: +x.statistics.viewCount || 0, likes: +x.statistics.likeCount || 0, comments: +x.statistics.commentCount || 0 }); }
rows.sort((a, b) => a.published.localeCompare(b.published));
console.log("VIDEOS"); for (const r of rows) console.log(JSON.stringify(r));
const end = new Date().toISOString().slice(0, 10);
for (const r of rows.filter((r) => r.privacy === "public")) {
  const q = `https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=2026-09-01&endDate=${end}&metrics=views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,subscribersGained,shares&filters=video==${r.id}`;
  const a = await get(q); console.log("ANALYTICS", r.id, a.status, JSON.stringify(a.status === 200 ? a.j.rows : a.j.error?.message));
}
