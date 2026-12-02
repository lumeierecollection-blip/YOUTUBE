# Read-only analytics: what is collected and what is not

`scripts/analytics/retention.mjs` (workflow `retention-report.yml`, manual dispatch) only issues GET requests. It does not upload, edit, publish, change privacy or change any channel setting, and it requests no scope beyond the one the report already uses. Reach groups are in `scripts/analytics/reach.mjs`.

## Collected where the API supports it

| Field in `retention.json` | API metric | Notes |
|---|---|---|
| `views`, `average_view_duration_s`, `average_view_percentage`, `subscribers_gained`, `shares` | `views`, `averageViewDuration`, `averageViewPercentage`, `subscribersGained`, `shares` | existing |
| `curve`, `diagnosis` | `audienceWatchRatio` by `elapsedVideoTimeRatio` | above 100% means replay; bands are a 3 s hook up to 90 s and a 30 s hook for longer videos |
| `relative_loss` | derived from the curve | share of the curve's own starting audience gone by 3 s, 30 s and the end |
| `reach.subscribers_lost` | `subscribersLost` | |
| `reach.traffic_sources` | `views`, `estimatedMinutesWatched` by `insightTrafficSourceType` | source type only |
| `reach.impressions`, `reach.impressions_ctr` | `videoThumbnailImpressions` and `videoThumbnailImpressionsClickRate`, else `impressions` and `impressionsClickThroughRate` | which pair worked is recorded in `reach.impression_metric_names` |

## Not available, or not confirmed

- Each reach group is requested on its own. If the API refuses one, `reach.unavailable.<group>` holds the API's message and the value stays `null`. Nothing is estimated. Whether impressions and click-through are available to this token was not known when this was written; the first run of the workflow settles it, and the answer is in the report.
- Viewed vs swiped away (Shorts): Studio only. Hand-entered: `STUDIO-SWIPE-AWAY.md`.
- Search terms, Studio's per-video "reach" cards and anything else not exposed by the Analytics API.
- Reference-channel analytics: only the owner's channels can be queried.

## Status of reach as a diagnosis

Until a run has returned impressions, click-through and traffic sources, low reach is an unresolved question, not a confirmed cause. Reports must say so.
