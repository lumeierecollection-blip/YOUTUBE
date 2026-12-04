// Writes docs/batch-2026-12/phase-b/RL-COVERAGE.md: Narration beat | Required visual | Actual asset | Source | Status, for the four Rival Lines videos.
// Status words: RESOLVED (cleared asset or data board that needs no footage), RECREATION (labelled, drawn from StatsBomb 360 frames),
// UNRESOLVED (the exact-event clip is not cleared; the scene is marked, never silently board-only), PREVIEW-ONLY (Class B clip, internal design preview, not ship-eligible).
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ep = async (slug) => (await import(pathToFileURL(join(ROOT, "platform/longform/v2/episodes", `rival-lines-${slug}.mjs`)).href));
const ATTR = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json"), "utf8"));
const credit = (id) => { const a = ATTR[id]; return a ? `${a.title || id}; ${a.author || a.credit || ""}; ${a.license || a.licence || ""}`.replace(/\s+/g, " ").replace(/;\s*;/g, ";") : id; };
const cut = (s, n = 110) => { const t = String(s).replace(/\s+/g, " ").replace(/\|/g, "/"); return t.length > n ? t.slice(0, n - 1) + "…" : t; };

const SB = "StatsBomb Open Data (attribution on screen)";
const BOARD = { number: "counted-number board", scorecard: "scoreline card", formation: "both XIs on the 3D pitch board", sequence: "labelled recreation from 360 freeze-frames", shots: "shot map", bars: "stat bars", timeline: "minute timeline", sub: "before/after shape board" };

function longTable(E, rules) {
  const rows = ["| Beat | Narration (start) | Required visual | Actual asset | Source | Status |", "|---|---|---|---|---|---|"];
  for (const b of E.beats) {
    const t = b.scene.type, r = rules[b.id] || {};
    const required = r.required || ({ number: "the counted figure", scorecard: "broadcast clip of the scorers, then the score card", formation: "the two line-ups", sequence: "the real move", shots: "the shots, sized by xG", bars: "the head-to-head numbers", timeline: "the match timeline", sub: "the shape change" }[t] || t);
    const actual = r.actual || BOARD[t] || t;
    const source = r.source || SB;
    const status = r.status || (t === "sequence" ? "RECREATION (clip UNRESOLVED)" : "RESOLVED (data board)");
    rows.push(`| ${b.id} | ${cut(b.vo, 90)} | ${required} | ${actual} | ${source} | ${status} |`);
  }
  return rows.join("\n");
}

const A = (await ep("argentina-saudi")).EPISODE, G = (await ep("germany-japan")).EPISODE;
const noClip = (what) => ({ required: `broadcast clip: ${what}`, actual: "labelled recreation from 360 frames; no clip", source: SB + "; clip candidates are Class B (FIFA/YouTube), see register", status: "RECREATION (exact-event clip UNRESOLVED)" });
const L1 = {
  R02: { required: "scorers' clips (10', 48', 53') then score card", actual: "score card only", source: "Wikipedia match page + " + SB, status: "UNRESOLVED (no cleared clip)" },
  R03: { required: "Argentina v Saudi Arabia match photo", actual: "Saudi Arabia 2022 squad photo (team photo, not this match; captioned)", source: credit("sa-team-2022"), status: "PARTIAL (real team photo, Class A; no match photo exists on Commons)" },
  R04: { required: "the two XIs with real players", actual: "XIs as names on the pitch board; no player photos", source: SB, status: "RESOLVED (data board); player photos UNRESOLVED" },
  R05: noClip("24th-minute attack, receiver flagged"), R06: noClip("35th-minute pass, receiver flagged"), R09: noClip("Al Shehri 48'"), R10: noClip("Al Dawsari 53'"),
  R14: { required: "match photo for the limits beat", actual: "Messi 2022 final penalty file photo, captioned FILE PHOTO, NOT THIS MATCH", source: credit("ps-messi-2022"), status: "PARTIAL (file photo, honestly labelled)" },
};
const L2 = {
  R03: { required: "stand view of this match", actual: "rl2-germans-stand clip", source: credit("rl2-germans-stand"), status: "RESOLVED (Class A clip; distant stand view, watermark, no claimed moment)" },
  R04: { required: "the two XIs", actual: "XIs as names on the pitch board", source: SB, status: "RESOLVED (data board); player photos used in R10b/R11a" },
  R09: noClip("Minamino's shot and Doan's goal 75'"), R10: noClip("Itakura, Asano goal 83'"),
  R10b: { required: "Asano and the match", actual: "rl2-asano photo + rl2-japan-stand clip", source: credit("rl2-asano") + " / " + credit("rl2-japan-stand"), status: "RESOLVED (Class A photo and clip)" },
  R11a: { required: "Gnabry and Hofmann", actual: "rl2-gnabry, rl2-hofmann photos", source: credit("rl2-gnabry") + " / " + credit("rl2-hofmann"), status: "RESOLVED (Class A photos, 2022 World Cup)" },
  R14: { required: "match view for the limits beat", actual: "rl2-japan-stand clip, captioned JAPAN V GERMANY, STAND VIEW", source: credit("rl2-japan-stand"), status: "RESOLVED (Class A clip)" },
};

