// Usage: node scripts/gate-visual-baseline.mjs --channel <key> --composition <id> --video <mp4> [--fallback-engine <name>] [--json out.json]
// Exit 0 = pass, 1 = a rule failed, 2 = bad input or ffmpeg failure, 3 = BLOCKED (channel has no approved baseline).
// WHAT THIS PROVES: the composition is one the owner approved for this channel, it is not a forbidden legacy one, and the
// rendered video measures like the approved baseline (few hard cuts, no long frozen stretch, real frame-to-frame motion).
// It does NOT prove the video looks good or is not a slideshow in every case: frames must still be looked at.
// RBL is a new check prefix; add it to CHECK-REGISTER.md section 0.3 when this branch is reviewed for merge.
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const argv = process.argv.slice(2);
const arg = (n) => { const i = argv.indexOf(n); return i > -1 ? argv[i + 1] : undefined; };
const channel = arg("--channel"), comp = arg("--composition"), video = arg("--video"), fallback = arg("--fallback-engine"), jsonOut = arg("--json");
if (!channel || !comp || !video || !fs.existsSync(video)) { console.error("usage: gate-visual-baseline.mjs --channel <key> --composition <id> --video <mp4> [--fallback-engine <name>] [--json out.json]"); process.exit(2); }

const cfg = JSON.parse(fs.readFileSync(new URL("../config/visual-baselines.json", import.meta.url), "utf8"));
const ch = cfg.channels[channel] || cfg.default_for_unlisted_channels;
const out = { channel, composition: comp, video, status: ch.status, findings: [], measured: {}, pass: false, blocked: false, human_look: "NOT DONE" };
const done = (code) => { out.pass = code === 0; if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(out, null, 2)); console.log(JSON.stringify(out, null, 2)); process.exit(code); };

if ((ch.forbidden_compositions || []).includes(comp)) { out.findings.push(`RBL-1 composition ${comp} is a forbidden legacy composition for ${channel}`); done(1); }
if (ch.status !== "approved") { out.blocked = true; out.findings.push(`RBL-2 BLOCKED: ${channel} has no approved visual baseline (status ${ch.status}); no composition may be used until a benchmark is approved. No fallback to an old template.`); done(3); }
if (!ch.approved_compositions.includes(comp)) out.findings.push(`RBL-3 composition ${comp} is not in the approved list ${JSON.stringify(ch.approved_compositions)}`);
if (fallback && !(ch.fallback_engines || []).includes(fallback)) out.findings.push(`RBL-4 fallback engine '${fallback}' is not documented for ${channel} (allowed: ${JSON.stringify(ch.fallback_engines || [])}); stop and report BLOCKED instead`);

const ff = (vf) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", video, "-vf", vf, "-an", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], { encoding: "utf8" });
const dur = Number(String(probe.stdout).trim());
if (!Number.isFinite(dur)) { console.error("ffprobe failed"); process.exit(2); }
const cuts = (String(ff("select='gt(scene,0.4)',showinfo").stderr).match(/pts_time/g) || []).length;
const fz = [...String(ff("freezedetect=n=0.003:d=0.5").stderr).matchAll(/freeze_duration: ([\d.]+)/g)].map((m) => Number(m[1]));
const ydif = [...String(ff("scale=96:-1,signalstats,metadata=print:key=lavfi.signalstats.YDIF").stderr).matchAll(/YDIF=([\d.]+)/g)].map((m) => Number(m[1]));
if (!ydif.length) { console.error("no frames measured"); process.exit(2); }
const m = ch.measured;
out.measured = { duration_s: Math.round(dur * 100) / 100, hard_cuts: cuts, longest_freeze_s: fz.length ? Math.max(...fz) : 0, mean_ydif: Math.round((ydif.reduce((a, b) => a + b, 0) / ydif.length) * 100) / 100 };
if (dur < m.duration_s[0] || dur > m.duration_s[1]) out.findings.push(`RBL-5 duration ${out.measured.duration_s}s outside ${m.duration_s[0]}-${m.duration_s[1]}`);
if (cuts > m.hard_cuts_max) out.findings.push(`RBL-6 ${cuts} hard cuts, baseline allows ${m.hard_cuts_max} (the approved grammar is one continuous camera)`);
if (out.measured.longest_freeze_s > m.longest_freeze_s_max) out.findings.push(`RBL-7 frozen stretch ${out.measured.longest_freeze_s}s exceeds ${m.longest_freeze_s_max}s (static slide)`);
if (out.measured.mean_ydif < m.mean_ydif_min) out.findings.push(`RBL-8 mean frame difference ${out.measured.mean_ydif} below ${m.mean_ydif_min} (not enough motion)`);
done(out.findings.length ? 1 : 0);
