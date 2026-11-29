// Uploads the videos in ./in (meta.json + <key>.mp4 + <key>-thumb.jpg) as PRIVATE to one expected channel.
// No publishAt, no queue entry: nothing here can make a video public. Re-running skips titles already on the channel.
import { readFileSync, statSync, openAsBlob } from "node:fs";
const EXPECT = "UCUVHRlp26j2gN_W9wgoQAxw"; // slot 3
const API = "https://www.googleapis.com/youtube/v3";
const die = (m) => { console.error("ERROR: " + m); process.exit(1); };
const must = async (res, what) => { if (!res.ok) die(`${what}: HTTP ${res.status} ${(await res.text()).slice(0, 400)}`); return res; };

const tok = await (await must(await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({
  client_id: process.env.CLIENT_ID, client_secret: process.env.CLIENT_SECRET, refresh_token: process.env.REFRESH_TOKEN, grant_type: "refresh_token" }) }), "token")).json();
const auth = { authorization: "Bearer " + tok.access_token };
const get = async (path) => (await must(await fetch(API + path, { headers: auth }), path.split("?")[0])).json();

const ch = (await get("/channels?part=snippet,contentDetails,status&mine=true")).items?.[0];
if (!ch || ch.id !== EXPECT) die("this login does not open the expected channel; nothing uploaded");
console.log("channel confirmed:", ch.snippet.title, "| long uploads:", ch.status?.longUploadsStatus);

// the first (older) uploads stay on the channel; they must not make the new versions be skipped
const OLDER = new Set(["ceOqldrZrlE", "ah3hiwjfRKU", "bc1-_5FiiSs", "-PAwWwrKX3Y"]);
const have = new Map();
let page = "";
do {
  const res = await fetch(`${API}/playlistItems?part=snippet&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}${page ? "&pageToken=" + page : ""}`, { headers: auth });
  if (res.status === 404) break; // a channel with no uploads has no playlist yet
  const j = await (await must(res, "list uploads")).json();
  for (const it of j.items || []) if (!OLDER.has(it.snippet.resourceId.videoId)) have.set(it.snippet.title, it.snippet.resourceId.videoId);
  page = j.nextPageToken || "";
} while (page);
console.log("videos already on the channel:", have.size);

const meta = JSON.parse(readFileSync("in/meta.json", "utf8"));
let failed = 0;
for (const m of meta) {
  if (have.has(m.title)) { console.log(`${m.key}: already there, skipped (${have.get(m.title)})`); continue; }
  const file = `in/${m.key}.mp4`, size = statSync(file).size;
  const body = { snippet: { title: m.title, description: m.description, tags: m.tags, categoryId: m.categoryId, defaultLanguage: "en", defaultAudioLanguage: "en-US" },
    status: { privacyStatus: "private", selfDeclaredMadeForKids: false, containsSyntheticMedia: false, license: "youtube", embeddable: true } };
  const start = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=false",
    { method: "POST", headers: { ...auth, "content-type": "application/json", "x-upload-content-type": "video/mp4", "x-upload-content-length": String(size) }, body: JSON.stringify(body) });
  if (!start.ok) { console.error(`${m.key}: could not start: HTTP ${start.status} ${(await start.text()).slice(0, 400)}`); failed++; continue; }
  const put = await fetch(start.headers.get("location"), { method: "PUT", headers: { "content-type": "video/mp4", "content-length": String(size) }, body: await openAsBlob(file) });
  if (!put.ok) { console.error(`${m.key}: upload failed: HTTP ${put.status} ${(await put.text()).slice(0, 400)}`); failed++; continue; }
  const vid = (await put.json()).id;
  const seen = (await get(`/videos?part=status&id=${vid}`)).items?.[0]?.status;
  console.log(`${m.key}: uploaded ${vid} | privacy now: ${seen?.privacyStatus} | publishAt: ${seen?.publishAt || "none"}`);
  if (seen?.privacyStatus !== "private") die(`${vid} is not private; check it in Studio now`);
  const th = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${vid}&uploadType=media`,
    { method: "POST", headers: { ...auth, "content-type": "image/jpeg" }, body: readFileSync(`in/${m.key}-thumb.jpg`) });
  console.log(`${m.key}: thumbnail ${th.ok ? "set" : "NOT set: HTTP " + th.status + " " + (await th.text()).slice(0, 250)}`);
}
if (failed) die(`${failed} upload(s) failed`);
