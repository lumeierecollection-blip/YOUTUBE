# Dopamine Loop scene library (issue #45)

A Dopamine Loop Short is now a **plan** (`plans/<id>/plan.json` + `narration.txt`), not film code. `engine.mjs` reads the plan,
the edge-tts word timings and renders with the scene vocabulary in `scenes.mjs`. The drawings are DL-S1's approved code
(`production/seven/dl-s1/film.mjs` + `figure.mjs` on `seven/dopamine-loop-s1` @ e514f98) with constants lifted into parameters;
defaults reproduce DL-S1. Route unchanged: Claude Animation Skill (buildwithhanif/claude-animation-skill @ 4ddb8c8, MIT), 1080x1920,
24 fps, drawings on twos, edge-tts `en-US-EmmaNeural` at -8 %, voice-only mix at -18 LUFS.

```
node engine.mjs <plan.json> verify | sheet 0.5,3,6 | render | thumb
env: CLAUDE_ANIMATION_LIB=<skill>/plugins/claude-animation/skills/claude-animation/lib  DL_TIMINGS=<timings.json>  DL_OUT=<dir>
```
Workflow: `.github/workflows/seven-dl-library.yml` (push to `seven/dl-gm-library` or dispatch; never scheduled). Sealed outputs:
`seven-data:dl-library/<plan>/<run_id>/<plan>.tar.enc`.

## Plan schema
```jsonc
{
  "production_id": "DL-S1", "name": "spotlight-effect",          // name = output file stem
  "narration": "narration.txt", "voice": { "engine": "edge-tts", "voice": "en-US-EmmaNeural", "rate": "-8%" },
  "cast": { "target": { "shirt": "#D9D1C1" }, "observers": [ { "shirt": "#3D4A5C" } ] },   // optional recolouring
  "maxDuration": 34.6, "tail": 1.0,                                // film = min(maxDuration, last word end + tail)
  "shots": [ { "scene": "<scene>", "start": <cue>, "params": { ... }, "layers": [ ... ] } ],
  "thumbnail": { "frame": { "shot": 0, "t": <cue>, "maxT": 1.0, "d": 1.0 }, "vertical": [items], "wide": { "crop": [x,y,w,h], "items": [items] } }
}
```
A shot runs from its `start` cue to the next shot's start (the first starts at 0, the last ends with the film).

**Cue**: a number (seconds) or a narration word: `"cornell"`, `"half#1"` (second occurrence), with an offset `"walked-0.1"`;
`"@start"`, `"@end"`, `"@len"` refer to the shot. Words are matched lower-case without punctuation (`forty-six` -> `fortysix`).

**Value** (any animated parameter): a number, or `{ "win": [cue, dur], "ease": "lin|out|io|back", "fall": [cue, dur], "range": [a, b] }`
= ease(clamp((t - cue) / dur)) x (1 - fall) mapped to `range`. `dur` is seconds, `"@len"`, `{ "until": cue, "min": s }` or `{ "len": offset, "min": s }`.

