# Vox-style system discovery (Production Reset, Step 1)

Date: 2026-12-05. Branch `batch/ten-videos-2026-12`. Author: the single primary agent. Nothing in this file is a claim that the new system has been used: it records what exists in the repository, what was read, and what is missing. Where a path is named it was opened and read unless it is listed under "Not read".

## 0. Corrections to my earlier position

Two statements I made earlier were wrong and are withdrawn.

1. I said no Vox implementation in the repository composites moving footage. That is false for the repository as a whole. `OffthreadVideo` is used in `src/skills/remotion-render/channels/lf2/{compositions,hidden,ix,rival}.jsx`, `channels/rival-lines/serious.jsx`, `channels/sx/compositions.jsx` and `rival-lines/RivalLinesVideo.jsx`, and there is a licence-filtered footage fetcher (`platform/longform/v2/fetch-commons-footage.mjs`). What is true is narrower: none of the *Vox-named* components (the Hidden Past sticker Vox, `CourtVoxShort`, `CourtVoxPackShort`, `VoxStill`) places a moving clip. Footage compositing lives in the long-form v2 system (section 3).
2. The Gate D kit (`court-and-spotlight/motion/{kit,parts,proof,cues}`) was built without reading the repository's long-form v2 system. It duplicated parts of it and, in places, broke rules the repository already has (section 7). It is not the system to build on.

## 1. What "Vox style" means in this repository

There is no single "Vox system". The word names four different things, and the Last Clause brief touches all four:

| # | Meaning | Where | Format |
|---|---|---|---|
| V1 | The photo-treatment and annotation look: desaturated editorial grade, vignette, grain, halftone, ONE accent colour used for a hand-drawn circle or underline, photos never moved | `.opencode/skills/vox-style-treatment/SKILL.md` and `.agents/skills/vox-style-treatment/SKILL.md` (the two copies differ; the `.agents` one adds the no-photo-zoom rules and the Hidden Past page); style 3 in `scripts/editor/styles.mjs`; `effects/PhotoTreatment.jsx`; `effects/VoxStill.jsx` | 9:16 stills and Shorts |
| V2 | The layered sticker/collage Vox | `src/skills/remotion-render/channels/hidden-past/vox-beats.jsx` (291 lines; exports `Board, Tape, Tri, Dot, Sticker, Cut, Num, Title, Stamp, Strip, MapBoard, Cap, hand`; composition `HiddenPastVoxBeats`, 1080x1920, 30 fps); gate `scripts/autopilot/vox-gate.mjs` (`voxGate`); pipeline documented at `docs/AUTOPILOT.md` lines 33 to 52 | 9:16 |
| V3 | Court & Spotlight Vox shorts | `channels/court-and-spotlight/vox.jsx` (`CourtVoxShort`), `voxpack.jsx` (`CourtVoxPackShort`, `voxPackCompositions`); style profile `platform/channels/court-and-spotlight/styles/vox.json`; proof story `proof-vox.mjs` | 9:16 |
| V4 | The "VOX explainer" scene family in long-form: ownership and money-flow diagrams, term-definition cards, comparisons, charts | `channels/lf2/celebnews.jsx` (`Flow`, `Explainer`, `Compare`, `Bars`, `Record`, `Cover`, `Post`); sample `platform/longform/v2/episodes/celebrity-news.mjs`; recorded in `docs/longform/PHASE2-REPORT.md` section 4 | 16:9 |

V4 is the only Vox meaning that exists in landscape. It is a set of diagram scenes with entrance fades and arrow draw-ons, not an animation scale.

## 2. The ten items the reset asked for

