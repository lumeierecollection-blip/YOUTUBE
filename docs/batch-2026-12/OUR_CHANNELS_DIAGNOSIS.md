# Our channels: diagnosis for batch 2026-12

Source: cached `retention-report` artifacts, summarised in `reports/analytics/overview.md` (generated 2026-12-02, data 2026-11-10 to 2026-11-29). No live API call was made. No impressions, CTR, traffic-source or swipe-away data exists, so none is quoted. Replay anomalies (average viewed above 100%) are excluded from benchmarks.

## Measured

| Channel | Public videos | Median views | Peak | Median avg viewed (curve videos) | Weakest segment | Subs gained |
|---|---|---|---|---|---|---|
| AI Tested | 17 | 222 | 1,612 (`AvWOfh9KGq8`, 39 s, 86.1% viewed) | 84.0% | bridge in 9 of 12 curves, median loss about 42 pp, steepest at 4-8 s | 9 |
| Hidden Past | 9 | 23 | 265 (`4iTz2yv1H48`, 57 s, 58.8% viewed) | 84.5% (4 curves) | bridge in 2 of 4, loss 52-56 pp | 7 |
| Rival Lines | none public | no data | no data | no data | no data | no data |

Rival Lines: the 2026-11-12 `invalid_grant` is gone. The 2026-12-03 eligibility run validated slot 04 against channel `UC7uEcy1so9PR5VfgV8VNgEQ`. No video-level analytics have been pulled since, so nothing about Rival Lines performance is claimed.

## What the data supports (CONFIRMED)

1. AI Tested losses sit in the setup narration between the hook and the payoff (3-11 s). The three best videos (`AvWOfh9KGq8`, `Vjs9ypYOLAs`, `5isUhjwsAUU`) all lead with a model failing a concrete test, not a news item.
2. AI Tested's own-test Shorts (wrong-pushback, made-up products, dead links, data leak) lead the list at 524-1,612 views, 175-403 views/day. The four news-style Shorts from 2026-11-26 to 11-28 got 191, 41, 37 and 237 views in 1-2 days, 18-237 views/day. They are younger, so this is a lean, not a proven gap.
3. Hidden Past reach is low across the board: median 23 views, 0 comments on all nine. Its top video is the longest (57 s) and names a person and an outcome in the title.
4. Engagement floor on both: 5 comments and 16 subscribers across 26 videos.

## Hypotheses (not proven)

- Result-first first 3 s would lift the 25%-point retention ratio on AI Tested.
- Outcome-first, named-person titles help Hidden Past discovery. The title-only evidence is thin.
- Whether low reach is an impressions problem or a CTR problem cannot be decided. No discovery data exists.

## What this batch changes

| Channel | Change | Held constant |
|---|---|---|
| AI Tested | Show the tested result in 0-3 s and delete the 3-11 s setup bridge. Use a real test we ran, not news. | Length 30-40 s, light grid ground, locked template |
| Hidden Past | Named person or place plus outcome on frame 1. No bridge narration. | VOX photo-safe treatment |
| Rival Lines | Football-first: one match, one tactical question, answer shown on a pitch graphic within the first 15 s. | StatsBomb data path, real club crests |

Rival Lines has no measured baseline. The first batch becomes the baseline, and its three-public-video rule applies before any target is set.

## Not available

Impressions, CTR, traffic sources, search terms, swipe-away, engaged views, subscribers lost, end-screen effect. `docs/AUTOPILOT.md` records that the API does not offer viewed-versus-swiped.
