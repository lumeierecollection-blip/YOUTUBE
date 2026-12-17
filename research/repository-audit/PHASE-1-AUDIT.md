# Phase 1 repository audit (first pass)

Audited 2026-12-17 against `main` at `47f08826`. Evidence: GitHub tree API (7,604 files), `gh run list` (last 200 runs, 2026-12-15 to 2026-12-16 only), raw reads of `CLAUDE.md`, `README.md`, `reverse-engineering/*`, `config/*`, `docs/batch-2026-12/*`. No file was deleted or changed on `main`.

Scope limits: this pass did not read every file. The full file-level dependency map, the 408-branch triage and the per-workflow success history beyond 200 runs are NOT done and are listed under "Open".

## 1. Scale

| Item | Count / size |
|---|---|
| Commits on main | 4,832 |
| Remote branches | 408 |
| Tracked files / size | 7,604 / ~1.0 GB (repo on GitHub reports 4.6 GB incl. history) |
| Workflows | 62 active + 2 in `workflows-deprecated/` |
| Channels in `config/channels.json` | 52 entries (ids 5, 6, 8, 10 appear twice) |
| Largest dirs | `data/` 308 MB, `src/` 213 MB, `channels/` 167 MB, `research/` 136 MB, `qa/` 51 MB, `vendor/` 48 MB |

`CLAUDE.md` still says "17 YouTube channels". It is stale.

## 2. Channel reality (configured vs credentialed vs published)

| Status | Channels | Evidence |
|---|---|---|
| Configured | 52 entries | `config/channels.json` |
| Upload credentials valid | slots 1 Hidden Past, 2 AI Tested, 48 Chileleko; slot 4 Rival Lines validated 2026-12-03 | `config/channel-registry.json`, `docs/batch-2026-12/OUR_CHANNELS_DIAGNOSIS.md` |
| Published videos | Hidden Past (9 public), AI Tested (17 public). Rival Lines: none public | same diagnosis doc, data to 2026-11-29 |
| Reference-only | The Last Clause (not a `channels.json` entry), Moon study | `docs/channel-studies/`, `docs/the-last-clause/`, `docs/moon-study/` |
| Awaiting credentials | ch-3, ch-4(*), ch-7, ch-44 (invalid_grant), ch-9, ch-26 (invalid_client), ch-5/6/8/10/49 (none) | registry description, dated 2026-10-19 (may be stale) |

(*) ch-4 later validated; the registry text is older than the diagnosis.

Automation still runs: main receives `topic:` / `script:` commits for ch-3, 7, 9, 11, 17, 21, 48 every few hours (latest 2026-12-16). A rebuild branch must not touch `automation/state` and must rebase before merge.

## 3. What the numbers say about the old system

Last 200 workflow runs (2026-12-15 to 12-16):

| Workflow | Result |
|---|---|
| Preview extract | 26/26 failed |
| tests | 36 failed, 25 passed, 10 cancelled |
| Daily Pipeline Optimized v2 | 4/4 failed |
| Channel Production ch-3 | 3/3 failed |
| Channel Production ch-4 (Rival Lines) | 2 failed, 1 cancelled |
| Autopilot | 3/3 failed (watchdog 4/4 ok) |
| Upload Approved Video | 3/3 failed |
| Channel Preview | 14 ok, 8 failed, 4 cancelled |
| RE benchmark (synthetic) | 14/14 ok (it only scores synthetic clips) |

Published performance (cached analytics 2026-11-10 to 11-29): AI Tested median 222 views, Hidden Past median 23, 5 comments and 16 subscribers across 26 videos. Impressions, CTR and swipe data do not exist, so distribution vs creative cannot yet be separated.

## 4. The previous batch (`batch/ten-videos-2026-12`)

Ten videos, not eight: AT-S1, HP-S1, HP-S2, RL-S1, RL-S2 (Shorts) and AT-L1, HP-L1, HP-L2, RL-L1, RL-L2 (long-form). The branch's own `CORRECTION-REPORT.md` says "no video reaches 85", scores were the author's own estimates, nothing was listened to, and Rival Lines had no cleared footage for three of four matches (only "Class B, internal reference only" FIFA+ clips for the Shorts).

ASSUMPTION to confirm: the "four Shorts and four long-form" in the brief refers to this batch minus the two Rival Lines items, or to a later set. The 14 entries in `config/upload-approval.json` are 13 Shorts and 1 long-form (Mount St. Helens) and are a different set. Until confirmed, Phase 5 failure reports cover all ten.

