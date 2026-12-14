#!/usr/bin/env node
/**
 * Props builder for "pitch" SX Shorts (KIND === "pitch" in the spec): every scene is the animated pitch itself
 * (src/skills/remotion-render/channels/sx-pitch/compositions.jsx), not a text/photo card (that is platform/shorts-sx/build.mjs, for
 * the other SX specs). Turns a spec (platform/shorts-sx/specs/<slug>.mjs) + the narration's real word timings
 * (output/sx/<slug>/words.json, faster-whisper, from words.py - unchanged) + data/rival-lines/clasicos-shots.json into
 * output/sx/<slug>/props.json for the "SXPitch" composition.
 * Usage: node platform/shorts-sx/build-pitch.mjs <slug>
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../.."), slug = process.argv[2];
const S = await import(`./specs/${slug}.mjs`), OUT = join(ROOT, "output/sx", slug); mkdirSync(OUT, { recursive: true });
const FPS = 30, norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");

// ---- 1. word alignment (script text <-> faster-whisper transcription), same anchor mechanism as build.mjs -------------------------
const toks = S.SCRIPT.split(/\s+/).filter(Boolean).map((raw) => ({ raw, w: raw }));
const W = JSON.parse(readFileSync(join(OUT, "words.json"), "utf8"));
const anc = [[-1, 0, W[0].t0]]; let j = 0;
toks.forEach((t, i) => { const n = norm(t.w); if (!n) return; for (let k = j; k < Math.min(W.length, j + 6); k++) if (norm(W[k].w) === n) { anc.push([i, W[k].t0, W[k].t1]); j = k + 1; return; } });
anc.push([toks.length, W[W.length - 1].t1, W[W.length - 1].t1]);
for (let a = 0; a < anc.length - 1; a++) { const [i0, s0] = anc[a], [i1, s1] = anc[a + 1]; for (let i = i0 + 1; i < i1; i++) { const k = (i - i0) / (i1 - i0); toks[i].t0 = s0 + (s1 - s0) * k; } if (i0 >= 0) toks[i0].t0 = s0; }
toks.forEach((t, i) => { t.t1 = i + 1 < toks.length ? toks[i + 1].t0 : W[W.length - 1].t1; });
console.log(`aligned ${anc.length - 2}/${toks.length} script words to the transcription`);
const findWord = (needle) => { const i = toks.findIndex((t) => norm(t.w) === norm(needle)); if (i < 0) throw new Error(`anchor word not found in script: "${needle}"`); return toks[i].t0; };
const frameOf = (sec) => Math.round(sec * FPS);

// caption phrases: up to 3 words, broken at punctuation
let p = 0, n = 0;
const words = toks.map((t) => { const o = { w: t.w, t0: +t.t0.toFixed(3), t1: +t.t1.toFixed(3), p }; n++; if (n >= 3 || /[.,!?:;]$/.test(t.w)) { p++; n = 0; } return o; });

// owner rule since 19 Nov 2026: every Short 30 s max
const frames = Math.min(Math.round((words[words.length - 1].t1 + 0.7) * FPS), 30 * FPS);
if ((words[words.length - 1].t1 + 0.3) * FPS > frames) throw new Error(`narration runs ${words[words.length - 1].t1.toFixed(1)} s: over the 30 s limit, shorten the script`);

// ---- 2. scenes: frame where each one starts, from its anchor word (null = frame 0) -------------------------------------------------
const scenes = S.SCENES.map((sc) => ({ ...sc, f0: sc.at ? frameOf(findWord(sc.at)) : 0 }));
console.log("scenes:", scenes.map((s) => `${s.id}@${(s.f0 / FPS).toFixed(1)}s`).join(" "));

// ---- 3. shots: real StatsBomb events. rival.jsx's ShotMap mirrors the away team (120-x, 80-y) to bring both sides of ONE match onto
// the same half of the pitch; checked here against the actual fetched data (node -e printing each team's average raw shot x per
// match) and that does NOT apply across two different matches: StatsBomb's own "location" for a Shot is already given in that team's
// attacking direction (both Barcelona AND Real Madrid average x = 93-106 in BOTH matches, home or away - run 49165381934's frames
// showed why this matters: mirroring by home/away sent Barcelona's two matches' shots to opposite ends of the pitch). No mirroring
// needed: every shot's real x,y already points at the goal it was actually at.
const DATA = JSON.parse(readFileSync(join(ROOT, "data/rival-lines/clasicos-shots.json"), "utf8"));
const matchScenes = scenes.filter((sc) => sc.matchId && sc.matchId !== "combined");
const shots = [], highlights = [];
for (const sc of matchScenes) {
  const m = DATA[sc.matchId];
  const next = scenes[scenes.indexOf(sc) + 1];
  const end = next ? next.f0 : frames;
  const ordered = m.shots.slice().sort((a, b) => a.minute - b.minute || a.second - b.second);
  const anchors = (S.PLAYER_ANCHORS || []).filter((pa) => pa.matchId === sc.matchId);
  // an anchored player's *first* goal in this match locks a highlight pulse to the spoken word, without disturbing minute order
  const lockedFrame = {};
  for (const pa of anchors) { const g = ordered.find((x) => x.player === pa.player && x.outcome === "Goal"); if (g) { const wf = frameOf(findWord(pa.at)); lockedFrame[`${g.player}|${g.minute}|${g.second}`] = wf; highlights.push({ f0: wf, player: g.player }); } }
  const buf = 10, span = Math.max(1, end - sc.f0 - 2 * buf);
  ordered.forEach((sh, i) => {
    const display = { x: sh.x, y: sh.y };
    const evenFrame = Math.round(sc.f0 + buf + ((i + 0.5) / ordered.length) * span);
    // an anchored goal reveals AT its natural slot or earlier (never later), so it already exists on the pitch by the moment the
    // narration says the player's name and the highlight glow (above) actually has something to glow on
    const locked = lockedFrame[`${sh.player}|${sh.minute}|${sh.second}`];
    shots.push({ team: sh.team, player: sh.player, minute: sh.minute, xg: sh.xg, outcome: sh.outcome, ...display, f0: locked != null ? Math.min(evenFrame, locked) : evenFrame });
  });
}
shots.sort((a, b) => a.f0 - b.f0);
console.log(`shots: ${shots.length} placed across ${matchScenes.length} match scene(s); highlights: ${highlights.length}`);

// ---- 3b. hook teaser (orchestrator review of run 49166981570: "the first ~5s are an empty pitch with only the caption: the first
// frame must already show the hook - e.g. a goal shot dot landing, scoreline drawn on the pitch"). Pulls the match's opening goal's
// own shot forward to reveal near frame 0 instead of its normal place in the match-1 build; it is the same real shot, so it still
// has its own real xG/minute/player, and the normal build simply finds it already on screen when it gets there.
let hookScoreline = null;
if (S.HOOK_TEASER) {
  const teaser = shots.find((s) => s.player === S.HOOK_TEASER.player && s.minute === S.HOOK_TEASER.minute);
  if (!teaser) throw new Error(`HOOK_TEASER ${S.HOOK_TEASER.player} ${S.HOOK_TEASER.minute}' not found in the shot data`);
  teaser.f0 = frameOf(0.25);
  shots.sort((a, b) => a.f0 - b.f0);
  if (S.HOOK_SCORELINE) hookScoreline = { f0: frameOf(0.6), ...S.HOOK_SCORELINE };
}

// ---- 4. payoff numbers (drawn over the pitch, not a separate text screen - rendered by SXPitch when f >= payoff.f0) ------------------
const payoffScene = scenes.find((sc) => sc.id === "payoff");
const totals = (team) => shots.filter((s) => s.team === team).reduce((a, s) => ({ shots: a.shots + 1, xg: a.xg + s.xg, goals: a.goals + (s.outcome === "Goal" ? 1 : 0) }), { shots: 0, xg: 0, goals: 0 });
const tB = totals("Barcelona"), tR = totals("Real Madrid");
const payoff = payoffScene ? { f0: payoffScene.f0 + 8, line1: `BARCELONA: ${tB.goals} GOALS · ${tB.xg.toFixed(2)} xG (${tB.shots} SHOTS)`, line2: `REAL MADRID: ${tR.goals} GOALS · ${tR.xg.toFixed(2)} xG (${tR.shots} SHOTS)` } : null;

// ---- 5. theme (config/longform-v2.json's rival-lines entry - colour lives there, not in this builder or the component) --------------
const THEMES = JSON.parse(readFileSync(join(ROOT, "config/longform-v2.json"), "utf8"));
const t = THEMES["rival-lines"];
for (const team of ["Barcelona", "Real Madrid"]) if (!t.teams[team]) throw new Error(`config/longform-v2.json rival-lines.teams is missing "${team}"`);

const props = { words, shots, scenes, highlights, payoff, hookScoreline, credit: S.CREDIT || "Data: StatsBomb open data", t, frames };
writeFileSync(join(OUT, "props.json"), JSON.stringify(props));
console.log(`${slug}: ${words.length} words, ${shots.length} shots, ${scenes.length} scenes, ${frames} frames (${(frames / FPS).toFixed(1)} s)`);