1. **Exact Vox animation system or scale.** No numeric scale or tier list was found. I searched every file for "vox" near level, scale, tier, rubric, rating or grade; the only hits are `scripts/editor/styles.mjs:5` (style index 3 of 5, a look, not a level), `scripts/autopilot/qa.mjs:10` (the VOX rule forbids scale/pan on photos) and `scripts/autopilot/run.mjs:16` (a stage name). The closest existing rubrics are listed in section 5. I will not invent a scale. Where the reset asks me to "use the existing Vox scale per scene", I will use these named rubrics and say which.
2. **Skills intended to produce it.** `vox-style-treatment` (look and acceptance checklist), `scene-director` (energy 1 to 10, one dominant element, at most 3 elements, a carry-across-the-cut rule, no repeated transition, scene-plan JSON), `mograph-critic` (render, sample frames, `scripts/qa_frames.py`; velocity_linearity of 0.80 or more counts as a defect; margins; alignment clusters; holds over 0.5 s; hard cap of 3 iterations), `video-shotcraft`, `.agents/skills/motion-graphics`, `remotion-render`. Also `filmmaker`, `vfx-audit`, `video-review`, `cinematic-camera` (not read, see section 8).
3. **Rendering architecture.** Remotion compositions registered per channel and rendered in GitHub Actions. For long-form: `platform/longform/v2/render-episode.mjs` takes an episode storyboard (`platform/longform/v2/episodes/<slug>.mjs`), makes one voice take (`make-voice.mjs`), renders each beat with the generic `LF2Scene` composition (`channels/lf2/compositions.jsx`) for exactly the beat's length, joins beats with ffmpeg crossfades, mixes sound and normalises to -14 LUFS. Themes come from `config/longform-v2.json`. For Shorts: `platform/production/fixed-short.mjs` (`runFixedShort`) via the `preview/court-and-spotlight-lastclause-*` branch route.
4. **Existing animated scene examples.** Hidden Past `HiddenPastVoxBeats`; `CourtVoxShort`; `LF2Scene` types per channel (`COURT` in `lf2/court.jsx`: `Source, Quote, Photo, Transcript, CaseTimeline, Ledger, Amount, Relations, Collage, DateCard`; `CELEB` in `lf2/celebnews.jsx`; `RIVAL`/`IX` in `lf2/rival.jsx` and `lf2/ix.jsx`; `HIDDEN`/`EP`/`FX`); `Montage` and `Cutaways` (real clips over any scene). Court & Spotlight long-form episodes already exist: `court-and-spotlight-{kalshi-swap,live-nation,match-group,amazon-prime,ticket-rule}.mjs`.
5. **Transitions and presets.** `LF2Tx` plus `Transition` in `lf2/kit.jsx` (kinds seen in the Swift episode: dissolve, wipe, push). The Rival Lines `ix` kit has a camera that keeps pushing through every scene (`Ground`). For Shorts the clone family forbids crossfades and uses hard cuts with a 4-frame snap (`clone/clone-motion.js`, `CLN-10`). `MOTION-GRAPHICS-MANUAL.md` Part D defines five entrance patterns (POP, RISE, DRAW, GROW, TRACE) and motion tokens `D = {micro 4, short 6, base 9, large 12, complex 15, push 60, hold 45}` frames.
6. **Backgrounds and composition.** `Glow`, `Ground` (paper with grain, teal with glow and faint grid, plum), `Finish` (grain and vignette, `lf2/kit.jsx`), `GeoMap` relief maps, `PhotoTreatment` (postprocessing Vignette, Noise, ChromaticAberration, DotScreen, LUT).
7. **Typography and infographics.** Per-channel fonts in `lf2/kit.jsx` (`F.display, F.grot, F.mono, F.cond, F.serif, F.sans`); `MOTION-GRAPHICS-MANUAL.md` Part A (grid, colour, type, icons, shapes, background); `DETAIL-REFERENCE.md`, `LAYOUT-SYSTEM.md` (named, not read).
8. **Quality standards.** `vox-style-treatment` checklist; `voxGate` (measures the final MP4: photo stability, grade, vignette, halftone, grain, annotation draw-on); `docs/longform/PRODUCTION-QA-STANDARDS.md` and `platform/longform/qa/visual-audio-qa.mjs`; `CHECK-REGISTER.md` (every gate ID); `MOTION-GRAPHICS-MANUAL.md` Part H (contact sheet, safe rect, frame-0 versus last-frame loop); `scripts/gate-clone-cadence.mjs` for the clone family.
9. **Timing and narration sync.** Long-form: voice is one continuous take cut at pauses into per-beat clips, so beat length equals voice length plus the crossfade (`render-episode.mjs`, `make-voice.mjs`). `MOTION-GRAPHICS-MANUAL.md` C2 states the synchronisation law and H4 requires every Stage entrance to begin within four frames before to two frames after the anchor word. Word-level timing for custom animation did not exist in the long-form path; Gate D added it (`motion/cues.mjs`).
10. **How a playable MP4 is made.** Long-form: `node platform/longform/v2/render-episode.mjs <slug>` (voice, per-beat Remotion render, ffmpeg join, loudnorm), output `output/longform-prod/<slug>/episode.mp4` and `render-log.json`. Shorts: `runFixedShort`. Both run in GitHub Actions only (see `feedback_github-only-verification`).

