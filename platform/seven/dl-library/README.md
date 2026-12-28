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

## Layers (drawn over the scene, in order)
- `{ "layer": "label", "text", "x", "y", "size", "font": "serif|sans|sansBold", "color": "cream|amber|blue|#hex", "align", "track", "rev": value, "alpha": value }`
  (`rev` wipes the text on left to right). Keep text inside x 80..940, y 230..1420.
- `{ "layer": "bars", "rows": [ { "title", "value" (percent), "color", "show" } ], "bracket": { "text", "show" }, "marker": { "value", "label", "show" } }`
  (bar comparison; numbers shown rounded).
- `{ "layer": "lines", "y", "h", "draw": value, "standard": inches, "comparisons": [ { "id", "len" } ], "standardLabel", "picks": [ { "line", "color", "label", "dash", "dx", "show" } ] }`
  (a line-judgment card on the bars panel: standard line plus comparisons A, B, C growing from a baseline; picks outline a line. Added for `plans/dl-conformity`).

## Proof
`plans/dl-s1` re-renders DL-S1: locally, frames every 0.375 s (86 frames) and both thumbnails are pixel-identical to the original
film.mjs with the same timings. `plans/dl-lies` (DL-L1, the illusion of transparency) is a new topic from the plan alone; facts in its
`evidence.md`.
