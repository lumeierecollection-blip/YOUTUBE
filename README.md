# Reference-faithful YouTube production

This repository makes videos for four faceless channels by **replicating the formula of real, successful reference videos**. Each channel has its own references, and Shorts and long-form are separate. Nothing here is a generic AI video generator. The old automation system is retired; its README is kept as `LEGACY-README.md` for history.

| Channel | References (Shorts) | Formula file |
|---|---|---|
| The Last Clause | Moon (@moon-real), 5 Shorts | `research/reference-library/the-last-clause/shorts/FORMULA.md` |
| AI Tested | AI Search, bycloud (faceless parts), AIRevolutionX; Species is secondary (presenter-led) | `research/reference-library/ai-tested/shorts/FORMULA-FACELESS.md` |
| Rival Lines | Football Made Simple, 3 Shorts (structure only; faceless full-frame board) | `research/reference-library/rival-lines/shorts/FORMULA.md`, `FULLFRAME-PLAN.md` |
| Hidden Past | RealLifeLore-style map Shorts, 4 references | `research/reference-library/hidden-past/shorts/FORMULA.md` |

Long-form formulas: `research/reference-library/<channel>/long/FORMULA.md`.

## The pipeline

One production folder per video, `production/<ID>/`. One command per stage:

```
python pipeline/run.py status  <ID>
python pipeline/run.py check   <ID>     # script vs the channel formula, evidence coverage
python pipeline/run.py build   <ID>     # runs .github/workflows/produce.yml and downloads the result
python pipeline/run.py qc      <ID>     # technical gates + repo visual QC verdicts
python pipeline/run.py package <ID>     # audio review package for the human listener
python pipeline/run.py review  <ID> production/reviews/<ID>-rN/REVIEW.json
python pipeline/run.py upload  <ID>     # Private upload request (upload-private.yml)
```

| Stage | Who does it | Tool |
|---|---|---|
| 1 Reference analysis | repos | rea-video, PySceneDetect, faster-whisper / sherpa-onnx ASR, ffmpeg ebur128; `tools/blueprint/measure.py` |
| 2 Blueprints | Claude labels, tools measure | `schemas/blueprint/*.schema.json`, `tools/blueprint/validate.py` |
| 3 Script | Claude | `production/<ID>/script.json`, beat functions from the formula |
| 4 Evidence | Claude, primary sources | `production/<ID>/evidence.md`: every sentence maps to a cited fact |
| 5 Assets | repos, cleared sources only | `tools/assets/fetch.py` (provenance record per asset, class A or original only): Wikimedia Commons PD, US government works, arXiv CC BY, StatsBomb open data, Natural Earth, NASA GIBS |
| 6 Page | tools | `tools/film-builder/stills.html` (documents and photos), `tools/rl-fullframe/pitch.html` (StatsBomb boards), `tools/geo-page/geo.html` (maps) |
| 7 Voice, timing, stems | tools | `tools/hp-assemble/assemble.py` (edge-tts word timings, original SFX and music bed as separate stems) |
| 8 Render | OpenFilm | `npx openfilm@0.5.7 film render` |
| 9 Mix | ffmpeg | `tools/audio-mix/mix_stems.sh`: stems levelled separately (voice -18.5, music -40, SFX -30 LUFS), final -18 LUFS, TP <= -1.5 dBTP |
| 10 Visual QC | repos, not an eye | `tools/visual-qc/visual_clean.py` (OpenCV hard-edge/band rows, RapidOCR safe area and clipping, blackdetect), `pitch_fill.py`, `qc/technical_gates.py` (incl. freezedetect), PySceneDetect |
| 11 Audio review | a human | package in `production/<ID>/audio-review/`; audio stays **UNVERIFIED** until a person listens |
| 12 Independent review | a separate reviewer | `schemas/blueprint/comparison-review.schema.json`, `qc/comparison_review.py` |
| 13 Upload | repos | `.github/workflows/upload-private.yml`: privacy hard-coded **private**, channel title checked, privacy verified after upload |

## Rules that the tools enforce

- Shorts: 15-35 s, 1080x1920, -18 LUFS (pass -17 to -20), TP <= -1 dBTP, no black segment >= 0.5 s, no frozen segment >= 2.5 s.
- Visual: no persistent full-width hard edge (the HP-S1 caption-band line), no text within 54 px of the frame edge. Rival Lines boards need at least 70 % pitch fill.
- Acceptance needs all of the following, and the two-revision limit applies (then the video is parked):
  - a weighted review score of 85 or more;
  - hook, visual sequence and clip relevance each at 70 or more;
  - no critical failure;
  - independent visual approval;
  - **human audio approval**.
- Nothing is published publicly. Uploads are Private only.
- No media in Git: references, renders and assets live in build artifacts (1-day retention) or on the analysis machine.

## Status

See `research/STATUS-AUDIT-2026-12-17.md` for benchmark results, reviews and open owner decisions.
