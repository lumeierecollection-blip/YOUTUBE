# Visual rebuild: candidate tool tests (phases 2-3)

Branch `claude/remaster-2026-12`. Nothing merged to main, nothing uploaded, no secrets touched.
Runs: round 1 `50263938420`, round 2 `50264686360`, round 3 `50268080795` (workflow `visual-tools-test.yml`, clean ubuntu runner).
Evidence (logs, contact sheets, catalog) is in `reverse-engineering/visual-tools/round*/`. The mp4 files are not committed; they live in the run artifacts.

Status labels: RESEARCHED - NOT INTEGRATED / INSTALLED - NOT INTEGRATED / INTEGRATED AND VERIFIED.
**No tool is INTEGRATED AND VERIFIED yet.** That label needs a render inside our own pipeline; none has been done.

| Tool | Licence | Result on the runner | Verdict | Label |
|---|---|---|---|---|
| givemotion | MIT | Rendered 1080p30. Contact sheets show real animation: line chart draws with a moving head, count-up numbers, bars grow, gauge sweeps with a burst, a title lockup. 474 frames in 20 s. Needs Chrome sandbox allowed (one sysctl line on Ubuntu 24). | Good for data/stat scenes. It is HTML-to-video, so it is a second renderer beside Remotion. | INSTALLED - NOT INTEGRATED |
| opus-motion-library | MIT (library); Remotion has its own company licence | Rendered four camera templates (orbit-parallax, whip-pan, rack-focus, canvas-flythrough) at `--concurrency 2`. Camera moves are real (whip-pan cuts between colour variants, rack-focus pulls blur, flythrough travels over a UI canvas). Parallax in orbit-parallax is very small. Every template is one fixed demo scene, not a reusable engine. Catalog: 84 text, 74 data, 49 fx, 47 3d, 16 document, 11 map, 9 camera, 2 transition. | Best fit: same engine as our renderer (Remotion). Useful entries for our channels: `document-zoom-highlight`, `redaction-bars`, `evidence-board`, `archive-photo-ken-burns-caption`, `city-zoom-label`, `flight-arcs`, `shot-map-heat`, `tactical-map`. They must be read and ported, not run as-is. | INSTALLED - NOT INTEGRATED |
| doorlessai/explainer-video | MIT | Rendered `3d-globe-network`: 24 s, 1080p30, real three.js globe, a cable cutaway, a satellite, labelled callouts, camera moves between them. It looks like an animated documentary, not a slideshow. **Cost: 10 min 20 s to render 24 s on a free runner** (software GL). 133 styles listed, including `geohistory-map-chronicle`, `eastory-frontline-map`, `lemmino-noir-dossier`, `vox-halftone`, `sports-telestrator`, `stat-chart-race`. Only one style rendered. | Strong look, too slow for a 10-minute film unless split into scenes across a job matrix. Scene assets are its own generated 3D models, so they carry no real-source evidence; they cannot stand in for real photos or footage on a factual channel. | INSTALLED - NOT INTEGRATED |
| openfilm | MIT | Installed and `doctor` runs. `film render` refuses a folder that is not a project; making one needs `openfilm open`, which starts Studio. **No film rendered.** | Unproven. It is another HTML-at-time-t renderer, so it overlaps givemotion. Not worth more time now. | INSTALLED - NOT INTEGRATED |
| moviepy | MIT | One basic composite mp4 (5 KB). No camera or graphics engine. | Rejected for scene work. | INSTALLED - NOT INTEGRATED |
| PySceneDetect | BSD-3 | `scenedetect detect-content` found the one cut in a synthetic red-to-blue clip at 3.000 s. | Use as a measuring tool (shot length and cut count of our renders against references). Only tested on a synthetic clip, not yet on a real render. | INSTALLED - NOT INTEGRATED |
| OpenMontage | AGPL-3.0 | Cloned, 2310 files, read only. Requirements pull Sora 2, Veo, Gemini and ElevenLabs. | Rejected: AGPL, and its generation paths need paid APIs. Ideas only; no code copied. | RESEARCHED - NOT INTEGRATED |
| Anil-matcha/vox-ai-motion-graphics-generator | none in the repo (GitHub reports no licence; `package.json` says MIT) | Read only. Calls the Muapi paid generation API for keyframes, motion and voice. | Rejected: paid API, unclear licence. | RESEARCHED - NOT INTEGRATED |
| adcunico/vox-style-animation | no licence | Read only. Generates scenes through Kie.ai. `VOX-STYLE.md` and the storyboard template are readable prompts, not code. | Rejected: paid API, no licence, nothing may be copied. | RESEARCHED - NOT INTEGRATED |
| CK42BB/vox-explainer-skill | MIT | Read only. Atlas Cloud keys, about $3-8 per minute of film. | Rejected: paid API. Its structure (script, then voiceover, then keyframes) matches what we already do. | RESEARCHED - NOT INTEGRATED |
| AmeerBashaK/claude-skills | GPL-3.0 | Read only. Skill markdown. | Rejected for copying (GPL). | RESEARCHED - NOT INTEGRATED |

## What this means

1. **No Vox-style repo gives a free, licensed, local path.** Every one of the four depends on a paid image or video generator. The mission says no paid APIs, so the Vox grammar has to be built by us on Remotion.
2. **The camera and motion vocabulary we need already exists inside our own engine's family.** opus-motion-library proves Remotion can do push, whip-pan, rack-focus and flythrough; what is missing is a rule layer that decides, per scene, which move and which mechanism.
3. **The explainer-video render time is the blocker for its 3D styles.** Measured, not estimated: 620 s for 24 s of output.
4. **Real-source rule still decides assets.** All the demo scenes above are invented content. None of it may be used for a factual claim; only the mechanisms (camera, highlight, map zoom, redaction) carry over, filled with sourced assets.

## Open problem for the owner (Hidden Past)

`platform/channels/hidden-past/channel.json` says: "Archival photographs are never zoomed, panned, pushed or scaled." The mission requires camera movement. These conflict. Until the owner decides, the Hidden Past benchmark keeps photographs still and puts the camera work in the layers around them (map zooms, document highlights, parallax between separate cut-out layers, overlay draws).

## Gaps in phase 3

- OpenFilm render untested.
- Only one explainer-video style, one round of each tool.
- Searched for extra repos (maps, GSAP, parallax, sound design): **not done yet.**
- No sound tool tested.
