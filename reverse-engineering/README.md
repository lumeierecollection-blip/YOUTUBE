# Reference reverse-engineering system (assembled from existing open-source repos)

Cloud-only: everything runs on **GitHub-hosted runners**. No self-hosted runner, no user-operated machine, no cookies, no accounts, no proxies, no paid service. The user is never asked to install, download or register anything.

## Architecture (one workflow: `.github/workflows/re-pipeline.yml`)
```
select ─┬─> item[ one job per manifest item, max-parallel 8, fail-fast OFF ]
        │      acquire (authorised source) -> validate (ffprobe + full decode + sha256)
        │      -> stages, each independent with its own status:
        │         inspect · roi_detect · shots (whole frame) · shots (ROI) · frames/contact sheets/colour (video-teardown)
        │         · motion evidence + OCR (reverse-engineer-any-video) · transcribe (faster-whisper) · audio (librosa + AST)
        │         · thumbnail/SEO (YouTube metadata only) · narration-to-visual alignment
        │      -> report -> reviewer (REAV `view`, opened in Chrome and smoke-tested) -> QA + verdict
        ├─> youtube-metadata   oEmbed + public thumbnail CDN (+ Data API only if a YOUTUBE_API_KEY secret exists) for the 44 YouTube references
        └─> aggregate          acquisition matrix, channel profiles, reference-vs-own comparison, final report
```
A blocked or failed item never cancels another item or channel. The workflow is red **only** for `FAIL` (an implementation/processing error).

### Statuses (never promoted)
`PASS` completed and evidence validated · `PARTIAL` some evidence, limitation recorded · `BLOCKED` external restriction · `FAIL` our implementation/processing error · `NOT_APPLICABLE`. `BLOCKED`, `PARTIAL` and `NOT_APPLICABLE` are never reported as `PASS`.

### Where media comes from (`media-manifest.json`, built by `scripts/build_manifest.py`)
Priority: (1) direct URL from the rights holder, (2) official creator download, (3) public-domain/openly-licensed archive item whose own metadata carries a licence URL, (4) reference assets already in this repo, (5) official YouTube Data API / oEmbed for **metadata only**. YouTube audio/video is **never downloaded**; those rows are `BLOCKED` for audiovisual stages. Metadata, thumbnails and transcripts are never treated as equivalent to watching the video. Rights-unclear footage (Rival Lines match footage, bundled skill clips, sourced stock clips) is excluded and listed with the reason.

## Running it
Push a change to `reverse-engineering/run-request.json` on a `claude/**` or `reverse/**` branch (fields: `channel_key`, `roles`, `ids`, `max_items`, `force_analyze`, `whisper_model`, `retention_days`, `youtube_metadata`; bump `_run` to re-trigger), or use *Run workflow* on the default branch. Weekly schedule is main-only. `re-benchmark.yml` runs the benchmarks + regression guard on every push touching this folder.

## Cloud hygiene
pip cache; HF model cache (not in Git); per-item resume cache keyed by video sha256 + script/requirements/registry hash + whisper model (a FAIL is never cached); no media or models in Git; artifacts: `item-<id>` 7 d, `review-<id>` `retention_days` (default 3), `youtube-metadata` 14 d, `final-report` 30 d. Key evidence is also printed into job logs (`digest.py`) and the run summary.

## Layout
- `registry.json` central manifest (capability → selected repo, pin, licence, status, alternatives, measured results) · `CANDIDATES.md` · `BENCHMARK-RESULTS.md` · `LIMITATIONS.md`
- `media-manifest.json`, `channels.catalogue.json`, `reference-videos.json`
- `benchmark/` synthetic generators + `style-cuts.truth.json` (eye-annotated) + scorers + `regression.py`
- `scripts/` adapters only: `acquire.py`, `analyze_item.py`, `stage.py`, `auto_roi.py`, `transcribe.py`, `audio.py`, `align.py`, `report.py`, `qa.py`, `aggregate.py`, `youtube_meta.py`, `thumbnail_seo.py`, `build_review.sh`, `review_smoke.py`, `digest.py`

The existing production pipelines and cron are untouched.
