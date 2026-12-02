# Implementation log - three-channel director follow-up

Branch `impl/three-channel-director` (from `investigation/three-channel-director`, `0a4275f9`). Nothing is committed, pushed, merged, published or rendered at the time of writing. Owner decisions of 2026-12-02 are applied as written.

## Corrections to the investigation

1. **Reach is unresolved, not a confirmed primary problem** (decision 6). `executive-summary.md` item 1, `analytics-report.md` finding 1, `root-cause-priorities.md` P6 and `channel-reports/hidden-past.md` now say so. Reach is low in views; why is unknown until a run returns impressions, CTR and traffic sources.
2. **The designated Rival Lines family is not "FMS, Realm and Paper Pitch".** `docs/longform/REFERENCES.md`, the owner's record, lists Football Made Simple for Rival Lines; Realm and Paper Pitch are not in it. Statements in `CLAUDE_IMPLEMENTATION_PROMPT.md` (line 74), `reference-comparison-report.md` (R9), `root-cause-priorities.md` (Rival Lines bullet) and `visual-audio-audit.md` (line 63) that name all three are the investigation's reading, not the repo's record. The gate uses REFERENCES.md only. If Realm and Paper Pitch are designated, the owner should add them to that file; `scripts/gate-reference-discipline.mjs` will then follow.
3. **Words-per-minute bounds** come from `config/longform-formats.json` (Hidden Past 135-175), not the 150-180 in the brief. Not implemented yet (Batch 3).

## Batch status

| Batch | Item | State | Evidence |
|---|---|---|---|
| Analytics | Read-only reach extension | Done, unit-tested, **not run against the live API** | `scripts/analytics/reach.mjs`, `scripts/__tests__/analytics-reach.test.js`, `docs/analytics/READ-ONLY-METRICS.md`. Requests only read endpoints; impressions/CTR, traffic sources, subscribers lost. Anything the API refuses is recorded under `unavailable` with its message. |
| Analytics | Studio viewed-vs-swiped-away record | Done | `docs/analytics/STUDIO-SWIPE-AWAY.md`, `scripts/analytics/studio-swipe-away.mjs` (validator), `data/analytics/studio-swipe-away.json` (empty). Manual entry about 48 h after publication; the API is never used to infer it. |
| Identity | Hidden Past conflict reconciled | Done in config text, **visual effect unverified** | One identical `identity` block in `channels.json`, `channel-registry.json`, `longform-formats.json`, `longform-v2.json`. Black/sepia reworded as palette only. `bg_mode: black` is unchanged on purpose: whether it still fits the designated reference needs a preview. |
| References | Rival Lines / Hidden Past reference discipline | Done | `scripts/gate-reference-discipline.mjs` (DIR-01..03), `config/reference-exceptions.json`. Six existing uses of non-designated references are recorded as **not owner-approved** and reported on every run; none was removed or approved. |
| 1 Opening | D1/D2/D3 opening integrity | Gate done and wired; **root cause of D1 not diagnosed** | `scripts/gate-opening.mjs` (DIR-04, DIR-05), `scripts/asr_opening.py`, new `Opening gate` step in `.github/workflows/longform-render.yml`. Against the published `2fpY-wOByro` audio DIR-04 fails (missing "45.6 percent"). `rival-lines-home-advantage` and `hidden-past-kaliningrad` fail DIR-05 today. |
| 2 Visual | First-change measure, stills at 0/2/5/8/15 s | Not started | Needs a GitHub Actions run. |
| 3 Audio | wpm check, model-name lexicon | Not started | |
| 4 Identity | AI Tested template lock, Rival Lines on designated reference | Not started | No new treatments will be added. |

## What was not changed

No scripts, openings, voices or visuals of any episode were edited. No workflow other than `longform-render.yml` was touched, and there only one step and two artifact paths were added. `server.js`, `rix.json`, `signal_aggregator/lib/**`, `Oauth.txt.txt` and PR #15 were not touched or read.

## Behaviour change to know about

The new step makes the long-form render job go red for `rival-lines-home-advantage` and `hidden-past-kaliningrad` until their first sentences are rewritten. Artifacts still upload (`if: always()`). Rewriting them is a script decision and has not been made.

## Acceptance

