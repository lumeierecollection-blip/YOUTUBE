# Hidden Past: approved visual baseline

Owner decision (corrective mission, 2026-12-18): the most recent History Shorts are the accepted baseline. Older Shorts and the generic channel-preview output are rejected. This file pins what the baseline is, so nothing can drift back silently.

## What the baseline is

- Composition id: `HiddenPastSatShort` (registered in `src/skills/remotion-render/channels/hidden-past/compositions.jsx`, drawn by `sat-short.jsx` through `lf2/geomap.jsx`).
- Built by `platform/channels/hidden-past/sat-short-preview.mjs` with stories in `sat-stories.mjs`. Code commit: `597b9dd7109eef00627e231aee7ac9d3f8e29dc3`.
- Identity: one continuous satellite-map camera (Sentinel-2 cloudless imagery, EOX, CC BY 4.0), overlays drawn on the imagery as each sentence is spoken (fills, boundaries, routes, labels, figure stat), a locator inset, heavy word-timed captions, a music bed and effects on camera moves.
- Reference channel: RealLifeLore.

## Evidence (real files)

Posted Shorts, downloaded from YouTube with yt-dlp:

| Video | Duration | Size | sha256 (first 16) | Sheet |
|---|---|---|---|---|
| Llivia (`1by9irvCdu0`) | 35.25 s | 21.3 MB | 2bababd6787bd3fc | `hp-posted-llivia-sheet.jpg` |
| Point Roberts (`5ygk42Oso1U`) | 30.33 s | 5.3 MB | e72b7e616cb09435 | `hp-posted-point-roberts-sheet.jpg` |
| Diomede (`qD5PvhwNtmo`) | 27.31 s | 8.6 MB | d25fc35c609ae81b | `hp-posted-diomede-sheet.jpg` |

Unposted renders of the same system (Actions runs 49503974589 and 49503964615, 2026-12-15):

| Render | Duration | sha256 (first 16) | Sheet |
|---|---|---|---|
| Baarle (branch `preview/hidden-past-baarle`) | 30.10 s | 8b3df233255de05f | `hp-baarle-contact-sheet.jpg` |
| Campione (branch `preview/hidden-past-campione`) | 31.00 s | 05e33b04db694605 | `hp-campione-contact-sheet.jpg` |

The MP4s are not committed (size). They stay in `C:\Users\user\yt-shorts`.

## Measured traits (ffmpeg, `scripts/gate-visual-baseline.mjs`)

| Video | Hard cuts (scene > 0.4) | Longest frozen stretch | Mean frame difference (YDIF) |
|---|---|---|---|
| Llivia | 0 | 0.53 s | 1.52 |
| Point Roberts | 0 | 1.07 s | 1.24 |
| Diomede | 0 | 1.07 s | 0.84 |
| Baarle | 0 | 0.00 s | 1.60 |
| Campione | 0 | 0.67 s | 0.84 |
| Rejected Sarajevo 1218 sample (run 50292889610) | 0 | 4.20 s | 0.27 |

PySceneDetect found 13, 2 and 1 cuts on Llivia, Point Roberts and Diomede at its default settings. Cut count is a weak metric for this grammar. Frozen stretch and motion separate the baseline from the rejected sample, so the gate's thresholds are: 0 to 3 hard cuts, longest freeze at most 1.5 s, mean YDIF at least 0.6, duration 25 to 36 s.

## The regression gate

`config/visual-baselines.json` lists, per channel, the approved compositions, forbidden legacy compositions, measured thresholds and the documented fallback engines. `node scripts/gate-visual-baseline.mjs --channel hidden-past --composition HiddenPastSatShort --video <mp4>` exits 0, 1 (rule failed) or 3 (BLOCKED, no approved baseline).

Tested on 2026-12-18:

- The five accepted renders pass (exit 0).
- The rejected Sarajevo sample fails with RBL-7 (frozen 4.2 s) and RBL-8 (motion 0.27) (exit 1).
- `HiddenPastVoxZim` fails with RBL-1 (forbidden legacy composition) (exit 1).
- `court-and-spotlight` returns RBL-2 BLOCKED (exit 3): no approved baseline yet, so no old template can be used.
- A `static-slideshow` fallback fails with RBL-4 (exit 1).

## What this does not prove

- The gate checks the composition id and three measurements. It does not look at the picture. A video can pass and still be wrong; frames must be viewed.
- It is not yet called by any workflow. Until `channel-preview.yml` and the production workflows run it, it protects nothing in production. That wiring is the next step.
- The thresholds come from five accepted renders and one rejected one. That is a small sample.
- The forbidden list for Hidden Past is the older Vox and doc compositions. I have not confirmed with the owner which of them they consider rejected.

## Open owner decision

`platform/channels/hidden-past/channel.json` forbids moving archival photographs. The camera mandate asks for movement through documents. The map camera is not affected. Document and photo camera work on Hidden Past stays off until the owner decides.

## Allowed improvements

Better animated map transitions, timelines, document reveals, camera moves and layered compositions, as long as the satellite-map identity and the measured traits above hold.
