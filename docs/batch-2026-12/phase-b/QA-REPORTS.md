# Preview QA reports (Phase B, 2026-12-04)

Method and limits, stated plainly:

- Shorts: the engine's own automated QA (duration, resolution, black or frozen segments, voice engine, words per minute) plus my visual inspection of each run's contact sheet and sampled frames. Longs: visual inspection of the stills contact sheets only.
- The inspector is a model, not a person. Nobody has watched a full preview at speed, and **nobody has listened to any audio**. No listening QA has passed for any video.
- Deterministic checks ran before any Gemini use; Gemini was used only for reference analysis, not for judging our previews.
- The categories requested: overlap, collisions, wrong stats or footage, missing assets, clipping, margins, typography, contrast, timing, continuity, narration to visual accuracy. A line says "none seen" only where I looked at that frame; it is not a guarantee about frames I did not see.
- Loudness: each Short runs a post-pass aimed at -14 LUFS. The delivered file was never re-measured; the figures below are the pre-pass raw level and the pass's own prediction.

## Shorts

### RL-S1 Japan 2-1 Spain, run 47289797867, 31.0 s, job 17.5 min
- Overlap, collisions, clipping, margins: none seen in the contact sheet.
- Wrong stats: none found; the pass bars show 883 mid count-up in the contact sheet and 1,093 (19%) at 13.2 s. Sampling artefact.
- Footage: none in the Short; all graphic. No split layout (does not exist in the engine).
- Timing: inside 25 to 40 s. Job time misses the 5 min target; cause undiagnosed.
- Audio: voice only, no bed, no SFX, not listened to.
- Open: script not reviewed by the engine critic.

### RL-S2 Netherlands 2-2 Argentina, run 47289791080, 31.3 s, job 11.5 min
- Visual categories: none seen in the four scenes.
- Footage: none; all graphic.
- Timing and audio: as RL-S1.

### HP-S1 Northwest Angle, run 47301118680, 33.2 s, job 16.4 min
- Framing and labels fine in all eight scenes.
- Overlap: the stat panel (149 people, 70% trust land) overlaps the polygon in scene 7.
- Typography: caption groups can cross a sentence boundary ("149 people live there The", "Would you have moved the"). This is a shared-engine limit, not fixed here.
- Wrong or weak content: the Mitchell Map oval is a labelled schematic, not the map; route length is OSRM's 26.0 mi against the article's 25 mi; boundaries are OSM-derived. All are labelled or disclosed in the package.
- Rights: Sentinel-2 cloudless by EOX, CC BY 4.0, credit on screen. Mosaic dates are not stated per tile, so the video must not claim a date for the imagery.
- Code-constant overlay colours (SCR-13 gap).
- Audio: gemini Rasalgethi, 135.8 wpm, voice only, not listened to.

### HP-S2 Point Roberts, run 47301118845, 30.2 s, job 18.4 min
- Framing fine after the tile-size fix.
- Continuity: Sentinel-2 mosaic seams visible over the water.
- Missing content: the store-grant and border-closure beats were dropped by the fitter.
- Audio: gemini Rasalgethi, 147.3 wpm, voice only, not listened to.
- Code-constant overlay colours (SCR-13 gap).

### AT-S1 Same question, run 47304503690, 36.05 s, job 5.2 min
- Engine QA: pass; 1080x1920, 30 fps; narration 35.5 s, 128.3 wpm, gemini Sadaltager. Raw loudness -19.9 LUFS, predicted about -15.6 after the pass.
- Overlap: the totals title wrapped into its subtitle in the first render (run 47302236333); fixed, confirmed clean in this render.
- Margins and layout: hook and score scenes leave the lower third empty. Not fixed.
- Stats: every figure asserted against `data/longform/ai-tested/consistency-2026-12.json` when the module loads (weekday 10, 8, 2, 0; totals 70, 29, 6 of 70).
- Footage: no real capture; stored replies drawn by our composition. No fake interface chrome.
- Timing: scene boundaries 0 / 6.5 / 15.5 / 17.9 / 22.3 / 28.1 / 36.0 s.
- Audio: voice only; the Edge voice was requested for calibration but the QA reports gemini Sadaltager. Not listened to.
- Open: `max_shorts_seconds` is 30 in the channel registry; script not reviewed by the engine critic.

## Longs (stills only)

### RL-L1 Argentina-Saudi (stills run 47289776102)
- Stats: boards drawn from StatsBomb 360 and event data for match 3857300; I did not re-derive every figure against the source in this phase.
- Footage: none; boards only.
- Wrong or misleading imagery: a squad photo and a 2022 final penalty photo, both labelled "not this match". The penalty photo shows sponsor boards and is weak filler.
- Continuity: the "pitch" boards use one drawing language throughout.
- Not testable from stills: timing, motion, audio.

### RL-L2 Germany-Japan (stills run 47289782181)
- Same as RL-L1. Khalifa International Stadium photo (2009) is a labelled file photo. The ESPN 76' versus our 75' clock difference is handled in captions.

### HP-L1 Chagos (stills run 47286952156)
- Includes a labelled "not this event" file photo.
- Archival images are fetched at build; `public/lf2/hidden-past` is absent from this checkout, so credits must be re-verified.
- A previous Chagos long timed out at the finish step; the full render time is unproven.
- ESTABLISHED / DISPUTED tag layer: not built.

### HP-L2 Baikonur (stills run 47286958604)
- Includes a labelled "not this event" file photo.
- The lease text is not read; only quoted as reported.
- The "crewed space flight" line must be re-read in the voice (ASR heard "crude space flight").

### AT-L1 Consistency (stills run 47286967059)
- Blank bar panels in some stills; a text-heavy verdict scene.
- About 2.3 min against the 5 min target.
- No real captures. A light terminal scene is committed but was not shown in a rendered frame in this phase.
- Not testable from stills: timing, motion, audio.
