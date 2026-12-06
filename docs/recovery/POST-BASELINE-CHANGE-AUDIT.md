# Post-baseline change audit

Written 2026-12-06. Scope: what changed in the render path after each recovered baseline commit. This is a first-pass audit from `git log` subjects and diff statistics. I did not read every diff, so the classification is by commit subject and path, and says "unverified" where I did not check behaviour. Nothing was deleted, reverted or merged. All original branches and commits remain.

## Size of the drift

| Baseline | Commits since | Files changed in `src/skills/remotion-render`, `platform/longform`, `longform-render.yml` |
|---|---|---|
| `edc568b4e` Hidden Past Kaliningrad | 890 | 383 files, +11,190 / -1,694 |
| `9eb557c5e` Rival Lines home advantage | 806 | 212 files, +7,656 / -776 |

59 first-parent commits touched the long-form render directories after `edc568b4e`, almost all on 2026-12-03 to 2026-12-05.

## Classification

**Preserve (does not alter the established look of a channel's uploaded videos):**
- Analytics and director reports: `reports/analytics/`, `reports/youtube-director/`, `docs/analytics/`.
- Opening gates and reference discipline (`gate-opening.mjs`, `gate-reference-discipline.mjs`, commit `06115fc24`) and the voice-stage fix `154578d55` for the lost opening words in `2fpY-wOByro`. These fix a confirmed defect and do not change visuals. They need a compatibility check against the baseline workflow before reuse.
- Hidden Past map label and country-outline fixes (`1a064648e`, `80b036ceb`, `424644e95`, `39d1fbd22`): bug fixes inside the geographic map renderer. Reuse is plausible but unverified against the Kaliningrad look, because that video used flat Natural Earth maps (`edc568b4e`).

**Ignore for production purposes (new visual systems or experiments):**
- The Last Clause motion proof and motion reference test: `5223304b0`, `7b625f8a0`, `25a03d006`, `7f8c4070e`, plus Gate A to D documents (`78f3f2385`). These build a new landscape composition, "lf2 camera-world", chapter and footage-reel scenes and a 30 fps option. The earlier recovery note already judged the output below the bar and unrelated to the posted look. This is the "new production phase" the owner rejected.
- The Last Clause Shorts and the five new long episodes typeset on the lf2 renderer (`ee9a11df8`, `b1cbcf695`, `9066a2095`, `bf9adeb63`). Not the posted style.
- Hidden Past and AI Tested Shorts formats of 2026-12-04 (satellite-map Shorts, weekday Short, vox-style layers). Different formats from the long-forms that were uploaded.
- Rival Lines rebuild of 2026-12-04 (`084756584`, `43f46d85a`, `0b077769b`: footage-first topics, `RivalSplit` composition, clip compositor, previews). It changes the Rival Lines composition after the uploaded baseline. Decide deliberately whether this is wanted; it is not the uploaded look.

**Potentially reuse after a frame check:**
- Audio loudness handling (-14 LUFS), which the director report says is already in current renderers.
- `channel-preview.yml` half-resolution timing renders (`523e438b3`): tooling only, but it changes workflow files, so apply only if needed.

## Rule for the recovery branches

Work on the recovered baselines starts from the pointer branches `recovery/lkg-hidden-past-kaliningrad`, `recovery/lkg-hidden-past-msh` and `recovery/lkg-rival-lines-home-advantage`. A fix from the "preserve" list is cherry-picked only after a render at the baseline commit and a render with the fix show identical visuals on a set of extracted frames. The working branch `pilot/court-and-spotlight-motion-ref` stays as it is. It carries uncommitted changes (one modified file and several untracked folders) that this audit did not touch.