## 3. The system that matches the Last Clause long-forms: long-form v2

The Last Clause is a Court & Spotlight format at 16:9. The existing system for that is already in the repository and was built the way the reset asks: from reference videos, frame by frame.

- `docs/longform/DESIGN-LAWS.md` names the Court & Spotlight build list: source capture with highlighted line and credit tag, blur-reveal social post, dated transcript card, quote card, timeline strip, allegation-versus-finding ledger, provenance bug. Rule: real photographs only; an allegation and a finding never share a card.
- `lf2/court.jsx` (228 lines) implements those scenes.
- `lf2/compositions.jsx` adds `Montage` (full-frame shots, "a new picture every about 2.5 to 4 s, hard cuts, something always moving") and `Cutaways` (clips over any scene), both through `OffthreadVideo`, with a per-shot slow push.
- Footage: `platform/longform/v2/fetch-commons-footage.mjs` keeps only CC0, public domain and plain CC BY files, cuts short segments over HTTP (never whole videos), strips audio, writes `public/lf2/footage/cm-<n>.mp4` and a `footage-commons-<slug>.json` with author, licence and page; `render-episode.mjs` draws the credit on screen. `fetch-footage.mjs` is the Pixabay equivalent.
- The Rival Lines `ix` kit (`lf2/ix.jsx`) documents the exact method required by the reset: it was "rebuilt frame-by-frame against" a reference video, with the measured grammar copied and the reference's art not used.
- The clone family (`src/skills/remotion-render/clone/*`, `config/clone-grammar.json`, `CHECK-REGISTER.md` section 3.20) measures a reference's cadence from decoded pixels (events per 10 s, cuts per 10 s, longest wait for something new) and gates the render against it. It is built for 9:16 Shorts.

## 4. Demonstrated gaps in the existing system (with evidence)

1. The long-form join uses crossfades only. `render-episode.mjs` header: "the storyboard's bespoke LF2Tx transitions are NOT used here - a known limit". Moon cuts and moves on the spoken word, so transitions must be added or the beat renderer must render across cuts.
2. `docs/longform/PHASE2-REPORT.md` section 6: "No motion, audio or pacing verified (stills only)". The long-form system has produced approval stills; I found no inspected motion output for Court & Spotlight.
3. Footage selection in `fetch-commons-footage.mjs` is tuned to football (the default `TOPIC` and `NOT` expressions), but the episode may supply its own `COMMONS.topic` and `COMMONS.not`, so it can be reused. Clips are scaled to 1280x720, below the 1920x1080 canvas.
4. `PHASE2-REPORT.md` section 3: no licensed court video, press-conference, interview or red-carpet footage had been found for Court & Spotlight (2 footage gaps for the Becker sample).
5. Music: "Music beds still missing from the repo" (Phase 2); the Gate D proof used an original suspense bed already in the repository.
6. No numeric Vox animation scale exists (item 1 above).

## 5. Rubrics I will use in place of an invented scale

| Rubric | Source | How it is applied per scene |
|---|---|---|
| Energy 1 to 10 and shot card | `scene-director/SKILL.md` | Every scene gets an energy number, one dominant element, at most three elements, and a stated carry across the cut |
| Entrance patterns POP, RISE, DRAW, GROW, TRACE and motion tokens | `MOTION-GRAPHICS-MANUAL.md` D1 and D2 | Named per element. Applies fully to the flat 12-channel style; for lf2 it is a vocabulary, not a law, see section 7 |
| Measured cadence | `config/clone-grammar.json`, `CLN-01` to `CLN-04` | Used as the model for how I will measure Moon: events per 10 s, cuts per 10 s, p90 and max wait |
| Frame QA | `mograph-critic` and `scripts/qa_frames.py` | Run on sampled frames of the rendered clip, at most 3 iterations |
| Vox acceptance checklist | `vox-style-treatment` | Applies only to scenes that use a treated photograph |
| Per-channel design laws | `docs/longform/DESIGN-LAWS.md` | The long-form scene vocabulary for Court & Spotlight |

