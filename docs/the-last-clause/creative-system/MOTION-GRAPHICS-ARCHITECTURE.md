# Motion graphics architecture (Gate C)

The Last Clause · written 2026-12-05 · status: **design, nothing in this document has been built or rendered yet.** Every component below is marked untested until Gate D renders it and the frames are inspected.

Inputs: `MOTION-SKILL-AUDIT.md` (Gate A), `MOON-MOTION-RECONSTRUCTION.md` (Gate B), and the repository as read on 2026-12-05.

## 1. Decision

Do not build a second pipeline. Add one layered scene engine for The Last Clause inside the existing Remotion renderer and call it from the existing production path.

Reasons, all checked in the repository today:

- The Shorts path (`platform/production/fixed-short.mjs`) already produces measured narration, a timeline of scenes, per-word frame times (`captions[].words[].from`, built in `platform/production/index.mjs`), music mixing, a render call, contact-sheet frames and a technical QA report. The new engine only replaces what the composition draws.
- The long-form pilot path (`pilot-render.yml`, `platform/longform/v2/episodes/*.mjs`, `channels/lf2/court.jsx`) uses ffmpeg crossfades between scenes. That is the weakness named in the correction. The engine fixes it by drawing transitions inside the composition, so one scene can hand an element to the next.
- Remotion 4.0.507 and `@remotion/effects`, `@remotion/transitions`, `@remotion/paths` and `@remotion/rough-notation` are declared in `src/skills/remotion-render/package.json` but not used by any Last Clause composition. Gate D tests them. If one fails on the runner, the engine uses plain `interpolate` and CSS and the failure is recorded.

## 2. What the engine adds, and what it keeps

| Keep | Add |
|---|---|
| `runFixedShort` (script gate, narration, timeline, music, render, frames, QA) | A scene format with layers, camera and timed events (section 4) |
| Palette from `config/longform-v2.json` (rule SCR-13: colour only in config) | Layer, camera, highlight, draw-on, typed, rise, multiply, light and transition components (section 6) |
| Verbatim-quote check in `lastclause-preview.mjs` (a quote must appear in a claim excerpt) | The same check extended to every string the new components print |
| Cleared page captures under `public/lf2/court-and-spotlight/tlc/` and their rect and word maps | Use of the rect maps for word-keyed highlight and for camera targets |
| Existing `channels/_shared/serious.jsx` parts | Only where they do not draw a flat text card; no text-only screens |
| Hard rules: no invented facts, no unlicensed footage | Nothing relaxed |

New code lives in `src/skills/remotion-render/channels/court-and-spotlight/motion/`. Existing files (`lastclause.jsx`, `court.jsx`) are not edited until a motion component has passed a rendered test. The old compositions keep working during the change.

## 3. Skill to task map

Only skills I have read are listed as inputs. "Status" is not "tested": no skill output has been run yet.

| Task | Skill or source | Used for | Status |
|---|---|---|---|
| Scene spec format and fields | `scene-director` | Spec fields and review of each scene before render | read, not run |
| Shared-world camera, line carry, iris, parallax, typed reveal | `video-shotcraft` recipes (`line-carry-transition`, `circle-match-iris`, `depth-layer-moves`, `document-typewriter-reveal`) | Constants and structure for components 6.2, 6.4, 6.6, 6.9 | read, not run |
| Camera language | `cinematic-camera` | Allowed moves and their speeds | read, not run |
| Highlight over document text | `article-highlights` | Marker wipe over real text | read, not run |
| Code rules for animation | `remotion-markup`, `remotion-best-practices` | Animate only from `useCurrentFrame()` and `interpolate()`; no CSS transitions; `Easing.bezier` | read |
| Maps and paths | `maps` (via repo skill), `@remotion/paths` | Draw-on lines on a real base map | read summary, not run |
| Audio mix | `longform-audio-mix`, `sfx-sourcing`, `music-sourcing` | Ducking, hit placement, licence record | read, not run |
| Asset licence | `asset-sourcing` and `ASSET-LICENCE-REGISTER.md` | Every image and sound logged with licence | read |
| Critic | `mograph-critic`, `vfx-audit`, `video-review` | Deterministic checks only (section 10). The skill's independent vision critic is not run: it needs a separate agent and the standing rule is one agent at a time. | read, not run |
| Anti-template check | `design-anti-slop` and the saved rule "no text-only screens" | Every scene needs its own distinct visual | read |

Conflicts found in Gate A and how this architecture resolves them:

- Some skills ban glow. The directive asks for light, shadow and glow where it serves the story. Resolution: glow is allowed only as a labelled event with a narrative reason in the scene spec (for example, the active node on a route), never as a constant decoration.
- The skills assume 1920x1080 safe areas. Shorts are 1080x1920. Resolution: the spec carries the frame size and the engine computes the safe rect from it (section 7).
- The Hidden Past no-photo-zoom rule belongs to that channel and does not apply here.

## 4. Scene structure

A scene is data. The engine reads it and draws it; no scene-specific code is allowed in a component.

