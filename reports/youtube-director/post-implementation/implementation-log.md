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
