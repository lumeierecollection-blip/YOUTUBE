#!/usr/bin/env node
/**
 * Release ONE owner-approved video (seven-approve.yml). Never runs without a committed approval file naming the video id.
 *   node approve.mjs <approval.json> <review-record.json> <expect_channel> <out-record.json>
 * Credentials: env CH_CLIENT_ID / CH_CLIENT_SECRET / CH_REFRESH_TOKEN for the video's channel.
 * Shorts: privacyStatus private -> public. Long-form: stays private with status.publishAt = <slot date>T20:00:00Z (22:00 SAST).
 * Before changing anything it re-reads the video and requires: same channel as the login (title check + channelId), same title as the
 * review record, currently private, not already scheduled, upload not failed/rejected. Afterwards it reads back and requires the
 * target state. Test videos (record.test) can never be approved.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function planApproval(approval, record, now = new Date()) {
  const no = (m) => { throw new Error(`refused: ${m}`); };
  if (!record) no("no review record for this slot");
  if (record.test || approval.request_id?.includes("test")) no("test videos are never approved");
  if (record.status !== "uploaded_private") no(`review record status is ${record.status}, not uploaded_private`);
  const vid = record.video?.video_id;
  if (!vid || vid !== approval.video_id) no("approval video_id does not match the review record for this slot");
  for (const k of ["request_id", "channel", "format"]) if (record[k] !== approval[k]) no(`${k} differs from the review record`);
  if (record.slot?.date !== approval.slot?.date || record.slot?.kind !== approval.slot?.kind) no("slot differs from the review record");
  if (approval.format === "short") return { action: "public", video_id: vid, title: record.title };
  const at = new Date(`${approval.slot.date}T20:00:00Z`);
  if (at.getTime() < now.getTime() + 30 * 60e3) no(`long-form release ${at.toISOString()} is past or under 30 minutes away; slip rule: it moves to the channel's next long-form slot (new request)`);
  return { action: "schedule", video_id: vid, title: record.title, publish_at: at.toISOString() };
}

async function main() {
  const [apPath, recPath, expect, outPath] = process.argv.slice(2);
  const approval = JSON.parse(readFileSync(apPath, "utf8"));
  const record = JSON.parse(readFileSync(recPath, "utf8"));
  const out = { stage: "approve", pass: false, video_id: approval.video_id, request_id: approval.request_id, owner_yes: approval.owner_yes, approved_at: approval.approved_at };
  const done = (code, extra = {}) => { Object.assign(out, extra, { recorded_at: new Date().toISOString() }); writeFileSync(outPath, JSON.stringify(out, null, 1)); console.log(`approve: ${out.pass ? "done" : `stopped: ${out.reason}`}`); process.exit(code); };
  let plan;
  try { plan = planApproval(approval, record); } catch (e) { done(1, { reason: e.message }); }
  out.plan = { action: plan.action, publish_at: plan.publish_at || null };

  const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: process.env.CH_CLIENT_ID || "", client_secret: process.env.CH_CLIENT_SECRET || "", refresh_token: process.env.CH_REFRESH_TOKEN || "", grant_type: "refresh_token" }) })).json();
  if (!tok.access_token) done(1, { reason: `token refresh failed: ${tok.error || "unknown"}` });
  const auth = { Authorization: `Bearer ${tok.access_token}` };
  const me = await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: auth })).json();
  const ch = me.items?.[0]; const chTitle = ch?.snippet?.title || "";
  if (!chTitle.toLowerCase().includes(String(expect).toLowerCase())) done(2, { reason: `login's channel "${chTitle}" does not contain "${expect}"` });
  out.channel = chTitle;

  const read = async () => (await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status,snippet&id=${plan.video_id}`, { headers: auth })).json()).items?.[0];
  const v = await read();
  if (!v) done(1, { reason: "video not found on this login (deleted, or another channel)" });
  if (v.snippet.channelId !== ch.id) done(1, { reason: "video belongs to another channel" });
  if (v.snippet.title !== plan.title) done(1, { reason: "video title differs from the review record (wrong id?)" });
  if (v.status.privacyStatus !== "private") done(1, { reason: `video is ${v.status.privacyStatus}, expected private before approval` });
  if (v.status.publishAt) done(1, { reason: "video is already scheduled" });
  if (["failed", "rejected", "deleted"].includes(v.status.uploadStatus)) done(1, { reason: `upload status ${v.status.uploadStatus}` });

  // videos.update replaces the whole status part, so send the current values back with only privacy/publishAt changed.
  const s = v.status;
  const status = { privacyStatus: plan.action === "public" ? "public" : "private", embeddable: s.embeddable, license: s.license,
    publicStatsViewable: s.publicStatsViewable, selfDeclaredMadeForKids: s.selfDeclaredMadeForKids ?? s.madeForKids ?? false,
    ...(plan.action === "schedule" ? { publishAt: plan.publish_at } : {}) };
  const upd = await fetch("https://www.googleapis.com/youtube/v3/videos?part=status", { method: "PUT", headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ id: plan.video_id, status }) });
  if (!upd.ok) done(1, { reason: `videos.update ${upd.status}: ${(await upd.text()).slice(0, 300)}` });

  const after = (await read())?.status || {};
  out.read_back = { privacy: after.privacyStatus, publish_at: after.publishAt || null };
  const ok = plan.action === "public" ? after.privacyStatus === "public"
    : after.privacyStatus === "private" && after.publishAt && new Date(after.publishAt).getTime() === new Date(plan.publish_at).getTime();
  done(ok ? 0 : 1, ok ? { pass: true, state: plan.action === "public" ? "public" : "scheduled" } : { reason: `read-back did not show the target state: ${JSON.stringify(out.read_back)}` });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
