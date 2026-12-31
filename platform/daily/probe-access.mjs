#!/usr/bin/env node
/**
 * Read-only access check, safe for a public log: for each channel says whether the login still refreshes, which scopes it holds
 * and whether YouTube Analytics answers. Prints no token, no metric and no video ID.
 */
const CHANNELS = [["HP", "Hidden Past"], ["AIT", "AI Tested"], ["TLC", "The Last Clause"], ["RL", "Rival Lines"], ["RSF", "Red Space Facts"], ["DL", "Dopamine Loop"], ["GM", "Gray Matter"], ["MVL", "Marvel"]];
const get = async (url, init) => { const r = await fetch(url, { ...init, signal: AbortSignal.timeout(30000) }); return { ok: r.ok, status: r.status, body: await r.json().catch(() => ({})) }; };
const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
let bad = 0;
for (const [key, name] of CHANNELS) {
  const id = process.env[`${key}_ID`], secret = process.env[`${key}_SECRET`], refresh = process.env[`${key}_TOKEN`];
  if (!(id && secret && refresh)) { console.log(`${name}: login secrets missing`); bad++; continue; }
  const t = await get("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: "refresh_token" }) });
  if (!t.body.access_token) { console.log(`${name}: token refresh FAILED (${t.body.error || t.status})`); bad++; continue; }
  const auth = { headers: { authorization: `Bearer ${t.body.access_token}` } };
  const info = await get("https://oauth2.googleapis.com/tokeninfo", { method: "POST", body: new URLSearchParams({ access_token: t.body.access_token }) });
  const scopes = String(info.body.scope || "").split(" ").filter(Boolean).map((s) => s.split("/auth/")[1] || s).sort();
  const ch = await get("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", auth);
  const an = await get(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=${day(28)}&endDate=${day(1)}&metrics=views`, auth);
  const why = an.ok ? "OK" : `NO (HTTP ${an.status}: ${String(an.body.error?.message || "").replace(/https?:\S+/g, "").replace(/\d{6,}/g, "<project>").slice(0, 110)})`;
  console.log(`${name}: channel="${ch.body.items?.[0]?.snippet?.title || "?"}" analytics=${why} scopes=${scopes.join(",")}`);
  if (!an.ok) bad++;
}
console.log(`${bad} of ${CHANNELS.length} channels need attention`);
