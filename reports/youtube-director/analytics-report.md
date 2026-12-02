# Analytics report — Hidden Past, AI Tested, Rival Lines

Pull: `retention-report` run 46931507200, 2026-12-02T17:07Z, read-only. Raw rows: `evidence/retention-run-46931507200.json` and `evidence/analytics-and-measurement-table.txt`. What the API cannot provide is listed in `data-availability.md`. Nothing in this report uses impressions, click-through rate or traffic sources, because they were not collected.

Rules applied: Shorts are compared with Shorts and long-form with long-form. Views are lifetime counts and videos have different ages, so age is stated wherever raw views are compared. "Average view percentage" above 100 means viewers replayed or looped the video. `TrGV8uQwtGM` (617%) is a replay anomaly and is left out of every benchmark.

## 1. Channel totals

| Channel | Public videos | Lifetime public views | Subscribers | What it tells us |
|---|---|---|---|---|
| Hidden Past | 11 | 810 | 6 | Almost no distribution. Two long-forms, nine Shorts. |
| AI Tested | 17 | 7,078 | 11 | Most reach of the three, concentrated in five videos from 10 to 11 November. |
| Rival Lines | 1 | 769 | 1 | One public long-form. Twelve more are private. |

All three channels convert viewers into subscribers at a very low rate (1 to 11 subscribers). With samples this small the rate is not meaningful on its own, but none of the channels has a video that brought in more than three subscribers.

## 2. Shorts, like with like

### AI Tested (17 Shorts)

| Cohort | Videos | Age on 2 Dec | Views (min / median / max) | Avg view % (median) | Avg view duration |
|---|---|---|---|---|---|
| Nov 9 to 13 series (nine own tests, one own story) | 10 | 19 to 23 days | 29 / about 400 / 1,628 | about 75 | 16 to 40 s |
| News and case explainers, 19 to 28 Nov | 6 | 4 to 13 days | 44 / about 80 / 291 | about 98 | 9 to 47 s |
| Short 43 (own test, 29 Nov) | 1 | 3 days | 8 | 13.6 | 4 s |

Findings:

1. **Retention does not predict reach on this channel.** `5isUhjwsAUU` retained 121.9% and reached 1,264 views. `Pul7bMS2zpY` retained 117.9% and reached 44. `Vjs9ypYOLAs` retained 59.9% and reached 1,265. Whatever decided distribution happened before the viewer started watching (topic, title, first frame, or Shorts-feed testing), so retention alone cannot rank these videos. This is the strongest argument for collecting impressions and swipe-away data.
2. **The old diagnosis overstated the test-versus-explainer gap.** `data/ai-tested/DIAGNOSIS-2026-11-29.md` reports a 5 to 40 times gap. It compared 19-day-old videos with 1-to-3-day-old ones. On today's counts the median of the ten tests is about 400 and the median of the four newest explainers (26 to 28 Nov) is about 120, a gap of roughly three times, and the two best tests alone (1,628 and 1,265) carry most of the difference. A gap of that size is still real, but it is confounded by age, by topic and by a lane change in the same week, and nine videos cannot separate those. Treat "tests beat explainers" as a hypothesis with some support, not a result.
3. **Short 43 is a hook failure, not a reach failure we can read.** 8 views and an average view duration of 4 s on a 34 s video (13.6%). The tests that reached people held viewers for 16 to 40 s. A video that loses nearly everyone inside the first seconds is what a weak opening produces. We cannot say whether it was shown to many people, because impressions are missing. Its retention curve is also missing (too few views).
4. **Air Canada (`RZkrR47me8s`) is the other weak-retention video.** 30.7% average view percentage and 9 s average view duration, with 14 hard cuts in 30 s. It is the busiest edit of the set and the second-worst held. This is one data point and is flagged, not concluded.
5. **Early curves for the best-reaching tests are steep in the middle.** `WX926oYXSjw` (754 views) falls from 1.25 at 1% to 0.63 at 25% of runtime. `Vjs9ypYOLAs` (1,265) falls from 1.26 to 0.70 over the same span. The videos with average view percentage above 100 (`5isUhjwsAUU`, `Pul7bMS2zpY`, `mZXdIWAfjmI`, `Lyqg_U3n3fo`) were replayed or looped by part of their audience. Why was not tested.

### Hidden Past (9 Shorts, `TrGV8uQwtGM` excluded from benchmarks)

| ID | Views | Avg view % | Curve at 1 / 5 / 25 / 50 / 90% | Note |
|---|---|---|---|---|
| `4iTz2yv1H48` Clitherow | 274 | 58.1 | 1.24 / 1.15 / 0.66 / 0.57 / 0.32 | Most views. |
| `Vncz7pxtkBo` Escobar | 112 | 88.1 | 1.66 / 1.44 / 1.00 / 0.85 / 0.66 | Best held. |
| `R9YQLFqYfHA` St Helena | 49 | 82.5 | 1.52 / 1.45 / 0.97 / 0.76 / 0.55 | Held well. |
| `hOYJOrB9lR4` Cambridge | 18 | 68.3 | no curve | |
| `50qcoc8-s8w` Sarajevo photo | 21 | 73.9 | no curve | 2 subscribers gained. |
| `RB2r-dnUziI` Berlin Wall | 15 | 136.1 | no curve | Replay-inflated. |
| `lXg1BoE7UHo` Capone | 14 | 43.0 | no curve | |
| `Ur__66zSPk8` Ponzi | 4 | 21.7 | no curve | Worst held. |

