#!/usr/bin/env node
/**
 * Upload ONE verified new Short as PRIVATE and read it back from YouTube.
 * Hard gates (all must pass before any bytes are sent):
 *   - matching independent QA verdict PASS with empty defects and equal file size
 *   - production_id on the exact expected allowlist
 *   - OAuth refresh succeeds and channels.list?mine=true equals expected_channel_id
 * Never prints credentials or tokens; report contains IDs and privacy readback only.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [renderDir, qaDir, scriptPath, outReport] = process.argv.slice(2);
const item = process.env.ITEM;
const prefix = process.env.CRED_PREFIX;
const expectedChannelId = process.env.EXPECTED_CHANNEL_ID;
const expectedChannelTitle = process.env.EXPECTED_CHANNEL_TITLE;
const expectedProductionId = process.env.EXPECTED_PRODUCTION_ID;
const renderRun = process.env.RENDER_RUN;
const qaRun = process.env.QA_RUN;

const config = {
  hp: { id: 'HP-NS-20261229-OPB' },
  ait: { id: 'AIT-NS-20261229-CTXWINDOW' },
  tlc: { id: 'TLC-NS-20261229-ARBITRATION-OPT-OUT' },
  rl: { id: 'RL-NS-20261229-OFFSIDE-TRAP' },
  dl: { id: 'DL-NS-20261229-VARIABLE-RATIO' },
  gm: { id: 'GM-NS-20261229-REFLEX-ARC' },
  rsf: { id: 'RSF-NS-20261229-OLYMPUS-MONS' },
  mvl: { id: 'MVL-NS-20261229-MJOLNIR-WORTHY' },
};
if (!config[item] || config[item].id !== expectedProductionId) {
  throw new Error(`item/production_id allowlist mismatch: ${item} / ${expectedProductionId}`);
}

const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
if (script.production_id !== expectedProductionId || script.privacy !== 'private') {
  throw new Error('script.json production_id or privacy mismatch');
}
const qa = JSON.parse(fs.readFileSync(path.join(qaDir, 'qa.json'), 'utf8'));
if (qa.verdict !== 'PASS' || !Array.isArray(qa.defects) || qa.defects.length !== 0) {
  throw new Error('independent QA did not PASS');
}
const mp4 = fs.readdirSync(renderDir).filter(f => f.endsWith('.mp4'))
  .filter(f => !f.includes('/seg') && !f.includes('video_silent'))[0];
if (!mp4) throw new Error('no final mp4 in render artifact');
const mp4Path = path.join(renderDir, mp4);
const bytes = fs.readFileSync(mp4Path);
if (bytes.length !== qa.stream.size_bytes) {
  throw new Error(`QA/render size mismatch: ${bytes.length} vs ${qa.stream.size_bytes}`);
}
const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');

const cid = process.env[prefix + '_CLIENT_ID'];
const cs = process.env[prefix + '_CLIENT_SECRET'];
const rt = process.env[prefix + '_REFRESH_TOKEN'];
if (!cid || !cs || !rt) throw new Error('missing credentials for ' + prefix);
const tokRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ client_id: cid, client_secret: cs, refresh_token: rt, grant_type: 'refresh_token' })
});
const tok = await tokRes.json();
if (!tokRes.ok) throw new Error('token refresh failed: ' + (tok.error || tokRes.status));
const scopes = String(tok.scope || '').split(' ');
if (!scopes.includes('https://www.googleapis.com/auth/youtube.upload') &&
    !scopes.includes('https://www.googleapis.com/auth/youtube') &&
    !scopes.includes('https://www.googleapis.com/auth/youtube.force-ssl')) {
  throw new Error('token lacks upload scope');
}
const auth = { Authorization: 'Bearer ' + tok.access_token };

const chRes = await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', { headers: auth });
const ch = await chRes.json();
if (!chRes.ok) throw new Error('channels.list failed: ' + (ch.error?.status || chRes.status));
const mine = (ch.items || []).map(i => ({ id: i.id, title: i.snippet?.title }));
if (!mine.some(c => c.id === expectedChannelId)) {
  throw new Error('credential does NOT belong to expected channel ' + expectedChannelId + '; got ' + JSON.stringify(mine));
}

const description = [script.hook || '', '', 'Topic: ' + script.topic, '', 'Sources:', ...(script.sources || []).map(s => '- ' + s), '', '#Shorts #' + String(script.channel || '').replace(/[^A-Za-z0-9]/g, '')].join('\n');
const metadata = {
  snippet: {
    title: script.title,
    description,
    tags: ['shorts', String(script.channel || '').toLowerCase(), ...String(script.slug || '').split('-').slice(0, 5)],
    categoryId: '22',
  },
  status: { privacyStatus: 'private', selfDeclaredMadeForKids: false },
};
const boundary = '----ytupload' + crypto.randomBytes(12).toString('hex');
const head = Buffer.from(
  `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
  `--${boundary}\r\nContent-Type: video/mp4\r\n\r\n`
);
const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
const body = Buffer.concat([head, bytes, tail]);

const insRes = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?part=snippet,status&uploadType=multipart', {
  method: 'POST',
  headers: { ...auth, 'Content-Type': 'multipart/related; boundary=' + boundary },
  body,
});
const ins = await insRes.json();
if (!insRes.ok) throw new Error('videos.insert failed: ' + JSON.stringify(ins.error));
const videoId = ins.id;

const readRes = await fetch('https://www.googleapis.com/youtube/v3/videos?part=status,snippet&id=' + encodeURIComponent(videoId), { headers: auth });
const read = await readRes.json();
if (!readRes.ok) throw new Error('readback failed: ' + JSON.stringify(read.error));
const itemRead = (read.items || [])[0];
if (!itemRead || itemRead.status?.privacyStatus !== 'private' || itemRead.snippet?.title !== script.title) {
  throw new Error('PRIVATE readback failed: ' + JSON.stringify(itemRead));
}

const report = {
  item,
  production_id: expectedProductionId,
  channel_id: expectedChannelId,
  channel_title: expectedChannelTitle,
  reached_channels: mine,
  video_id: videoId,
  title: itemRead.snippet.title,
  privacy_readback: itemRead.status.privacyStatus,
  sha256,
  size_bytes: bytes.length,
  render_run: renderRun,
  qa_run: qaRun,
  upload_scopes: scopes,
  uploaded_at: new Date().toISOString(),
};
fs.writeFileSync(outReport, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
