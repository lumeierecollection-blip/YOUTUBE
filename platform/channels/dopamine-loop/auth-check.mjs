#!/usr/bin/env node
// Read-only check (owner's ask, 26 Dec 2026): is the secret DOPAMINE_LOOP_REFRESH set, and does it log into the Dopamine Loop channel?
// Prints only yes/no answers, the client slot that worked and whether the channel handle is @dopamineloop1. No secret value, title list,
// video count or channel ID is printed or written anywhere. Changes nothing on YouTube.
const raw = (process.env.DOPAMINE_LOOP_REFRESH || "").trim();
const say = (k, v) => console.log(`${k}: ${v}`);
say("secret DOPAMINE_LOOP_REFRESH is set", raw ? "yes" : "no");
if (!raw) process.exit(0);
let tok = raw, own = {};
if (raw.startsWith("{")) { try { const j = JSON.parse(raw); tok = j.refresh_token || ""; own = { client_id: j.client_id, client_secret: j.client_secret }; say("secret format", "JSON with " + ["refresh_token", "client_id", "client_secret"].filter((k) => j[k]).join(", ")); } catch { say("secret format", "starts with { but is not valid JSON"); process.exit(0); } }
else say("secret format", "plain token");
const clients = [];
if (own.client_id && own.client_secret) clients.push(["the secret's own client", own]);
if (process.env.DOPAMINE_LOOP_CLIENT_ID && process.env.DOPAMINE_LOOP_CLIENT_SECRET) clients.push(["DOPAMINE_LOOP_ID and DOPAMINE_LOOP_SECRET", { client_id: process.env.DOPAMINE_LOOP_CLIENT_ID, client_secret: process.env.DOPAMINE_LOOP_CLIENT_SECRET }]);
for (let n = 1; n <= 60; n++) { const k = String(n).padStart(2, "0"), id = process.env[`CHANNEL_${k}_CLIENT_ID`], sec = process.env[`CHANNEL_${k}_CLIENT_SECRET`]; if (id && sec && !clients.some(([, c]) => c.client_id === id)) clients.push([`CHANNEL_${k} client`, { client_id: id, client_secret: sec }]); }
say("OAuth clients to try", clients.length);
for (const [name, c] of clients) {
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ ...c, refresh_token: tok, grant_type: "refresh_token" }) });
  if (!r.ok) continue;
  const at = (await r.json()).access_token;
  say("login works", `yes, with ${name}`);
  const ch = await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { authorization: `Bearer ${at}` } })).json();
  const it = ch.items?.[0];
  say("login reaches a YouTube channel", it ? "yes" : "no");
  if (it) say("channel is @dopamineloop1", String(it.snippet?.customUrl || "").toLowerCase() === "@dopamineloop1" ? "yes" : "no (it reaches a different channel)");
  const sc = (await (await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${at}`)).json()).scope || "";
  say("can upload (youtube.upload or youtube scope)", /youtube\.upload|auth\/youtube( |$)/.test(sc) ? "yes" : "no");
  process.exit(0);
}
say("login works", "no: the token was refused with every OAuth client on record (it may need its client ID and secret saved too)");
