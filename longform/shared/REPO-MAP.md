# Repo map for the long-form run (2026-12-31)

`lumeierecollection-blip/YOUTUBE`: public, ~28 GB, 600+ branches. Sparse, blobless, shallow clones only.

## main

| Area | What | Reuse |
|---|---|---|
| `config/channel-registry.json`, `config/channels.json` | channel list, editorial lines (older than the brief: the brief wins) | history, secrets prefixes: do not edit |
| `pipeline/run.py`, `production/<ID>/`, `.github/workflows/produce.yml` | current Shorts route (OpenFilm, stills/geo pages, stem mix, reviews) | folder conventions, evidence.md style |
| `platform/` (`longform/`, `contracts/`, `script-engine/`) | long-form v1/v2 engine, contracts, cue sheets | `platform/longform/v2/audio` library; `platform/contracts/*.schema.json` |
| `platform/longform/v2/audio/{music,sfx}` + `config/longform-audio-library.json` | 5 CC music beds, 10 SFX, licence records | used by the shared mix |
| `src/utils/tts_gemini.py` | Gemini TTS + faster-whisper word timing | **used by the shared TTS** |
| `src/skills/remotion-render/` | Remotion 4.0.507 compositions, per-channel folders | `engine: remotion` |
| `qc/technical_gates.py`, `tools/visual-qc/visual_clean.py` | ffprobe gates, OCR safe-area check (RapidOCR) | gates run in shared QA; visual_clean optional for channels |
| `tools/assets/fetch.py` | cleared-source asset fetch with provenance | use for assets |
| `tools/thumbnail/`, `tools/geo-page/`, `tools/film-builder/` | Shorts thumbnails, maps, document pages | maps/documents for Hidden Past, Last Clause |
| `docs/longform/` | sound, design, sourcing and QA research | read before designing |
| `docs/moon-study/` | @moon-real study | The Last Clause creative reference |
| `.claude/skills/longform-audio-mix`, `.agents/skills/{vox-style-treatment,cinematic-camera,article-highlights,motion-graphics,remotion-*}` | instructions | design guidance |
| `.github/workflows/longform-*.yml`, `block-unreviewed-media.yml`, `tests.yml` | older long-form; video files may not be committed without an allow-list entry | do not edit |

## Branches with long-form or channel work (read with `git show origin/<b>:<path>`; never push to them)

| Branch | Contains |
|---|---|
| `seven/lf-the-last-clause` | HyperFrames 0.10.75 (Apache-2.0) scene library `platform/seven/hf-library` with 16:9 layout, chapter join, documentary audio; `seven-hf-render.yml`. Also has AI Tested themes |
| `seven/lf-dopamine-loop` | `platform/seven/dl-library/longform/`: Node scene engine, per-chapter render jobs, composed score (FluidSynth) |
| `seven/lf-hidden-past` | `tools/hp-long/` (Commons fetch, 16:9 geo page, assembly, review), `hp-long.yml`, `production/longform/HP-L1` |
| `seven/e8-rsf` | the liked RSF sound and picture: `production/e8-rsf/{scene,rsfcam,overlay,sound}.py`, `e8-rsf.yml`; SOLSYS scripts in `platform/channels/red-space-facts/solsys/` |
| `bench/gray-matter-voice`, `claude/preview-gray-matter-*` | Gray Matter voice tests and Anima-figure preview route |
| `bench/hyperframes`, `bench/remotion-audit` | engine benchmarks |

`seven/*` builds encrypt their outputs to a `seven-data` branch. This run uses 14-day Actions artifacts instead, as the brief says.
Open PRs (#8, 11, 14, 15, 18) are unrelated to this run. Other renders (`seven/e8-*`) are running: leave them alone.

## Candidates

| Candidate | Verdict |
|---|---|
| Shared `html` engine (Playwright + ffmpeg) | **default**: already installable free, any canvas/SVG/three.js page, chunkable |
| Remotion 4.0.507 (in repo) | supported; free for individuals and teams up to 3 (Remotion licence) |
| HyperFrames (in `seven/*`, Apache-2.0) | supported through `engine: cmd`; reuse the TLC/AIT themes if wanted |
| opus-motion-library (MIT, Remotion components) | optional: a channel may vendor single components with the licence; not installed |
| vox-style-video / vox-director variants | not used: the versions found drive paid video APIs. The repo's own `vox-style-treatment` skill covers the look |
| Anima | the Gray Matter preview route on its own branches; a picture asset source, not pipeline infrastructure |
| BitsLogicReelAutomation | no licence published: ideas only, no code |
