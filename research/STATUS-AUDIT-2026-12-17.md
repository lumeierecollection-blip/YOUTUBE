# Status audit: rebuild/reference-first, 2026-12-17 (updated end of day)

This is a status report, not a completion claim. The Definition of Done is NOT met. No benchmark video has been accepted.

## Phase status

| Phase | Status | Evidence |
|---|---|---|
| 1 Repository audit | First pass done. Branch triage (408 branches) and per-workflow history not done. | `research/repository-audit/PHASE-1-AUDIT.md` |
| 2 Existing systems research | Done for rea-video, OpenFilm, OpenMontage, VideoHighlighter. | `research/tool-benchmarks/` |
| 3 Reverse-engineering benchmark | Partial. No ground truth, so cut accuracy is unmeasured. Moon video MNL_0fC1uf1vYuA reviewed visually (provisional, 720 of 1108 s). Light pass on 15 long-form videos. | `research/reference-library/` |
| 4 Reference reconstruction | Partial. Playbooks rewritten with separate Shorts and long-form identities and recorded evidence gaps. 7 Moon and several AI Explained and bycloud videos still need contact-sheet review. | `research/reference-library/playbooks/` |
| 5 Historical audit | Done. | `research/historical-audit/` |
| 6 Infrastructure replacement | Replacement toolchain proven on a runner, including a windowed resumable job. Old system not removed (renderer reads `config/clone-grammar.json`). | `research/tool-benchmarks/RUNNER-TEST.md` |
| 7 Editorial and sourcing | Provenance schema and sourcing tool exist. Topic opportunity system is a first script, not proven. | `schemas/`, `tools/topic-opportunity/` |
| 8 Production reconstruction | One new route exists end to end: Rival Lines tactical Short (StatsBomb data -> board.py -> edge-tts -> OpenFilm -> loudnorm). Not yet accepted. No route yet for AI Tested, The Last Clause, Hidden Past. | `tools/rl-assemble/`, `.github/workflows/rl-tactical-short.yml` |
| 9 Independent QC | Used on a real video: RL-S1 revisions 0, 1, 2 reviewed and rejected (60, 69 with critical failure, 71). Parked after 2 revisions. | `production/reviews/RL-S1-r*` |
| 10 Benchmark: Shorts and long-form | NOT DONE. 0 accepted. | none |
| 11 Automation | Reference-analysis, windowed-analysis and RL Short workflows run green. | runs 50002027258, 50097659247, 50102767285 |
| 12 Final audit | This report. | this file |

## Findings that need the owner

1. Rights: the public repository tracks 160 video files, including 98 clips from club YouTube channels. Cleanup branch `cleanup/remove-unlicensed-media` is ready; main is untouched. Decide: merge it, restrict repo access, authorise a history rewrite.
2. StatsBomb open data terms (read 2026-12-17): 1.2.2 forbids commercial exploitation of analysis from the data, 1.4 requires the StatsBomb logo on published analysis. Private benchmarking is fine. Public or monetised Rival Lines boards need written consent from StatsBomb or another data source.
3. Real media on a runner: YouTube blocks every yt-dlp client on a runner and uploading ripped media to a public repo is not acceptable. Choose a private repo, a self-hosted runner, a direct `media_url`, or one-video-at-a-time PC runs.
4. Voice: edge-tts uses an unofficial Microsoft endpoint. It worked from a runner. Approve it or name a paid or local TTS. Also, someone must listen to the voice; the reviewer could not.
5. OpenMontage and VideoHighlighter are AGPL-3.0. Current plan uses neither.
6. Eight videos versus ten: audit all ten, recreate the eight. Confirm the inference.
7. Delete `C:\om` and `C:\omv` yourself if unneeded.
8. Whether any of the 98 clips has a licence.

## Known weaknesses

- Moon findings rest on 720 s of one video. Other channels' playbooks rest on 1 to 4 videos each.
- Shot detectors disagree and none is verified.
- RL-S1 shows the data-board idea works technically but is two stills per beat with a small pitch. It does not meet the 85 threshold.
- No analytics read. No performance claims.

## Next steps, in order

1. Owner decisions above (2 and 3 unblock the most).
2. RL board: new layout that uses the full portrait frame and an animated arrow along the logged pass, rendered as an OpenFilm page.
3. Build routes and produce one Short and one long-form each for AI Tested and The Last Clause; regenerate Hidden Past with an evidence list first.
4. Break the `clone-grammar.json` coupling, then retire the old RE system (`RE-SYSTEM-RETIREMENT-PLAN.md`).

## Update 2026-12-18: reference-faithful replication directive

- Repo verification: `research/tool-benchmarks/REPO-VERIFICATION-2026-12-17.md` (33 tools: 19 working-tested on synthetic fixtures only, 6 not installed, 3 not found, 5 rejected). No accuracy claim on real references.
- Blueprint schemas, `tools/blueprint/measure.py`, `validate.py`, `qc/comparison_review.py` exist. Blueprints and per-format `FORMULA.md` exist for Moon, Species, AI Explained, bycloud, Hidden Past and Rival Lines (Shorts and long, where media was analysed). Audio, music and SFX are unmeasured in all of them.
- Benchmark HP-S1 (Hidden Past Short): independent reviews r0 58.7, r1 76.6, r2 81.3 (needs 85). PARKED after 2 revisions. Floors pass, no critical failure. Weakest: audio 55 (never listened to; -14 LUFS gate vs references -17 to -20, an owner decision), motion 72. Evidence: `production/reviews/HP-S1-r*`.
- Accepted benchmark videos: still 0.
