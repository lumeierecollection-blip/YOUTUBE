// Deletes ONE private Rival Lines video the owner asked to remove (2026-12-15: the Wirtz episode uploaded by mistake, 0Lw9iGyvvoE).
// Guards: the id is fixed here, the token must belong to Rival Lines, the video must be on that channel and private. Anything else aborts.
// env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN (the CHANNEL_04_* secrets)
const ID = "0Lw9iGyvvoE";
const { YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN } = process.env;
const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: YT_CLIENT_ID, client_secret: YT_CLIENT_SECRET, refresh_token: YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) throw new Error(`token refresh failed: ${tok.error || ""}`);
const auth = { authorization: `Bearer ${tok.access_token}` };
const me = (await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: auth })).json()).items?.[0];
if (!me || (!/rivallines/i.test(me.snippet.customUrl || "") && !/rival lines/i.test(me.snippet.title || ""))) throw new Error(`token is not Rival Lines: ${me?.snippet?.title}`);
const v = (await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,status&id=${ID}`, { headers: auth })).json()).items?.[0];
if (!v) { console.log(`video ${ID} not found: already deleted or not visible`); process.exit(0); }
if (v.snippet.channelId !== me.id) throw new Error(`video ${ID} is on another channel (${v.snippet.channelId}); aborting`);
if (v.status.privacyStatus !== "private") throw new Error(`video ${ID} is ${v.status.privacyStatus}, not private; aborting`);
const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?id=${ID}`, { method: "DELETE", headers: auth });
if (r.status !== 204) throw new Error(`delete returned ${r.status}: ${await r.text()}`);
console.log(`deleted ${ID} ("${v.snippet.title}") from ${me.snippet.title}`);