```
scene {
  id, claim_ids[], narration (exact sentence text), start_f, end_f   // from the timeline, never typed
  concept            // one sentence: what the viewer should understand
  frame              // {w,h}
  background         // layer ref
  layers[]           // ordered back to front
  camera             // keyframes on the shared world
  events[]           // timed things that happen, keyed to words or frames
  transition_in, transition_out
  sound[]            // sfx hits and music change, each with a source id
  evidence           // source id, page, excerpt
  rights             // register id and status
}
layer {
  id, kind, asset_ref | draw spec
  position, scale, rotation, anchor     // initial and final
  parallax           // coefficient against the camera
  opacity, mask, blend, shadow, glow    // initial and final
  motion             // {from_f, to_f, easing, props}
}
event {
  at: {word: "<text>", nth} | {frame}   // word times come from captions[].words[].from
  kind: highlight | draw | type | rise | multiply | pulse | reveal | swap
  target: layer id
  easing, duration_f
}
```

Every scene must state: narration, visual concept, initial and final composition, layers and their order, subject positions, background, typography, shapes and diagrams, movement, timing, easing, masks, lighting and glow and shadow, transition, SFX, music, evidence source and rights status. A scene that leaves any of these blank is rejected by the spec check (section 10), except that a field may say "none" with a reason.

Two scenes in a row may not share the same set of component kinds. This is the check that prevents one template repeating.

## 5. Rendering architecture

```
spec (per video)  ->  spec check  ->  narrate + timeline (existing)  ->  props  ->  Remotion composition  ->  mp4 + frames + QA
                         |                                  |
                  quote-in-excerpt,                word frames for events
                  fields, vocabulary
```

- Composition `LastClauseMotion` (long-form 1920x1080, Shorts 1080x1920, 30 fps) registered with the others. Its job is to draw a `Scene` for each timeline scene inside one `Stage`.
- **Stage** holds a world larger than the frame. The camera is a transform on the world (translate, scale, rotate) driven by keyframes. Layers carry a parallax coefficient so near layers move more than far ones.
- **Scene overlap.** The stage draws the outgoing and incoming scene together during a transition window, so a transition can move, mask or reveal one scene through the other. The `@remotion/transitions` presentation set is tried first; custom presentations are written where it falls short.
- Fonts come from `fonts-loader.js`. Colours come only from the `t` prop built from config.
- Grain is a static PNG (`public/fx/grain.png`), not a per-frame filter. Lesson recorded in the repository: a full-frame feTurbulence overran the shard time limit.
- Light leaks and blur use `@remotion/effects`, which needs `Config.setChromiumOpenGlRenderer("angle")` and Remotion 4.0.500 or later. This is untested here. If it does not render on the runner, light is drawn with gradients and `mix-blend-mode`.

## 6. Reusable components

Each one is built only after it has been rendered in a test scene and its frames have been looked at. The Moon sequence it is learned from is in brackets. Moon's footage and artwork are never used; each component draws our own assets.

| # | Component | What it does | Reference sequence | Status |
|---|---|---|---|---|
| 6.1 | `Stage`, `Camera`, `Layer` | Shared world, keyframed camera, parallax coefficients | all | untested |
| 6.2 | `WordHighlight` | Marker rectangle over the real page text. Each rect's wipe starts at the word time of its first word and ends at the word time of its last, so the sweep is paced by the narration. Text stays on top. Rects come from the existing rect maps | S2 | untested |
| 6.3 | `RouteDraw` | Draws a path between two icons using `@remotion/paths`, with an optional glow event | S3 | untested |
| 6.4 | `NodeLight` | Icon goes from dim to lit on an event, with a glow disc | S3, S5 | untested |
| 6.5 | `Ripple` | Concentric rings from a node, used once and only when the camera is still | S3 | untested |
| 6.6 | `TypedLine` | Characters appear on word time, caret on the leading edge. Only for quoted source text | S4, S5 | untested |
| 6.7 | `DocRise` | A real page capture rises from the bottom edge with a mask, then the camera pushes into one line | S5 | untested |
| 6.8 | `Multiply` | One object becomes a grid, then a tiled field, with a number read against it | S1 | untested |
| 6.9 | `Iris`, `LineCarry`, `Whip` | Transitions between scenes that carry an element across the cut | recipes in `video-shotcraft` | untested |
| 6.10 | `DepthCard` | Photo or page cut-out on a card over a blurred copy, with three-layer parallax | `depth-layer-moves` | untested |
| 6.11 | `Light` | Vignette, glow disc, light leak | S3, S5 | untested |
| 6.12 | `Counter` | A number that counts to its sourced value, tied to a sound tick | `number-count` sfx | untested |

Components 6.2, 6.3, 6.6, 6.7 and 6.9 matter most for The Last Clause because its evidence is documents: they make a page, a quote or a connection between named parties move for a reason. Photographs are not available for most of these subjects, so Gate D and the later videos rely on page captures, typeset sources, diagrams and maps, and on cut-out shapes built from our own assets.

## 7. Frame and safe areas

