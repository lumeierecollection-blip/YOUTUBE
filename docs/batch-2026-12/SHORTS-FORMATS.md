# Shorts production formats in this repo (batch 2026-12)

Read from the repo on 2026-12-04. The sections below describe the repo's own formats. Findings about the outside reference Shorts (hobQPdmazx0, fJNdfptwWho, 3wFAMwKi3O0, g3Mh8Hws-jo) are in `REFERENCE-ANALYSIS.md`; the audio descriptions there are model analysis, not human listening.

## Common rules

- `config/channel-registry.json` sets `max_shorts_seconds: 30`. `platform/production/fixed-short.mjs` defaults to `minSeconds 20`, `maxSeconds 30`. The AI Tested InsiderForce-style template runs 30 to 40 s (own measured Shorts), so a spec that goes past 30 s must say so and cannot use the fixed-short path unchanged.
- Facts come only from fetched sources. Each claim carries a record with source URL, excerpt and status; `fixed-short.mjs` stops the run if a sentence cites a claim that does not exist or has none.
- Scripts written directly are marked "not reviewed by the script engine critic". That label stays.
- Voice is generated once at its own pace and never sped up; a take that runs long is voiced again.
- Upload only through `upload-approved.yml` (private, SHA-256 allow-list).

## AI Tested

- Path 1, InsiderForce-style template (locked, memory rule): `data/ai-tested/shorts-v5/if/<id>.txt` plus `render/src/IF.tsx`, rendered by `.github/workflows/if-short.yml` (push to a `render/*` branch listed in the workflow, `IF_IDS` picks the Short). Edge-tts voice. Light grid ground, real interfaces, no purple, no green terminal.
- Path 2, SX Shorts: `platform/shorts-sx/specs/<slug>.mjs`, workflow `shorts-sx.yml` (branch `sx/**` or dispatch with slug; slug otherwise read from `data/uploads/short-plan.json`). A spec exports `SCRIPT`, `SHOTS` (a trigger word, a kind: full, page, stat, year, money, and a photo or value), `PHOTOS` (Commons file, with credit), `FOOTAGE`, `SOURCES`. Prep (Pixabay, Commons, captures, Gemini voice, faster-whisper word timings), 10 shards, join. Limits: prep 45 min, render 60 min, join 20 min.
- Required for this batch: result shown in 0 to 3 s, no 3 to 11 s setup bridge (diagnosis), a test we ran ourselves, real captures.

## Hidden Past

- `platform/channels/hidden-past/vox-*-story.mjs` (for example `vox-capone-story.mjs`): about 30 s layered Vox cut. Exports `SLUG`, `TOPIC`, a Wikipedia article, claims whose text the run must find in the fetched article before it renders, and Commons public-domain pictures with licences read from the API on the run.
- Visual rules (`channel.json`, vox-style-treatment): light paper ground, one accent `#A64B14`, archival photos never zoomed, panned or scaled, primary source and later interpretation labelled apart, dated maps carry their date, document treatment only for public-domain scans. No memes, no sounds.
- Voice `en-GB-RyanNeural` (generated, never a human recording).
- Gate: `voxGate` measures the final MP4 (photo stability, grade, vignette, halftone, grain, annotation draw-on).

## Rival Lines

- `platform/channels/rival-lines/final-story.mjs`, `messi-story.mjs`: Format B match analysis. Every figure is computed from StatsBomb open data by `analysis_*.py`, which stops the run if a quoted figure differs. Claims are `measured_statistic`.
- Pitch graphics and crests, no cartoons. No third-party match footage in this batch.

## Gaps to settle before the Shorts are written

1. Whether Shorts for this batch stay at 30 s or follow the 30 to 40 s AI Tested template; decide per spec and record it.
2. HP and RL Shorts reach the fixed-short path through channel story modules, not through SX specs; confirm the workflow that renders each (likely `ship-short.yml`) before the first one.
3. Shorts reference findings: done, see `REFERENCE-ANALYSIS.md` (measured cut counts and loudness; hook, evidence and visual sequence per reference).

## Settled by the Phase B previews (2026-12-04)

- Window is 25 to 40 s: the preview path enforces it through `runFixedShort` `minSeconds`/`maxSeconds`. The AI Tested config cap `max_shorts_seconds: 30` would reject the 32.3 s AT-S1 and must be raised before any production render.
- HP and RL preview Shorts were rendered through `channel-preview.yml` (branch `preview/<channel>-<slug>`), which publishes the preview to `automation/previews`. The `sx/**` path was deliberately not used: it chains to `ship-short.yml`, which uploads privately.
- Measured preview job time for a Short is 11.5 to 18.4 minutes in Actions, above the under-5-minute target. The cause is not diagnosed.
