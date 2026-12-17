# Status audit: rebuild/reference-first, 2026-12-17

This is a status report, not a completion claim. The Definition of Done is NOT met. The 5 Shorts and 5 long-form benchmark videos were not produced.

## Phase status

| Phase | Status | Evidence |
|---|---|---|
| 1 Repository audit | First pass done. Branch triage (408 branches), full dependency map and per-workflow history are not done. | `research/repository-audit/PHASE-1-AUDIT.md` |
| 2 Existing systems research | Done for rea-video, OpenFilm, OpenMontage, VideoHighlighter. | `research/tool-benchmarks/` |
| 3 Reverse-engineering benchmark | Partial. rea-video, PySceneDetect and ASR run on 13 real references. No ground truth, so cut accuracy is unmeasured. | `research/reference-library/` |
| 4 Reference reconstruction | Partial. 13 real references analysed (10 Shorts: 3 RL, 4 HP, 3 AT; 3 long-form, first 120 s each). Contact sheets checked on 3 Shorts, one per channel. | `research/reference-library/PROVISIONAL-PLAYBOOKS.md` |
| 5 Historical audit | Done. 10 batch videos with rejection reports. | `research/historical-audit/BATCH-2026-12-REJECTION-REPORTS.md` |
| 6 Infrastructure replacement | Replacement toolchain built and proven on a runner. Old system not yet removed because the renderer reads `config/clone-grammar.json`. | `tools/reference-analysis/`, `.github/workflows/reference-analysis.yml`, `RE-SYSTEM-RETIREMENT-PLAN.md`, `RUNNER-TEST.md` |
| 7 Editorial and sourcing | Sourcing tool ported and runs. Provenance schema written. Topic opportunity system NOT built. Commons search returned 0 for two test queries; the API reported "search too busy" on a direct check, so the tool's real hit rate is unmeasured. | `scripts/footage/`, `schemas/shot-provenance.schema.json` |
| 8 Production reconstruction | Candidate evaluation only. OpenFilm not tested on a runner. No new production route is built. | `research/tool-benchmarks/PRODUCTION-CANDIDATES.md` |
| 9 Independent QC | Built: technical gates (self-tested 4 of 4) and a creative scorer (7 tests pass). Not yet used on a real new video. | `qc/` |
| 10 Benchmark: 5 Shorts + 5 long-form | NOT DONE. No videos produced. | none |
| 11 Automation | Reference-analysis workflow runs green. No end-to-end production workflow. | run 50002027258 |
| 12 Final audit | This interim report. | this file |

## Findings that need the owner

1. Rights: the public repository tracks 160 video files (401.7 MB), including 98 clips ripped from club YouTube channels. See `research/repository-audit/RIGHTS-RISK-REGISTER.md`. Decide: make the repo private, and approve removal of the media on a branch.
2. Vision model: without a vision-language model key, rea-video cannot say how a video was made. Its pixel guess was wrong on a satellite-map animation. Say whether to approve a key.
3. Footage licensing: Rival Lines match footage is not available as cleared Class A for recent matches. Choose between licensed footage, tactic-board graphics with no match footage, or archive-era matches that are in the public domain or on Commons.
4. OpenMontage and VideoHighlighter are AGPL-3.0. Confirm whether AGPL code may be used. The current recommendation uses neither.
5. The brief says "eight videos" while the batch has ten. Confirm which set was meant.
6. AI Tested references are tech-humour Shorts (Fireship, 2022 to 2024). Give a better-matched channel if one exists.
7. Two test folders, `C:\om` and `C:\omv`, are left on the PC. A safety check blocked their deletion. Delete them yourself if you do not need them.

## Known weaknesses of this work

- Sample sizes are 1 to 4 per playbook cell. The playbooks are observations, not rules.
- The two shot detectors disagree on most clips. Neither is verified.
- ASR names and proper nouns are unreliable ("Cruyff" came out as another word). Word counts are approximate.
- Reference media is private and out of Git, so the contact-sheet evidence cannot be re-checked from the repository alone. The measured numbers and public source URLs are in the library JSON.
- I did not read analytics or any private channel data. No performance claims are made.

## Next steps, in order

1. Owner decisions above (1, 2, 3 unblock the most).
2. Build the topic opportunity system and pick the first 5 Shorts per channel, preferring routes that need no third-party footage (tactic board, map animation, tool screen captures).
3. Test OpenFilm on a runner. If it fails, keep Remotion.
4. Produce one Short per channel through the new route, run `qc/`, return rejections to the responsible stage, then scale to 5 and 5.
5. Break the `clone-grammar.json` coupling and delete the old system (staged plan in `RE-SYSTEM-RETIREMENT-PLAN.md`).
