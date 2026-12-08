# Last known good production

Written 2026-12-06. Every claim below was checked against GitHub Actions run metadata, run logs, Git objects or public YouTube data on that date. "Match confidence" says how strong the link between a render and an upload is. No match was invented.

## Method and its limit

The uploaded files are YouTube re-encodes, so a hash match against a render is impossible. Matching therefore uses: the video ID in an upload log or upload record, the title and chapter list in the upload metadata, the duration the render logged against the duration YouTube reports, and the timeline (the render must exist before the upload and be the last one with that duration). That is strong circumstantial evidence, not proof. Frame or audio comparison against the artifacts was not done in this pass; the artifacts are unexpired and can be downloaded for it.

## Verified mappings

| Channel | Video | YouTube ID | Render run (workflow) | Branch | Commit | Upload evidence | Render duration vs public | Match confidence |
|---|---|---|---|---|---|---|---|---|
| Hidden Past | How Russia Ended Up Owning a Piece of Germany | `5Lq95IVXXnQ` | 43788599152 (`longform-render.yml`, 2026-11-16 01:50Z) | `lfr/hidden-past-kaliningrad-v4` | `edc568b4e210edef0f1366a287674eefb75e7235` | Upload record `data/uploads/longform-16nov/hidden-past-kaliningrad-v4.json`, commit `046d2826c`, plan file names run 43788599152, uploaded private 2026-11-16 11:34Z | 588.8 s vs 588 s (API 589 s) | High. Run named in the plan file, upload metadata lists 12 chapters identical to the render's "12 chapters", artifact unexpired (332 MB). |
| Hidden Past | Why Mount St. Helens Exploded Sideways | `P_CYP9kbEBY` | 43590469321 (`longform-render.yml`, 2026-11-14 11:32Z) | `lfr/hidden-past-msh` | `9e076c8651bde970b86b60d31bedffa472c1c1d4` | Upload run 43597511681 (`upload-approved.yml`, branch `upload/hidden-past-msh-1`, commit `e77bb58d3`); log prints the video ID and "Privacy: private (hardcoded)"; the commit message names run 43590469321 and 256.4 s | 256.4 s vs 256 s | High. The commit message names the render run. Artifact unexpired (97 MB). |
| Rival Lines | Why Do Home Teams Win So Much? | `2fpY-wOByro` | 44597063629 (`longform-render.yml`, 2026-11-19 19:19Z) | `lfr/rival-lines-home-advantage` | `9eb557c5e8eb2237a346a9f381d920cef6d89039` (message: "render-only: real match clips for this render (branch deleted after; never merged)") | YouTube timestamp 2026-11-19 22:58Z. No GitHub Actions run exists near that time, so the upload was made outside Actions. No upload record in Git contains the ID. | 457.2 s vs 457 s. Earlier renders of this episode (runs 44415706648, 44424977573, 44436788742) are 445.7 s and are excluded. | Medium-high. Duration and timeline fit one run only. The upload step is undocumented, so a different render with the same duration cannot be fully excluded. Artifact unexpired (129 MB). |
| The Last Clause | four videos, see the Last Clause recovery document | `En_5tKCiH2I`, `rmC40tDvRCw`, `6neqnw7rPjI`, `d1Mob4gi-eg` | none | none | upload commit `6d877ba8b` only | Upload run 46245433833 (`upload-last-clause.yml`, branch `clause-drop`) | n/a | The upload is proven. The producing renderer is not in Git, Actions or any branch. See `docs/the-last-clause/recovery/LAST-KNOWN-GOOD-PRODUCTION.md`. I re-confirmed from the run log that the MP4s were fetched with `gh release download last-clause-drop` and not rendered in the run. |

AI Tested has no public long-form. Its private long-form `JYST2WRvpmw` maps to render run 43797638433 (commit `fa9c560e1f88e4d6c90acf80585c0a75124e3940`, branch `lfr/ai-tested-four-ais`) and upload commit `194c32171`. It is recorded for completeness, not as an approved baseline.

## Where the recovered baselines live in Git

All three commits exist locally. Only `9e076c865` is an ancestor of `origin/main`; `edc568b4e` and `9eb557c5e` are not on `main` (the second is a render-only branch that was never merged). Pointer branches that make them easy to check out without touching any existing branch:

- `recovery/lkg-hidden-past-kaliningrad` at `edc568b4e`
- `recovery/lkg-hidden-past-msh` at `9e076c865`
- `recovery/lkg-rival-lines-home-advantage` at `9eb557c5e`

These are local only. They have not been pushed. No existing branch was moved.

## What the two "real" baselines contain

Hidden Past and Rival Lines both render through `platform/longform/` with the Remotion compositions in `src/skills/remotion-render/` and the `longform-render.yml` workflow. At the pointer commits the workflow, the composition source, the episode spec and the audio steps are exactly what ran. The drift since then is large: 890 commits since `edc568b4e` and 806 since `9eb557c5e`, with 383 and 212 files changed in the render directories. Restoring means running the workflow at the pointer commit, not merging it forward.

## The Last Clause: not recoverable from Git

This is the blocker for the stated goal. The directive asks for the exact renderer of the four posted videos. It does not exist in this repository, in any of its 348 remote branches, in any tag, or in any GitHub Actions run. The prior investigation (`docs/the-last-clause/recovery/LAST-KNOWN-GOOD-PRODUCTION.md`, written earlier today) found the same, and I verified its key claim independently. The most likely home of the renderer is a Claude session on the owner's account that is not this one. The session list shows several cloud and Remote Control sessions with related names (for example "Phase 4 long-form production recovery", "YouTube production reset", "Faceless YouTube production reset"). I did not message any of them, because a message would start work in that session and I cannot read replies. The owner can open those sessions and look for a Remotion project or a `last-clause` folder, or for the original four MP4s.

Until that exists, any Last Clause render would be a rebuild from frames, which the directive forbids presenting as a restore.

## Evidence limits

- Frame or audio fingerprint comparison between run artifacts and the public videos has not been done.
- The Rival Lines upload step is undocumented.
- YouTube Studio visibility changes (private to public) have no record in the repository for any of the long-forms.
