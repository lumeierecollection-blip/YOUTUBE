# Reference reverse-engineering system (assembled from existing repos)

Everything here wires together existing open-source tools; the only code written is launchers, a scorer and two adapters-in-waiting. **Read "Status" first: this is not a validated system.**

## Status (2026-12-11) — honest
| Definition-of-done item | State |
|---|---|
| Existing channels/references inventoried | Done: `channels.catalogue.json` (52 configured, 39 not paused), `reference-videos.json` (44 IDs, each with its source doc) |
| Candidate repos inspected (source cloned at pinned SHAs) | 16 repos, see `CANDIDATES.md` |
| Shot detection tested on constructed ground truth | Done, reproduced in Actions run 48770718246 |
| Shot detection tested on a real clip | **Failed for whole-frame detection** on `data/reference/style.mp4` (see registry) |
| Reference videos downloaded in Actions | **Blocked**: YouTube bot check rejects yt-dlp from GitHub runners (run 48771192206). Needs the owner's decision (cookies secret, or run on own machine) |
| Transcripts / word timings, OCR, SFX/music tagging, diarisation | **Not run** (model hosts unreachable here; needs a real-reference Actions run) |
| Side-by-side viewer | `reverse-engineer-any-video view` produces a working HTML page (screenshot-checked locally); source video must sit beside the HTML (artifacts never contain third-party media) |
| 80/100 weighted benchmark | **Not computed.** Only shot/beat timing has measured numbers; no capability is "accepted" |
| Channel profiles, SEO/thumbnail, SFX library | Not built here |

## Layout
- `registry.json` — the central manifest (capability → selected repo, pin, licence, status, alternatives). Replace a tool by editing it.
- `CANDIDATES.md`, `BENCHMARK-RESULTS.md` — comparison and measured numbers.
- `benchmark/` — synthetic video/audio generators with constructed truth, `score_shots.py`.
- `scripts/run_tools.sh` — runs selected tools on one video; `scripts/build_catalogue.py` — regenerates catalogues.
- Workflows: `re-benchmark.yml` (no network needs; runs on pushes), `re-analyze.yml` (manual; downloads references; 1-day derived artifacts; no schedule on purpose).

## Operating
Benchmark: push or dispatch `RE benchmark`. Analyse: dispatch `RE analyze reference videos` with `channel_key` or `video_ids`, once downloads are unblocked. Locally: `pip install -r requirements.txt; scripts/run_tools.sh video.mp4 out/`.
Existing production pipeline and cron are untouched.