## Scenes
| scene | what it draws | params |
|---|---|---|
| `stage` | the imagined stage: doorway, target in a top light, backs of heads, eye-lines, measuring guides (DL-S1 shot A) | `push`, `eyeLines`, `guides`, `crowd` (bool), `down`, `look` |
| `closeup` | object close-up at chest height (DL-S1 shot B) | `object`: `"shirt"` (`pull`) or `"card"` (`card: {w,h,dy,tilt,lines:[{text,y,size,font,color,show}]}`); `dims: {width,height,show}` |
| `room` | lab room: four seated observers at a table, target from behind, spotlight (DL-S1 shots C, D, H) | `walkIn`, `ghosts[4]` (imagined attention, amber), `ups[4]` (real look-up, blue eye-line), `looks[4]`, `spot`, `drop`, `push`, `cam`, `tx`, `tgy`, `th` |
| `scale` | anchor-and-adjust diagram beside the lit figure (DL-S1 shot G) | `draw`, `axisLabel`, `anchor: {at,label[],labelShow}`, `guess: {at,value,label,arrowLabel}`, `actual: {at,value,label,gapLabel,gapShow}` |
| `spotlight` | one figure alone in a hard top light, optional lectern and watching heads | `x`, `height`, `ground`, `push`, `podium: {w,h}`, `crowd`, `eyeLines`, `light`, `down`, `look` |
| `endcard` | closing title over the dimmed set, small figure in a fading light | `light`, `down` |
| `pair` | two people in one hard top light (issue #57, relationships): target left, partner right (`cast.partner`) | `gap` (px, the partner walks while it changes), `turn` (>.5 = partner turns away), `focus` (light moves onto the target alone), `tether` (amber dashed pull between heads), `look: [a, b]`, `down: [a, b]`, `mid`, `height`, `ground` |

`closeup` also takes `object: "phone"` (issue #57): the target holds a phone at chest height; the screen is drawn after the light mask
so it is the one emissive thing in frame. `phone: { header, messages: [{ text, side: "in"|"out", show }], typing, photo: { show, caption, long },
tiles: { n, show, caption }, note: { text, show, color }, w, h, dy, tilt }`. Photos and tiles are generic halftone portraits (the DL-S1 print
method), never a likeness.

## Layers (drawn over the scene, in order)
- `{ "layer": "label", "text", "x", "y", "size", "font": "serif|sans|sansBold", "color": "cream|amber|blue|#hex", "align", "track", "rev": value, "alpha": value }`
  (`rev` wipes the text on left to right). Keep text inside x 80..940, y 230..1420.
- `{ "layer": "bars", "rows": [ { "title", "value" (percent), "color", "show" } ], "bracket": { "text", "show" }, "marker": { "value", "label", "show" } }`
  (bar comparison; numbers shown rounded).
- `{ "layer": "lines", "y", "h", "draw": value, "standard": inches, "comparisons": [ { "id", "len" } ], "standardLabel", "picks": [ { "line", "color", "label", "dash", "dx", "show" } ] }`
  (a line-judgment card on the bars panel: standard line plus comparisons A, B, C growing from a baseline; picks outline a line. Added for `plans/dl-conformity`).
- `{ "layer": "loop", "y", "h", "nodes": [ { "text", "show", "color" } ], "draw", "spin", "center": { "text", "show" } }` (cycle diagram on the top panel,
  e.g. a checking / push-pull loop; issue #57).
- `{ "layer": "overlap", "y", "h", "a": { "text", "color" }, "b": {...}, "merge", "common": { "text", "show" }, "zoom", "zoomA", "zoomB", "zoomMid", "zoomMidShow" }`
  (two overlapping regions, then a zoom into two different dot patterns: a schematic, not data; issue #57).
- `{ "layer": "curves", "y", "h", "ticks", "tickX", "xLabel", "yLabel", "a": { "text", "color", "start", "end" }, "b": {...}, "draw", "gap": { "text", "show" }, "note" }`
  (schematic of two lines over time; always caption it as a schematic with `note`; issue #57).
- `{ "layer": "glow", "x", "y", "r", "color", "show" }` (soft pulsing light at a point, e.g. heat on a forearm).

## Relationships direction (issue #57)
Editorial bible and topic framework: `docs/dopamine-loop/`. Test batch plans: `plans/dl-r1-maybe`, `plans/dl-r2-heartbreak`,
`plans/dl-r3-breakup` (rendered on push to `seven/dl-relationships`). The new scene and layers are additive: `plans/dl-s1` and
`plans/dl-conformity` storyboard frames are byte-identical before and after the change (checked locally, sheet at 1, 5, 9, 14, 20, 26 s).

## Proof
`plans/dl-s1` re-renders DL-S1: locally, frames every 0.375 s (86 frames) and both thumbnails are pixel-identical to the original
film.mjs with the same timings. `plans/dl-lies` (DL-L1, the illusion of transparency) is a new topic from the plan alone; facts in its
`evidence.md`.