| Format | Size | Safe rect for text and key evidence |
|---|---|---|
| Long-form | 1920x1080 | x 96 to 1824, y 80 to 1000 |
| Shorts | 1080x1920 | x 70 to 1010, y 220 to 1500 (the top 220 and bottom 420 px are left for platform UI; this is the existing channel assumption and has not been checked against the platform) |

The Shorts correction (Gate E) fills the whole frame: the lower region that was empty in the old Shorts carries real content (a lower layer of the document, a status ledger that builds, or a diagram), within the safe rect for anything that must be read.

## 8. Asset pipeline

1. Source: page captures (cleared, already under `tlc/`), typeset text from fetched pages, diagrams drawn from sourced data, maps from existing geo data (`public/geo`), shapes and icons drawn in SVG. No photograph is used unless a licence is recorded.
2. Prep: any image prep (crop, cut-out, alpha) uses PIL or `rembg` and is for asset preparation only. PIL does not make finished frames.
3. Register: each asset gets a row in `ASSET-LICENCE-REGISTER.md` before it is used. A scene whose rights status is missing fails the spec check.
4. Layering: every asset used as a layer is stored as its own file so it can move independently. Flattened composites are not accepted as layers.

## 9. Audio sync

- The narration track is the timing authority, as today.
- Events key to words by frame (`captions[].words[].from`). A highlight, a typed line or a counter starts on its word, not on a fixed frame.
- Sound: a short sound hit on each reveal, from the CC0 files in `public/sfx/` (the five CC0 files under `sfx/cc0/`, the Kenney interface and impact files under `sfx/interface-kenney` and `sfx/cinematic`), with licences from their credit files. Silence is used as a beat before a hit where the scene calls for it, as measured in the reference.
- Music: the existing music mixing with ducking under narration. The CC BY 3.0 bed already used for the long-form pilots needs its credit on the video page.
- Nothing here has been listened to. Audio QA is limited to measurements (section 10).

## 10. QA process

Local inspection of renders is wasted work in this repository (renders run in GitHub Actions), so:

1. **Spec check (before narration):** all fields present; every printed quote is in a claim excerpt; every asset has a register row; adjacent scenes use different component sets; no scene is text only.
2. **Render (Actions):** a `preview/**` branch runs `platform/preview/run.mjs`, which renders the MP4, extracts contact-sheet frames and writes `qa-report.json`.
3. **Frame inspection:** I open the produced frames, at normal and at frame-by-frame spacing around every transition and event, and record what I actually saw. For the Gate D sequence I also extract the frames either side of each event.
4. **Deterministic metrics** (the `mograph-critic` skill's measurable half): per-scene motion energy (frame difference), the time between visual events, the longest still period, blackdetect, and the proportion of frame area that is empty. The vision-critic half is not run.
5. **Audio measurements:** integrated loudness, true peak, silence runs, and sound-hit timing against event frames. Reported as measurements. **No listening pass is claimed.**
6. **Scoring:** the 85 out of 100 gate uses a rubric written per video: concept, motion purpose, composition, typography, evidence clarity, sync, sound, and rights. Scores come only from what was inspected, and the rubric rows I could not inspect are marked "not assessed" and capped, not guessed.
7. **Comparison to the reference:** a side-by-side sheet of our event against the matching Moon mechanism, for the owner's review. Moon frames stay in the scratch folder and are not committed.

## 11. Render process and branches

| Item | Rule |
|---|---|
| Proof (Gate D) | One branch `preview/court-and-spotlight-lastclause-motion-proof`, which needs a spec `lastclause/motion-proof.mjs` and a branch route in `lastclause-preview.mjs` |
| Shorts (Gate E) | Existing `preview/court-and-spotlight-lastclause-<slug>` branches, one at a time |
| Long-form | `pilot/<episode-slug>` only after the engine is proven; held for now |
| Never | push to `main`, `sx/**`, `.github/workflows/realm-episode.yml`; commit MP4s |
| Order | One render at a time; the previous run is inspected before the next starts |

## 12. Build order

1. Gate D proof: `Stage`, `Layer`, `WordHighlight`, `RouteDraw` plus `NodeLight`, `TypedLine`, `DocRise`, one transition (`Iris` or `LineCarry`), `Counter` or `Multiply`. That covers the six techniques the directive names.
2. Inspect the proof. Fix. Only then promote the tested components.
3. Rebuild the Shorts on the engine (Gate E).
4. Rewrite long-form scene specs (Gate F). Long-forms will not repeat the proof's sequence of techniques.

## 13. Risks and unknowns

- `@remotion/effects` and `@remotion/transitions` are untested on the runner. Fallbacks are named above.
- Word timings depend on the narration engine. They exist for the Shorts path; the long-form path's word times have not been checked.
- Page captures give a document's real look but not every claim needs a page. Where no real image exists, a diagram or typeset source is used, but the scene must still be built from independent animated layers.
- A rendered frame is the only evidence a visual works. Nothing in this document is evidence of that.
- Moon's easing, layer structure and sound identity are not known (see the reconstruction). Our curves are chosen for our scenes, not copied.
