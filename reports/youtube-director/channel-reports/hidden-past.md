# Hidden Past — channel report (slot 01)

Evidence base: `analytics-report.md`, `published-video-inventory.md`, `opening-and-hook-investigation.md`, `reference-comparison-report.md`, `visual-audio-audit.md`. Confirmed, observed and hypothesis labels follow those reports.

## Position

- 11 public videos (2 long-form, 9 Shorts), 810 lifetime public views, 6 subscribers. 39 private uploads, of which 12 are off-niche personal-finance Shorts from before the history lane, and many are duplicate re-uploads of one story.
- Reach is low (UNRESOLVED as the primary problem until impressions, CTR and traffic sources are collected). The best Short (`4iTz2yv1H48`, 4 Nov) has 274 views. The long-forms have 195 and 23.
- Retention is acceptable on the three Shorts that have curves (32, 55 and 66% still watching at 90% of runtime) and the long-form `5Lq95IVXXnQ` holds viewers once past its opening. Retention is not the main problem, except in the first 50 s of the long-forms.

## Failing videos, root cause by layer

| Video | Observed failure | Layer | Evidence | Confidence |
|---|---|---|---|---|
| `5Lq95IVXXnQ` Kaliningrad (195 views, 45.8%) | 37% of starting audience gone by 47 s, flat afterwards | Script and hook: title promise arrives at about 48 s by design (`hidden-past-kaliningrad.mjs`, lines 30 to 40) | Transcript, retention curve | Confirmed (order of events), hypothesis (cause of drop) |
| `5Lq95IVXXnQ` | First hard cut at 52 s, first picture is a slowly zooming map | Visual / pacing | Frames, scene detection | Confirmed (observed) |
| `P_CYP9kbEBY` Mount St Helens (23 views) | 37% gone by 13 s, even though sentence one is a dated event | Visual and hook. No cuts in 257 s. | Frames, retention | Confirmed (0 cuts), hypothesis (cause) |
| Shorts `Ur__66zSPk8` (4 views, 21.7%), `lXg1BoE7UHo` (14 views, 43%) | Weak hold on the two Shorts with the least reach | Hook and script: outcome stated in sentence one ("Al Capone ruled Chicago, but income tax put him in prison.") | Transcripts | Hypothesis; no curves exist |
| All Shorts | Several Shorts quiet at -17.4 to -23.1 LUFS; long-forms at -14 | Audio / pipeline (earlier render path) | ebur128 | Confirmed |
| All | Three unrelated visual families in 11 videos; `channels.json` and the registry disagree about the style | Identity / pipeline | Frame sheets `HP-A`, `HP-B`, `HP-C`, config | Confirmed |
| Channel | 39 private uploads including raw-slug titles and duplicates | Pipeline hygiene (not a viewer-facing defect while private) | Inventory | Confirmed |

Distribution, topic relevance and packaging cannot be separated from the above: no impressions, click-through or traffic-source data were collected, and Studio swipe-away data was not available.

## Differences from the references

- RealLifeLore (`WiRLNEl-4bk`): sentence-one event, real footage with credit, a visual change within 20 s. Ours: setup before promise (Kaliningrad), a map for 52 s, no credit-bearing real footage, 136 to 149 wpm against 161.
- Instagram history short: only a still sheet exists, so no pacing or audio comparison is possible. Large captions on archival photographs.

## What to keep

- Source rigour and the `P_CYP9kbEBY` opening sentence form (dated event, concrete outcome).
- Long-form body structure: the curve is flat from 20% of runtime on.
- The Escobar and St Helena Shorts as the best-held Shorts. They are the baseline to beat, not to discard.

## What to change, in order

1. Long-form: sentence one carries the title promise; setup follows (H1). First visual change inside 8 s (H2).
2. Owner decision: which visual spec is the truth for Hidden Past (`channels.json` cinematic/black/sepia, or the registry's editorial on paper). Do not let the implementation choose silently, because the brief forbids silent identity change.
3. Shorts: first frame shows the subject; captions large enough to read at phone width (observed in low-resolution downloads; confirm on preview stills); keep one fact back for the end.
4. Audio: every Short passes the same -14 LUFS two-pass normalisation as current renderers.
5. Clean-up (owner action only; the investigation does not delete or change privacy): decide what to do with duplicates and off-niche privates.

## Test plan for the next Hidden Past production

Because only about 20 Shorts of this kind exist, any claim will remain weak. Use one change per batch: one Short with an open question in sentence one and the subject in frame 0, compared by swipe-away and 30-second retention with the earlier ones. Record impressions for all new videos.