Local unit tests: `analytics-reach` (8), `reference-discipline` (6), `opening-gate` (5). Full suite result is recorded below once it finishes. The criteria that need rendered output (first visible change, stills, contact sheets, spoken audio) can only be checked after a GitHub Actions run, which needs the branch pushed. That push is awaiting the owner's approval.

## Full local suite (2 Dec 2026)

`node --test scripts/__tests__/*.test.js`: 1376 tests, 1360 pass, 8 fail, 8 skipped. The 19 new tests pass. The 8 failures are in code this change did not touch, and none names a new file:

- `model-availability`: `gemini-4-hydrogen` at `.github/workflows/new-model-test.yml:19` is not in `config/model-registry.json`.
- `queue-guard`: `scripts/youtube-upload-public-oneoff.cjs` (commit 67496416) sets a video public outside `run.js`.
- `recovery-smoke` (3) and `token-budget` (2): workflow-trigger and permission assertions on those workflows.
- `script-editing-rules-enforcement`: the prompt does not contain "Close on the loop or the act"; `prompts/` has no diff on this branch.

They are recorded, not fixed: fixing them is outside the four batches, and the `queue-guard` one concerns a publishing safeguard the owner should look at.

## Stage 2 (3 Dec 2026): D1 fix, stills runner, counted-figure gate

- **D1 fixed** in `src/utils/tts_gemini.py`. Root cause (GitHub run 46961949393): the recogniser wrote the spoken opening figure as digits ("45 .6 %"), the aligner could not match them to the script's "Forty-five point six percent", the first matched word was "That" at 2.34 s, and `lead_cut` removed the first 2.09 s, which was the figure. Fix: number-aware alignment (`number_words`, `spoken_parts`, `_merge_numbers`, `align_words`) plus a lead guard (`lead_is_script`) that refuses to cut when the words before the first match are script words rather than foreign speech. `lead_cut` itself is unchanged and still removes a genuine lead-in (the ch-26 case, 20 s of delivery note). Tests: `scripts/__tests__/tts-opening-figure.test.js` (9) and `tts-lead-guard.test.js`. The raw and final audio proof (3 takes, the real CLI, loudnorm) is `scripts/diag_opening_trace.py` on GitHub; its result is in the final report.
- **Stills runner**: `run.mjs` now passes the episode slug (it passed an object, hence `[object Object].mjs`). `longform-stills.yml` fetches the owner-chosen `mc-*.mp4` clips at run time from commit 9eb557c5 (`platform/longform/stills/footage-source.json`, `fetch-episode-footage.mjs`); nothing is committed. `longform-render.yml` is untouched by this part. Tests: `scripts/__tests__/stills-runner.test.js` (7).
- **45.2% versus 45.6%**: the data was right (45.6, from `data/longform/rival/pl-home-advantage.json`, 12,704 matches). The card is a count-up and the approval still was taken at frame 45, which showed 45.2-45.3%. The old count also stopped at 0.999 of the value. `stat-count.mjs` now holds the count-up maths shared by the renderer (`ix.jsx`) and the stills spec; the count lands exactly on the value, at frame 55 (1.83 s) for 45.6%. The default still for an `ixstat` beat is now 20 frames after it settles, and the stills run adds a `stat-timeline` group (frames 0, 15, 30, 45, settle-1, settle, 90, 150). The card settles about 0.1 s after the narrator starts saying "percent" (about 1.74 s in the baseline). That is a display lag, not a wrong number. A faster ramp is possible but changes the look, so it is left to the owner.
- **New check DIR-06** (`scripts/gate-stat-consistency.mjs`, 7 tests): the figure each `ixstat` card settles on must be a number the beat's narration says. Wired into `longform-render.yml` (after the Opening gate) and `longform-stills.yml` (before the render when a named episode is rendered). Limits are in CHECK-REGISTER.md section 3.22.
- **DIR-05**: not touched. The proposal for both scripts is in `dir05-opening-proposal.md`, awaiting owner approval.
- **Full local suite**: `node --test scripts/__tests__/*.test.js`: 1399 tests, 1383 pass, 8 fail, 8 skipped. The 8 failures are the same ones recorded in Stage 1 above (model-registry `gemini-4-hydrogen`, `queue-guard`, `recovery-smoke` x3, `token-budget` x2, `script-editing-rules-enforcement` prompt), none in a file this stage touched. The 23 new tests pass; 1376 + 23 = 1399.