Findings:

1. **Retention is acceptable where it can be measured; reach is low in views, and why is UNRESOLVED.** (Updated 2026-12-02: owner decision - reach is not to be called the confirmed primary problem until impressions, CTR and traffic sources are collected. `scripts/analytics/reach.mjs` now requests them; no run has returned them yet.) The three Hidden Past Shorts with curves hold 32% (Clitherow), 55% (St Helena) and 66% (Escobar) of the audience at 90% of runtime. They reached 49 to 274 views. The five without curves reached 4 to 21 views. Hook diagnosis for those five is **insufficient data**.
2. **Several unrelated visual families in a few weeks** (see `visual-audio-audit.md`). Views do not follow any one family, and the oldest Shorts (4 Nov) are also the ones with the most views and curves, so age is confounded with style.
3. **Loudness is not a clean explanation.** The best-held Short (`Vncz7pxtkBo`) is also the quietest (-23.1 LUFS). The relationship between loudness and retention in these nine videos is not visible.

### Cross-channel Shorts note

Hidden Past Shorts (median about 20 views) and the AI Tested explainers (median about 80) are far below the AI Tested tests that took off (median about 400, top two above 1,200). The data cannot say why, because nothing here shows impressions.

## 3. Long-form, like with like

| Video | Length | Age | Views | Avg view % | Avg view duration | Start | 5% | 25% | 50% | 90% |
|---|---|---|---|---|---|---|---|---|---|---|
| Hidden Past `5Lq95IVXXnQ` Kaliningrad | 589 s | 16 days | 195 | 45.8 | 269 s | 1.01 | 0.76 | 0.49 | 0.45 | 0.36 |
| Hidden Past `P_CYP9kbEBY` Mount St Helens | 257 s | 18 days | 23 | 42.6 | 109 s | 1.00 | 0.63 | 0.50 | 0.38 | 0.31 |
| Rival Lines `2fpY-wOByro` Home advantage | 457 s | 13 days | 769 | 31.2 | 142 s | 1.22 | 0.67 | 0.36 | 0.30 | 0.25 |

Relative loss, measured against each curve's own first point (so a replay start above 1.0 does not flatter the video):

| Video | Share of starting audience gone at 5% of runtime | Time at 5% | Share gone at 8% | Time at 8% |
|---|---|---|---|---|
| `5Lq95IVXXnQ` | 25% | 29 s | 37% | 47 s |
| `P_CYP9kbEBY` | 37% | 13 s | not read | |
| `2fpY-wOByro` | 45% | 23 s | 56% | 37 s |

Findings:

1. **`2fpY-wOByro` reached more people than either Hidden Past long-form (769 vs 195 and 23) but holds far fewer of them.** Over half of its starting audience is gone by 37 s. Its steepest single drop is at 4.6 s (31 points of the curve).
2. **`5Lq95IVXXnQ` loses 37% by 47 s, then flattens.** The curve from 20% to 70% is nearly flat at about 0.44 to 0.49. Viewers who survive the opening stay. The opening is the problem, not the body. Its first spoken sentence concerns the Suwalki Gap, not the Kaliningrad promise in the title (see `opening-and-hook-investigation.md`).
3. **The platform's fixed band labels are wrong for long-form.** `retention.mjs` labels the "bridge" as 3 to 30% of runtime and flags it as the weakest segment for both long-forms. That band is 2.5 minutes on `2fpY-wOByro`. The losses are concentrated in the first 40 s, which the band labels bury.
4. **Mount St Helens (`P_CYP9kbEBY`) has only 23 views.** Its curve is informative as a shape but the audience is too small to compare with the others.

## 4. What the data does and does not show

Supported by the data:
- All three channels have a distribution problem first (very few views) and a retention problem second.
- Long-form openings lose 25 to 56% of viewers within 47 s, then flatten.
- Short 43 failed in the first seconds.
- Retention above 100% on short, looping videos inflates "average view percentage" and cannot be read as quality.

Not supported or not testable yet:
- Whether titles or thumbnails are weak (no impressions, no CTR).
- Where views came from (no traffic sources).
- Whether subscribers were lost (not collected).
- Whether Shorts viewers swiped away in the first second (Studio only).
- Any claim of statistical significance. Most cohorts are under 10 videos.

## 5. Owner actions that would change this

1. Approve a read-only extension of `scripts/analytics/retention.mjs` to request impressions, impression click-through rate, subscribers lost and traffic-source type. This does not touch publishing.
2. Paste "viewed vs swiped away" from Studio for each Short, 48 hours after it goes public.
3. Export per-day views for the AI Tested videos of 9 to 13 and 26 to 28 November, so the age confound in the test-versus-explainer comparison can be removed.
