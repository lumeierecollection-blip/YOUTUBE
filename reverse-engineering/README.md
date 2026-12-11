# Reference reverse-engineering system (assembled from existing repos)

Everything here wires together existing open-source tools; the only code written is launchers, a scorer and two adapters-in-waiting. **Read "Status" first: this is not a validated system.**

## Status (2026-12-11) — honest
**Operating model.** Select a channel or video (dispatch form, or push `run-request.json`), then `re-pipeline.yml` runs: select -> acquire (reusable `re-acquire.yml`, verified, stored as artifact) -> parallel stage jobs (visual, ocr, transcribe, audio, packaging) -> align -> report -> review (Chrome-checked reviewer) -> QA. Stage jobs refuse to run without a verified acquisition and show red "NOT RUN" instead of green.

**YouTube acquisition runs only on a dedicated self-hosted Windows runner** (labels `self-hosted, windows, x64, video-acquisition`), because YouTube's bot check refuses GitHub-hosted runners (plain yt-dlp, 8/8 documented IDs, class `bot_check`). The runner does acquisition + ffprobe/full-decode validation + sha256 only, uploads the verified file as an artifact, deletes local media, and everything else runs on hosted runners. No cookies, tokens or credentials; no bypass. One-time setup: `SETUP-ACQUISITION-RUNNER.md`. If the runner is offline, `acquisition-watchdog` reports it, cancels the run, nothing is analysed or substituted; start the runner and re-run.
**Status: runner prepared but not yet registered, so real YouTube acquisition has NOT been demonstrated.** `url` and `repo-file` sources still work on hosted runners.

| Evidence | Result |
|---|---|
| Real-reference YouTube acquisition | FAILED, recorded exactly (run 48775325241): bot_check at metadata; downstream NOT RUN; QA failed 3 checks |
| Full pipeline on `data/reference/style.mp4` (repo-supplied, **not** YouTube) | run 48783228824: 11/11 jobs green; QA 14 passed, 1 warning (PySceneDetect 1 shot vs teardown 10) |
| Acquisition verify + artifact + checksum re-verified downstream | yes (sha256 3f88ea99..., ffprobe + full decode) |
| Cache reuse of a verified video | observed in run 48781607658 (cached file restored and re-verified) |
| Reviewer | Chrome opened it: video ready, 0 console errors |
| Resource use (4-core hosted runner) | transcribe 13 s / 1.0 GB; audio (AST) 71 s / 1.2 GB; teardown 8.5 s / 0.3 GB; total wall ~8 min |
| Accuracy vs verified annotations | **not computed**; only the synthetic shot/beat benchmark has measured numbers |
| SFX detection | plumbing ran, found 0 candidates; unverified by listening |
| Thumbnail/SEO | runs only for YouTube sources; unavailable for the repo-file demo |
| Diarisation, music identification, channel profiles | not done |

## Artifacts and limits
`acq-<id>` (record, thumbnail, info) and `video-<id>` (verified file, uncompressed) and `review-<id>` (HTML, browser-playable copy, sheets) keep for `retention_days` (default 3, public repo: third-party media, keep short). Stage artifacts 7 days. Caches hold the verified video (reuse key = video id, re-verified by sha256) and per-stage results keyed by video checksum + registry/script hash (resume: a failed stage is not cached, so rerun redoes only it). GitHub cache cap 10 GB per repo; artifact size is bounded by the 2 GB download cap in `acquire.py`. This session cannot download artifacts (storage host blocked); the QA job prints an evidence digest into its log.

## Layout
- `registry.json` — the central manifest (capability → selected repo, pin, licence, status, alternatives). Replace a tool by editing it.
- `CANDIDATES.md`, `BENCHMARK-RESULTS.md` — comparison and measured numbers.
- `benchmark/` — synthetic video/audio generators with constructed truth, `score_shots.py`.
- `scripts/run_tools.sh` — runs selected tools on one video; `scripts/build_catalogue.py` — regenerates catalogues.
- Workflows: `re-benchmark.yml` (no network needs; runs on pushes), `re-analyze.yml` (manual; downloads references; 1-day derived artifacts; no schedule on purpose).

## Operating
Benchmark: push or dispatch `RE benchmark`. Analyse: dispatch `RE analyze reference videos` with `channel_key` or `video_ids`, once downloads are unblocked. Locally: `pip install -r requirements.txt; scripts/run_tools.sh video.mp4 out/`.
Existing production pipeline and cron are untouched.