const SEG = (rows) => ["| Seconds | Narration moment | Required visual | Actual asset | Source | Status |", "|---|---|---|---|---|---|", ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const FIFA = "FIFA+ clip via YouTube, Class B, fetched locally";
const S1 = SEG([
  ["0.0 to 9.6", "result card and the pass counts", "Japan v Spain match footage", "FIFA+ highlights, 8 s in", FIFA + " (yt-dlp, owner PC)", "PREVIEW-ONLY"],
  ["9.6 to 11.6", "Tanaka 51'", "Tanaka's goal", "highlights, 62 s clip", FIFA, "PREVIEW-ONLY"],
  ["11.6 to 16.1", "Spain's early shot (Morata 12')", "the Spain chance", "highlights, 31 s in", FIFA, "PREVIEW-ONLY"],
  ["16.1 to 18.1", "Doan 48'", "Doan's goal", "highlights, 48 s clip", FIFA, "PREVIEW-ONLY"],
  ["18.1 to 19.4", "Tanaka 51'", "Tanaka's goal", "highlights, 62 s clip", FIFA, "PREVIEW-ONLY"],
  ["19.4 to 24.6", "Spain's last seven shots, 74'", "that sequence", "UNRESOLVED card drawn in the band", "none fetched", "UNRESOLVED"],
  ["24.6 to 29.1", "full-time result", "result footage", "highlights, 9 s in", FIFA, "PREVIEW-ONLY"],
]);
const S2 = SEG([
  ["0.0 to 6.4", "one shot in 82 minutes", "first-82-minutes play", "UNRESOLVED card", "none fetched", "UNRESOLVED"],
  ["6.5 to 13.8", "65' and 79' formation changes", "tactical change clip", "UNRESOLVED card", "none fetched", "UNRESOLVED"],
  ["14.3 to 17.5", "Weghorst 83'", "Weghorst's goal", "UNRESOLVED card", "none fetched", "UNRESOLVED"],
  ["17.9 to 19.9", "added-time free kick, Weghorst equalises", "that goal", "FIFA+ clip (qIOLKjT9JBQ), 13.5 s in", FIFA, "PREVIEW-ONLY"],
  ["20.5 to 24.8", "same set-piece type", "the free kick", "FIFA+ clip, start", FIFA, "PREVIEW-ONLY"],
  ["25.0 to 26.4", "2-2", "equaliser", "FIFA+ clip, 18 s in", FIFA, "PREVIEW-ONLY"],
  ["26.9 to 28.3", "penalty shootout", "shootout", "UNRESOLVED card", "none fetched", "UNRESOLVED"],
]);

const out = `# Rival Lines coverage tables

Generated by \`scripts/phase-b/build-rl-coverage.mjs\`. Beat text is read from the episode files. Photographs and clips are named by the id in \`public/lf2/rival-lines/ATTRIBUTIONS.json\`.

Status words. RESOLVED: a cleared asset, or a data board that needs no footage. RECREATION: a labelled drawing from StatsBomb 360 frames, never presented as footage. UNRESOLVED: the exact-event clip is not cleared, and the scene says so. PREVIEW-ONLY: a Class B clip used in a local design preview, not eligible for any upload-ready video.

## RL-L1 Argentina v Saudi Arabia (long)

${longTable(A, L1)}

Real match imagery in the upload-eligible build: none. Commons holds no match photo or clip of this game (search recorded in \`data/rival-lines/footage-register.json\`). The five exact-event beats stay UNRESOLVED.

## RL-L2 Germany v Japan (long)

${longTable(G, L2)}

Real match imagery in the upload-eligible build: four beats (R03, R10b, R11a, R14), all Class A. The Commons clips are a distant stand view and do not show a verified exact moment, so the narration claims none.

## RL-S1 Japan v Spain (Short, 29 s)

${S1}

Six of seven segments are Class B and exist only in a local composite (never in the repo or an artifact). The upload-eligible Short would show UNRESOLVED cards for those segments.

## RL-S2 Netherlands v Argentina (Short, 28 s)

${S2}

Three segments are Class B (local composite only); four are UNRESOLVED cards.
`;
writeFileSync(join(ROOT, "docs/batch-2026-12/phase-b/RL-COVERAGE.md"), out);
console.log("wrote RL-COVERAGE.md", out.length);
