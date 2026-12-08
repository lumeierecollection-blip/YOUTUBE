# Visual plans: shared motion vocabulary and how to read the plans

Status: planning document. Nothing in it has been rendered except where a line says so. The motion test (`platform/longform/v2/episodes/court-and-spotlight-motion-ref.mjs`, workflow run 47518379857 on branch `pilot/court-and-spotlight-motion-ref`) is the only render of these scene types so far, and at the time of writing its result had not been inspected. Until it is inspected and passes, every plan below is a design, not a result.

## What the plans are built on

The plans use the repository's existing long-form system (lf2), not a new kit. The pieces are:

- Episode file: `platform/longform/v2/episodes/court-and-spotlight-<slug>.mjs`, beats with narration (`vo`) and a `scene` object.
- Renderer: `platform/longform/v2/render-episode.mjs` (beat by beat, 30 fps, joined with ffmpeg `xfade`).
- Scene library for the channel: `src/skills/remotion-render/channels/lf2/court.jsx` (types `collage`, `date`, `source`, `quote`, `amount`, `relations`, `timeline`) plus `world.jsx` (types `world`, `chapter`, `reel`), registered for `court-and-spotlight` in `channels/lf2/compositions.jsx`.
- Word cues: any `{ $w: "word", n, dt }` in scene props becomes the frame of that spoken word, taken from the per-beat word timings that `make-voice.mjs` writes.
- Footage: `fetch-footage.mjs` pulls Pixabay clips listed in the episode's `FOOTAGE` array. They are stock and are labelled illustrative on screen.
- Colour: only from `config/longform-v2.json` entry `court-and-spotlight` (background #07080A, second background #15181D, mark #FFE14D, accent #C8102E, date #FF5C7A). One known gap: the green STATUS chip is hardcoded in `court.jsx`.

The scale used to justify each scene's level is the one the repository already has, not a new one (see `../creative-system/VOX-STYLE-SYSTEM-DISCOVERY.md`): scene-director energy 1 to 10 with one dominant element and at most three; the mograph-critic rule that a hold longer than 0.5 s must be justified and that a near-constant velocity is a defect; MOTION-GRAPHICS-MANUAL Part D frame tokens; and the CLN cadence laws in `config/clone-grammar.json`.

## Motion presets named in the plans

Frame counts are at 30 fps. The numbers come from the Moon measurements in `../moon-reference/MOTION-SEQUENCE-STUDY.md` and the Manual's Part D tokens; where a number is a design choice rather than a measurement, the plan says so.

| Preset | What it does | Numbers used |
|---|---|---|
| CAM-PAN | The world camera slides to the next node. Easing in-out, with motion blur at peak speed. | 40 frames; blur peaks mid-move |
| CAM-DIVE | The camera pushes in on a node until a footage window fills the frame. | 62 frames, zoom 0.85 to 2.0, easing "dive" |
| NODE-POP | A node card enters on its cue word: scale 0.92 to 1.0, opacity 0 to 1, rise of 24 px, Manual token E.out | 9 frames |
| EDGE-DRAW | A line draws from one node to another on its cue word | 20 frames |
| TYPE-ON | A heading builds one word at a time, each word with a glitch step | word step 9 frames, glitch 3 frames |
| UNSCRAMBLE | A heading's glyphs scramble then resolve, tracking tightens | resolves on a cue word, 15 frames |
| DOC-PUSH | A real page fills the frame, the camera pushes in on the decisive line, the surroundings dim, a marker follows the spoken words | push 1.0 to 1.35 over the beat; marker on cue word minus 0.3 s |
| BLACK-BEAT | A held black frame between a chapter title and the next scene | 39 frames (1.3 s) |
| GLITCH-CUT | A strip-tear RGB split between two clips | 4 frames |
| DEFOCUS-BRIDGE | The outgoing shot blurs, the next shot arrives out of blur | 12 frames |
| WHIP | A horizontal blur transition between beats | ffmpeg `xfade=hblur`, 0.4 s |
| COUNT | A number builds digit by digit and settles | Not implemented in lf2 yet. Needs adding in `world.jsx` (a `counter` node). Plans that use it say so. |

## Capabilities the plans need that do not exist yet

These are the demonstrated gaps. Each is listed once here and flagged in the plans that depend on it.

1. COUNT (a number that builds). Needed for money and percentage beats. Without it the plans fall back to NODE-POP of the finished figure, which is weaker than the reference.
2. A portrait (1080 by 1920) version of `world`, `chapter` and `reel`. `world.jsx` and the SVG filters are written for 1920 by 1080. The Shorts plans assume this port. Until it exists the Shorts cannot be built from these scene types.
3. A per-episode FOOTAGE list for each long-form. Only the motion test has one. The lists are in `../ASSET-AND-FOOTAGE-REQUIREMENTS.md`.

## How to read a beat block

Each beat in a plan has this form.

- Line 1: beat id, estimated length (words divided by 2.23 words per second, the measured 134 words per minute, so an estimate until the voice take exists), scene type, Vox level and why.
- Background / Foreground: what fills the frame and what sits on it.
- Motion: start state, path, scale, opacity, blur, easing and duration, end state, using the presets above.
- Sync: which spoken words fire which movement, with the cue word.
- Type: what text is on screen. All text is lifted from the narration or from the cited source; nothing new is asserted.
- In / Out: the transition into and out of the beat.
- Footage: clip id, or "none, document".

A beat marked "document" shows a real captured page of the cited primary source. No page is shown for a claim the page does not make.
