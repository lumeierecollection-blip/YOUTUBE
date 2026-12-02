# Data availability — Hidden Past, AI Tested, Rival Lines

Investigation date: 2026-12-02. Branch: `investigation/three-channel-director`.

## Sources actually used

| Source | What it is | Status |
|---|---|---|
| `retention-report` GitHub Actions run 46931507200 (workflow_dispatch on `main`, read-only) | Fresh YouTube Data API + Analytics API pull for slots 01-04, written to `.audit-tmp/analytics-2026-12-02/RETENTION.md` and `retention.json` | Primary analytics source. Generated 2026-12-02T17:07Z. |
| Our public videos, downloaded at 240p-480p-720p as available | 30 files in `%TEMP%\opencode\videos` | Used for frame, cut and loudness measurement. Low resolution limits text legibility checks. |
| Reference videos (WiRLNEl-4bk 0-480 s, h5zkzon0gM4, N8PZt_9_adI, 0JZtdAtJiyk, irXFtcohTco) | Downloaded with yt-dlp | Used for frame, cut, loudness and ASR measurement. |
| `docs/longform/analysis/*.md`, `MEASURED-SUMMARY.json` | Earlier repo analysis of FMS KC2Vgjw282s, AI Search, RealLifeLore | Cited, not re-derived. |
| `reports/analytics/` (earlier pass) | Stale. Wrong for Rival Lines (it reported zero data; Rival Lines had a token failure then). | Not overwritten. Superseded by the 2026-12-02 pull for slots 01, 02 and 04. |

No credentials, tokens or `Oauth.txt.txt` were read. No video was uploaded, edited, re-privated or deleted.

## Metric availability

| Metric | Status |
|---|---|
| Views, likes, comments, duration, publish date, privacy | Available (Data API) |
| Analytics views, average view duration, average view percentage, subscribers gained, shares | Available where YouTube returned a row. Not returned for videos with very few views. |
| Audience retention curve (`audienceWatchRatio` by `elapsedVideoTimeRatio`) | Available for videos with enough views. Missing for 7 of the 29 in-scope public videos (`lXg1BoE7UHo`, `Ur__66zSPk8`, `RB2r-dnUziI`, `50qcoc8-s8w`, `hOYJOrB9lR4`, `NWwXXKaSyFc`, `RZkrR47me8s`). Hook diagnosis for those is INSUFFICIENT DATA. |
| Impressions and impression CTR | **Not collected.** The API can supply them (`impressions`, `impressionsClickThroughRate`) but the deployed `scripts/analytics/retention.mjs` never asks. No value is reported anywhere in this investigation. |
| Traffic sources (browse, suggested, search, external, Shorts feed) | **Not collected.** API-capable via the `insightTrafficSourceType` dimension. |
| Subscribers lost | **Not collected.** API-capable. |
| Shorts feed "viewed vs swiped away", engaged views, search terms, relative retention vs peers, end-screen performance | **YouTube Studio only.** Not exposed by the API integration. Hook strength for Shorts is therefore inferred from the first-seconds retention ratio only. |
| Revenue | Not requested; not reported. |

## What this means for the findings

1. Every statement about packaging (title, thumbnail, topic appeal) is a hypothesis. Without impressions and CTR we cannot tell "not shown" from "shown and ignored".
2. `audienceWatchRatio` above 1.0 means replay or looping, not more than 100% of viewers. `TrGV8uQwtGM` (Hungary secret police files) reads 617% average viewed and 7.0 at start. It is a replay anomaly and is excluded from every benchmark.
3. The fixed retention bands in `scripts/analytics/retention.mjs` (hook 0-3 s, bridge 3-30%, body 30-80%, close 80-100%) were designed for about 35 s Shorts. For a 457 s or 589 s long-form video the "bridge" band spans over two minutes. This investigation reads the raw curve instead of the band labels for long-form.
4. Views are lifetime counts at different video ages (5 to 22 days for most AI Tested Shorts). Raw views are compared only inside the same format and cohort, and age is reported next to them.
5. Sample sizes are very small (most Shorts have under 300 views, Hidden Past has 6 subscribers, Rival Lines 1). Differences between individual videos are directional evidence, not statistical proof. Where one view of a pattern is all we have, it is labelled hypothesis.
6. Hidden Past Shorts reference: the history Shorts reference in the repo is an Instagram-origin contact sheet (`data/history-short/reference/ref-sheet.jpg`). No downloadable video exists, so frame and audio comparison for Hidden Past Shorts is limited to that sheet.
7. `hcZuavX7OBI` appears in the earlier AI Tested batch but its transcript is an Indian Supreme Court property-law case. It is not an AI Tested video and does not appear in the 2026-12-02 slot 02 listing. It is out of scope and excluded from AI Tested statistics.

## Evidence requests (owner action, Studio only)

1. For each public Short in slots 01 and 02: Studio "Viewed vs swiped away" and "Engaged views".
2. For long-form `5Lq95IVXXnQ`, `P_CYP9kbEBY` and `2fpY-wOByro`: impressions, CTR and traffic source breakdown.
3. Studio export of "Search terms" for AI Tested.
4. Permission to extend `scripts/analytics/retention.mjs` with read-only `impressions`, `impressionsClickThroughRate`, `subscribersLost` and `insightTrafficSourceType` queries. This is a read-only change and does not touch publishing.