## 5. Existing reverse-engineering system (to retire)

`reverse-engineering/` (38 files) + `re-pipeline.yml`, `re-benchmark.yml`, `clone-research.yml`, `channel-studies-check.yml`.

It is already an assembly of open-source tools (PySceneDetect, video-teardown, reverse-engineer-any-video, faster-whisper, librosa, AST), not a custom engine. Its own `LIMITATIONS.md` records the real failure:

1. No YouTube video or audio was ever acquired. `yt-dlp` on GitHub-hosted runners is refused (8/8, "confirm you're not a bot"). The 44 references (`reverse-engineering/reference-videos.json`) carry metadata and thumbnails only.
2. Accuracy was measured only for shot detection, on synthetic clips and one clip eye-annotated by an AI (not human verified).
3. `rea-video` was listed as "not run".

So the old system never analysed a winning video. The detectors are not the main fault; acquisition is.

Coupling to check before deletion: `config/clone-grammar.json`, `src/skills/remotion-render/clone/`, `scripts/gate-clone-cadence.mjs`, `scripts/derive-clone-grammar.mjs` consume reference measurements.

## 6. Classification (initial)

| Component | Class | Reason |
|---|---|---|
| `reverse-engineering/` glue scripts (acquire, aggregate, report, qa, build_manifest, review_*) | REPLACE | rea-video + a thin runner takes over |
| `reverse-engineering/scripts/auto_roi.py` + PySceneDetect ROI pass | INTEGRATE | only measured good detector for picture-in-picture layouts (0.84 recall / 0.94 precision on one clip) |
| `reverse-engineering/scripts/transcribe.py` (faster-whisper) | KEEP | MIT, already in use |
| `reverse-engineering/benchmark/` + `style-cuts.truth.json` | KEEP | reused as the shared benchmark in `research/tool-benchmarks/` |
| `re-pipeline.yml`, `clone-research.yml`, `re-benchmark.yml` | REPLACE | after new runner executes successfully |
| `config/clone-grammar.json` + clone render family | INTEGRATE | feed from new VIDEO.md-derived metrics once they exist |
| `src/skills/remotion-render/` (791 files) | KEEP (for now) | the only renderer proven to produce MP4s here; replace only after OpenMontage/OpenFilm render a passing video. Remotion licence terms for commercial use: UNVERIFIED |
| `vendor/video-shotcraft/` (860 files, 48 MB) | UNKNOWN | not inspected |
| `daily-pipeline-v2.yml`, `autopilot.yml`, `upload-approved.yml`, `channel-production-*.yml` | KEEP, then re-point | currently failing; they are the only publish path |
| `preview-extract.yml` | DELETE candidate | 26/26 failing; verify no dependants |
| `workflows-deprecated/`, `tmp-pipeline-v*.txt`, `scratch-*`, `PRODUCTION-COMPLETION-REPORT*.txt`, `prep-*.zip`, `qa-queues-*.zip`, `ci-artifacts-*` | ARCHIVE | historical evidence, not active |
| `docs/V2-*.md`, root status docs (`PHASE7_FINAL_REPORT.md`, `FIXES.md`, `HANDOFF.md`, ...) | ARCHIVE | conflicting authority; `OPENCODE-BRIEF.md` and `CLAUDE.md` both claim to be current |
| Skills in `.claude/skills`, `.agents/skills`, `.opencode/skills` | INTEGRATE | `remotion-*` and `design-anti-slop` exist in two or three copies; keep one authoritative copy |
| 408 branches | ARCHIVE/DELETE after triage | not triaged |

## 7. Competing production routes found

At least four overlapping routes exist: `daily-pipeline-v2` (+ deprecated v1), `autopilot` (Hidden Past, AI Tested), `channel-production-1/3/4`, and the batch/preview workflows (`longform-*`, `shorts-sx`, `if-short`, `rival-lines-episode`, `pilot-render`). Phase 6 must reduce this to one route per channel and format. Not done.

## 8. Open

- File-level dependency map.
- Branch triage (408).
- Per-video failure reports (Phase 5).
- Success history of each workflow beyond the last 200 runs.
- `vendor/video-shotcraft` provenance and licence.
- Which eight videos the brief means (see section 4).

## Addendum 2026-12-17: rights risk

Third-party media is tracked in the public repository: 160 video files, 401.7 MB, including 98 ripped club-highlight clips under `channels/rival-lines/episodes/realm-*/footage/`. Full register and recommended handling: `RIGHTS-RISK-REGISTER.md`. No change has been made on `main`.
