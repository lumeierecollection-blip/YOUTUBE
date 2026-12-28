# Dopamine Loop long-form route (issue #64)

Long-form films for Dopamine Loop on the **same route** as the Shorts library (`../`): Claude Animation Skill (MIT, pinned SHA), the approved
`scenes.mjs` drawings and `figure.mjs` characters, DL palette and type, edge-tts `en-US-EmmaNeural` at -8 %. No second renderer:
`lf-engine.mjs` imports `../scenes.mjs` and draws each approved portrait scene unchanged in its own 1080x1920 space, then films it with a
keyframed camera into a 1920x1080, 30 fps frame (drawings stay on twos), feathered into a widened dark room. Evidence graphics are
drawn in screen space.

| file | role |
|---|---|
| `lf-engine.mjs` | renderer: `node lf-engine.mjs <plan.json> verify \| sheet t,... \| strip t n \| render \| thumb \| resolve`; env `CLAUDE_ANIMATION_LIB`, `LF_TIMINGS`, `LF_OUT`, `LF_CHUNK` (chapter id or `all`) |
| `lf-voice.py` | one edge-tts take per chapter, laid out on one timeline -> `voice.wav`, `timings.json` (words with chapter ids, chapter spans) |
| `lf-music.py` | original score composed in code (D minor, 60 bpm, mood per chapter) -> MIDI, rendered with FluidSynth + FluidR3_GM (MIT) |
| `lf-mix.sh` | score ducked under the voice (sidechain), one linear gain to -18 LUFS, stems at the same gain, loudness measures |
| `plans/<id>/build_plan.py` | writes `plan.json` (chapters -> shots); `chapters/*.txt` narration; `evidence.md`, `scene-plan.md` |
| `../../../../.github/workflows/seven-lf-dopamine-loop.yml` | prep -> one render job per chapter -> final (concat, score, mix, QC, review, seal) |

## Plan schema (additions to the Shorts schema)
- `chapters: [{ id, file, title, pre, post, shots: [...] }]`. The first shot of a chapter starts at the chapter start.
- **Cues** resolve inside the shot's chapter: `"word"`, `"word#n"`, `"word-0.3"`, `"c03:word"`, `"@start"`, `"@len"`, `"@chstart"`, `"@chend"`;
  a bare number is seconds from the shot start.
- **Values**: number, `{win:[cue,dur],ease,range,fall}` (as in the Shorts) or keyframes `[[cue, value, ease], ...]` (eased between keys).
- Shot: `scene` (a `scenes.mjs` scene or `"none"`), `params`, `layers` (portrait layers drawn in the scene), `cam: {s, cx, cy, sx, sy}`
  (stage scale, portrait point filmed, its screen position), `uicam: {s, fx, fy}` (push/track over the evidence layers; `fixed` layers stay),
  `ui: [...]` screen layers, `trans: {type: "fade"|"dip"|"cut", dur}`.
- Screen layers: `chapter`, `text`, `card` (study card with tier pill), `source` (tier pills + citation line), `rpe` (dopamine-neuron
  firing schematic: unexpected / learned / omitted), `prob` (reward probability and the contested uncertainty ramp), `wantlike`,
  `schedule` (reinforcement schedules), `dims` (attachment anxiety x avoidance), `pulse`, `portrait` (any Shorts layer placed on screen), `dim`.
- Tier pills: ESTABLISHED, SINGLE STUDY, HYPOTHESIS, CONTESTED, INTERPRETATION, ANIMAL STUDY, REVIEW, LIMITS (EDITORIAL.md section 4).
