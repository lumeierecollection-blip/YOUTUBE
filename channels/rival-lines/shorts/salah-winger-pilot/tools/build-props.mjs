// Assemble the render inputs for one treatment: a Remotion public dir and props.json.
//   node build-props.mjs <treatment A|B|C> <timeline.json> <audio-dir> <assets-dir> <players.json> <public-out> <props-out>
// audio-dir holds narration.mp3 and music.mp3; assets-dir is prep_players.py's output (+ A toon json, B frames).
import fs from "node:fs";
import path from "node:path";

const [treatment, tlPath, audioDir, assets, playersPath, pub, propsOut] = process.argv.slice(2);
const tl = JSON.parse(fs.readFileSync(tlPath, "utf8"));
const cfg = JSON.parse(fs.readFileSync(playersPath, "utf8"));
const repo = path.resolve(import.meta.dirname, "../../../../..");
fs.mkdirSync(path.join(pub, "sfx"), { recursive: true });
fs.copyFileSync(path.join(audioDir, "narration.mp3"), path.join(pub, "narration.mp3"));
// NARRATION_ONLY=1 renders with the narration alone (no music, no effects), for pacing comparisons.
const narrationOnly = process.env.NARRATION_ONLY === "1";
const hasMusic = !narrationOnly && fs.existsSync(path.join(audioDir, "music.mp3"));
if (hasMusic) fs.copyFileSync(path.join(audioDir, "music.mp3"), path.join(pub, "music.mp3"));
for (const n of ["SFX_WHOOSH.mp3", "SFX_IMPACT.mp3", "SFX_RISER.mp3", "SFX_SHUTTER.mp3"]) fs.copyFileSync(path.join(repo, "platform/longform/v2/audio/sfx", n), path.join(pub, "sfx", n));

const N = cfg.canvas;
const players = {};
for (const [id, p] of Object.entries(cfg.players)) {
  const d = path.join(assets, id), o = path.join(pub, "players", id);
  fs.mkdirSync(o, { recursive: true });
  fs.copyFileSync(path.join(d, "C-cutout.png"), path.join(o, "C.png"));
  const lm = JSON.parse(fs.readFileSync(path.join(d, "landmarks.json"), "utf8"));
  let head;
  if (lm.face_box) { const [x0, y0, x1, y1] = lm.face_box; head = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 - 0.05 * (y1 - y0), r: 0.78 * Math.max(x1 - x0, y1 - y0) }; }
  else { const h = lm.neck_cut - lm.head_top; head = { cx: lm.head_centre_x, cy: lm.head_top + 0.5 * h, r: 0.62 * h }; }
  const entry = { name: p.name, plate: p.plate, club: p.club_years, canvas: N, head, C: `players/${id}/C.png` };
  if (treatment === "A") { fs.copyFileSync(path.join(d, `A-${id}.toon.json`), path.join(o, "A.toon.json")); entry.A = `players/${id}/A.toon.json`; }
  if (treatment === "B") {
    const fd = path.join(d, "B-frames"), meta = JSON.parse(fs.readFileSync(path.join(fd, "frames.json"), "utf8"));
    fs.mkdirSync(path.join(o, "B"), { recursive: true });
    for (const f of meta.frames) { const n = `f${String(f).padStart(5, "0")}.webp`; fs.copyFileSync(path.join(fd, n), path.join(o, "B", n)); }
    entry.B = { dir: `players/${id}/B`, frames: meta.frames.sort((a, b) => a - b) };
  }
  players[id] = entry;
}
const cue = (b, w, nth = 1, dt = 0) => {
  const bb = tl.beats.find((x) => x.id === b); const nm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = tl.words.filter((x) => x.beat === b && (nm(x.w) === nm(w) || nm(x.w).startsWith(nm(w))));
  return +((hits[nth - 1]?.t0 ?? bb.t0) + dt).toFixed(3);
};
const bt = (b) => tl.beats.find((x) => x.id === b).t0;
const sfx = narrationOnly ? [] : [
  { src: "sfx/SFX_WHOOSH.mp3", t: 0.0, vol: 0.28 },
  { src: "sfx/SFX_IMPACT.mp3", t: cue("hook", "193", 1, 0.2), vol: 0.45 },
  { src: "sfx/SFX_WHOOSH.mp3", t: bt("goals") - 0.1, vol: 0.3 },
  { src: "sfx/SFX_WHOOSH.mp3", t: bt("boots") - 0.1, vol: 0.3 },
  ...[0, 1, 2, 3].map((i) => ({ src: "sfx/SFX_SHUTTER.mp3", t: +(cue("boots", "Four", 1, 0.05) + i * 0.14).toFixed(3), vol: 0.18 })),
  { src: "sfx/SFX_WHOOSH.mp3", t: bt("peak") - 0.1, vol: 0.3 },
  { src: "sfx/SFX_IMPACT.mp3", t: cue("peak", "record", 1, 0.0), vol: 0.4 },
  { src: "sfx/SFX_WHOOSH.mp3", t: bt("giggs") - 0.1, vol: 0.3 },
  { src: "sfx/SFX_WHOOSH.mp3", t: bt("verdict") - 0.15, vol: 0.3 },
  { src: "sfx/SFX_RISER.mp3", t: bt("close") - 0.6, vol: 0.18 },
];
const short = (a) => { const n = a.replace(/ \(.*\)/, "").split(" "); return `${n[0][0]}. ${n.slice(1).join(" ")}`; };
const credits = Object.values(cfg.players).map((p) => `${short(p.author)} (${p.licence})`).join(", ");
const credit = treatment === "C" ? `Photos: ${credits}, via Wikimedia Commons` : `Art from photos: ${credits}, Wikimedia Commons`;
// colour comes from config/channels.json (Rival Lines is id 4), never from this script (CHECK-REGISTER SCR-13)
const chs = JSON.parse(fs.readFileSync(path.join(repo, "config/channels.json"), "utf8"));
const list = Array.isArray(chs) ? chs : chs.channels ? (Array.isArray(chs.channels) ? chs.channels : Object.values(chs.channels)) : Object.values(chs);
const c = list.find((x) => x && x.id === 4).colors;
const theme = { paper: c.paper, ink: c.ink, accent: c.accent, accent2: c.accent2, highlight: c.highlight, muted: c.muted, grid: c.grid, blue: c.canvas_accent };
const props = { treatment, fps: 30, durationSec: +(tl.duration + 0.8).toFixed(2), audioSrc: "narration.mp3", musicSrc: hasMusic ? "music.mp3" : undefined, sfx, theme, timeline: tl, players, credit };
fs.writeFileSync(propsOut, JSON.stringify(props));
console.log(`props ${treatment}: ${props.durationSec}s, ${Object.keys(players).length} players`);