## 6. Plan implied by the discovery

- Long-forms: build on long-form v2. New Last Clause scene types go into `lf2/court.jsx` or a new `lf2/lastclause.jsx` registered in `LIB` in `lf2/compositions.jsx`; episodes go in `platform/longform/v2/episodes/court-and-spotlight-<slug>.mjs`; footage through `fetch-commons-footage.mjs` with a per-episode `COMMONS` list.
- Shorts: the existing Shorts route (`lastclause-preview.mjs`, `runFixedShort`) stays, but the visual layer is rebuilt from the V3 `CourtVoxPackShort` parts and the clone-motion rules, not from the Gate D landscape kit.
- Extensions are allowed only where a gap in section 4 is proven. Candidate extensions: render transitions across the beat join; word-time cues (already written in `motion/cues.mjs`, usable as is); 1920x1080 footage segments.

## 7. Where the Gate D kit conflicts with existing rules

`MOTION-GRAPHICS-MANUAL.md` D6 and D7 forbid parallax, rotation other than a pie sweep, motion blur, shake and wobble for the 12-channel flat style (`compositions/motion-graphics.jsx`). The Gate D kit uses parallax layers, a blurred whip pan, a shaking slam and rotation. That manual governs a different composition, so this is not automatically a violation, but it shows the kit was written without the repository's rules in view. Long-form v2 has no such ban: `ix.jsx` pushes the camera through every scene and `Montage` uses a slow push and drift. The decision on the kit is deferred until the reference test shows which parts are needed.

## 8. Not read (stated plainly)

Not read, so nothing above relies on them: `.opencode/skills/{filmmaker,vfx-audit,video-review}/SKILL.md`, `.agents/skills/cinematic-camera/SKILL.md`, `data/vfx-audit.md`, `DETAIL-REFERENCE.md`, `LAYOUT-SYSTEM.md`, `compositions/motion-graphics.jsx` beyond its header, `channels/hidden-past/{collage,vox-capone,vox-crime,vox-hans,vox-zim}.jsx`, `channels/_shared/parts.jsx`, `scripts/autopilot/{visual-vocabulary,hidden-past,map-vox}.mjs`, `scripts/qa_frames.py`, `scripts/editor/graphics.mjs`, `docs/longform/{PHASE3-REPORT,PRODUCTION-QA-STANDARDS,CHANNEL-VISUAL-GRAMMAR,AUDIO-TRANSITIONS}.md`, the Court & Spotlight long-form episode files, `lf2/court.jsx` bodies (exports only), `clone/CloneVideo.jsx`, `docs/operations/SPECIALIST-SKILL-AUDIT.md`. Read in full or in the relevant part: the two `vox-style-treatment` skills, `scene-director`, `mograph-critic`, `video-shotcraft`, `motion-graphics`, `vox.jsx`, `voxpack.jsx`, `vox-beats.jsx`, `vox-gate.mjs`, `VoxStill.jsx`, `celebnews.jsx`, `celebrity-news.mjs`, `lf2/compositions.jsx`, `lf2/ix.jsx` header, `lf2/hidden.jsx` header, `render-episode.mjs` header and scene-prop code, `fetch-commons-footage.mjs`, `clone-motion.js`, `CHECK-REGISTER.md` section 3.20, `MOTION-GRAPHICS-MANUAL.md` Parts D and H and the outline, `docs/MOTION-GRAPHICS-SPEC.md`, `docs/longform/DESIGN-LAWS.md`, `PHASE2-REPORT.md`, `PHASE4-RECOVERY-REPORT.md` head.

## 9. Stop-condition status after Step 1

| Reset stop condition | Status |
|---|---|
| Vox system not found | Found, with the caveat that "Vox" names four things and long-form v2 is the landscape one |
| Applicable skills unread | Partly: the core skills are read, six are listed in section 8 as unread. To be closed before the reference test |
| Moving reference sequences uninspected | OPEN. Step 2 has not been done yet |
| Ten visual plans missing | OPEN |
| Rendering architecture not demonstrated | OPEN. Described from code; not yet run for a Last Clause long-form |
| Test mostly stills | Not yet built |
| Footage replaced by stills | Not yet decided |
| Backgrounds and compositions not designed | OPEN |
| Output not compared with the reference at normal playback | OPEN |

Ten-video production remains blocked.
