# Long-form production contract (six channels)

Keys: `ai-tested`, `hidden-past`, `last-clause`, `dopamine-loop`, `gray-matter`, `red-space-facts`.
Rival Lines and Marvel are out of scope and are not touched.

## Ownership
A channel agent writes ONLY inside `production/longform/<key>/`. The engine, workflow and `_shared/`
belong to the integrator: report a needed change, do not make it. `config/` is not modified.
Only the integrator runs git.

## Files per channel
| File | Content |
|---|---|
| `status.json` | `{"stages":{"reference_study","visual_identity","topic","research","script","evidence","storyboard","assets","components","thumbnail","stills_qa","render","technical_qa","creative_review"}: "todo|doing|done|blocked"}, "notes":[]}`. Keep current; it is how work resumes. |
| `research/reference-study.md` | at least 5 channels, their strongest long videos against their own typical views, what was actually observed and how. Anything not observed is marked NOT OBSERVED. No invented metrics. |
| `research/benchmark.md`, `visual-identity.md`, `topic.md`, `report.md` | as named |
| `sources.json` | `[{id,url,title,publisher,tier,accessed,supports}]` every URL really fetched or returned by a search |
| `evidence.json` | `[{claim_id,claim,source_ids,quote,status}]` status: established, disputed, estimate |
| `assets.json` | `[{id,type,url,page_url,licence,author,credit,file}]` or `local` instead of `url` for a file in the channel folder (commit only small ones). Direct download URL. PD, CC0, CC BY, CC BY-SA, or a licence that clearly allows this use. No AI imagery passed off as real. No video files in git. |
| `episode.json` | below |
| `storyboard.md` | scene table generated from episode.json (number, narration, objective, assets, camera start and move, transition, graphics, sound, duration, sources) |
| `camera.md` | the channel's motion language |
| `src/entry.jsx`, `src/components.jsx`, `src/thumbnail.jsx` | the channel's own look |
| `qa/creative-review.md`, `qa/technical.md` | after stills/render |

## episode.json
```json
{"channel":"", "title":"", "description":"",
 "voice":{"engine":"edge","voice":"en-GB-RyanNeural","rate":"-4%"},
 "theme":{"bg":"#000","fonts":[{"family":"X","asset":"font-x","weight":"400"}]},
 "music":{"cues":[{"asset":"music-a","from_scene":"s01","gain_db":-18}]},
 "scenes":[{"id":"s01","chapter":"","narration":"","claims":["c1"],"visual_objective":"",
   "component":"Name","props":{},"assets":["photo-1"],
   "camera":{"purpose":"why it moves","keyframes":[{"at":0,"x":960,"y":540,"zoom":1},{"cue":"words spoken","x":2400,"y":600,"zoom":1.4}]},
   "cues":{"evt1":"words spoken"},"transition":{"type":"cut|fade|dip|wipe|push-left|push-up|iris","seconds":0.6},
   "sfx":[{"asset":"sfx-a","at":0.3,"gain_db":-14}],"sources":["src1"],"lead":0.25,"tail":0.45,"graphics":"","sound_design":""}]}
```
Voice engines: `edge` (edge-tts) or `kokoro` (e.g. `bm_george`, `af_heart`, with `speed`). One voice, no fallback.
Gemini TTS is not used here (its free quota belongs to other running work). Spell out what the voice might misread.
Cues are matched word by word against the narration (punctuation ignored); use plain words, not digits.

## Components
`src/entry.jsx`: `registerChannel({components, Thumbnail})` imported from `../../engine`.
A component receives `{scene, p, dur, cue(name)->frame, a(id)->{src,w,h,kind,credit}, assets, theme, camera}`.
Frame size 1920x1080, 30 fps. Use `<Camera keys={camera} dur={dur}>` with children placed in world pixels
(or a function child `(cam) => <Layer cam={cam} depth={0.6}>` for parallax of INTACT layers).
Engine exports: Camera, Layer, cameraAt, Photo, Highlight, LineChart, BarChart, Timeline, Connector,
SourceTag, useIn, clamp, out. `@remotion/three` and `remotion` are available. No new npm dependencies.
Rendering is software GL on 4 vCPU runners: keep per-frame work modest (no heavy post effects).
Each channel writes its own compositions, type and chart styling; shared primitives are a base, not a look.

## Rules
No background removal, cutouts, floating heads or stickers. Photographs keep their surroundings.
Every figure, date and quotation traces to a claim and a source. Estimates are labelled on screen.
Reconstructions and illustrations are labelled. No publishing, no uploading anywhere.
Script 1300 to 2600 words (about 9 to 17 minutes).

## Commands (from the repo root)
    node production/longform/engine/tools/validate.mjs <key>
    node production/longform/engine/tools/fetch-assets.mjs <key>
    node production/longform/engine/tools/timeline.mjs <key>
    node production/longform/engine/tools/render.mjs <key> stills [s01,s02]   # -> <key>/.cache/out/stills
    node production/longform/engine/tools/render.mjs <key> thumbnail
Voice, mix, film chunks and QA run in `.github/workflows/longform-production.yml`, triggered by
`<key>/render.trigger` (`stills` or `render`) in a pushed commit. The integrator pushes.
