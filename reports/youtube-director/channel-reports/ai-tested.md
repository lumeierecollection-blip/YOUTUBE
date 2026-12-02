# AI Tested — channel report (slot 02)

Evidence base: `analytics-report.md`, `opening-and-hook-investigation.md`, `reference-comparison-report.md`, `visual-audio-audit.md`, `data/ai-tested/DIAGNOSIS-2026-11-29.md`.

## Position

- 17 public Shorts, 7,078 lifetime views, 11 subscribers. 33 private uploads, mostly re-uploads and unpublished explainers. No public long-form.
- Reach is concentrated in five videos from 10 to 11 November (1,628, 1,265, 1,264, 754, 536 views). Everything after 19 November has 291 views or fewer.
- Retention does not predict reach: `5isUhjwsAUU` retained 121.9% and reached 1,264; `Pul7bMS2zpY` retained 117.9% and reached 44.

## Failing videos, root cause by layer

| Video | Observed failure | Layer | Evidence | Confidence |
|---|---|---|---|---|
| `NWwXXKaSyFc` Short 43 (8 views, 13.6%, 4 s average) | Audience leaves almost immediately | Hook: a statistic ("9 times out of ten") with no subject for the first 2 s, subject arrives at about 5 s | Frames, transcript, analytics | Confirmed (what is on screen), hypothesis (cause) |
| `NWwXXKaSyFc` | Ends "Follow AI Tested. And it was wrong" | Script | `data/ai-tested/shorts-v5/if/43.txt` | Confirmed (text); effect unknown |
| `RZkrR47me8s` Air Canada (53 views, 30.7%, 9 s average) | Second-worst hold | Pacing: 14 hard cuts in 30 s | Scene detection | Confirmed (cuts), hypothesis (cause) |
| 19 to 28 Nov explainers (44 to 291 views) | Low reach with high retention (about 98% median) | Topic / packaging / distribution; unseparable without impressions | Analytics | Hypothesis |
| Nov 9 to 13 series | Loudness -17.5 to -22.8 LUFS, later -14 | Audio / pipeline | ebur128 | Confirmed |
| Public set | More than one visual system in 20 days, against the locked InsiderForce-style template | Identity / pipeline | Sheets `AI-A`, `AI-B`, `AI-C` | Confirmed (observed) |
| Several | ASR misheard model names ("flashlight" for Flash-Lite, "GPTOS" for GPT-OSS) | Narration / TTS pronunciation | ASR | Confirmed (ASR), hypothesis (human impact) |

Topic effect is unmeasured. The earlier diagnosis said tests beat explainers by 5 to 40 times. On today's counts the gap is about 3 times in medians and is confounded by age (19 days against 1 to 3 days), topic and a lane change. It is a hypothesis with some support.

## Differences from InsiderForce

- The first sentence in the reference is the promise with its subject ("The open source model that just beat Claude"). The best AI Tested openers are questions about the subject. The worst is a number with no subject (Short 43).
- The reference builds the title word by word on a pale grid with one repeated brand device. Ours matches the pale grid and cards, drifts between treatments and does not carry the repeated device.
- The reference is louder (-12.0 and -12.7). Ours is now -13.3 to -14.1.

## What to keep

- The locked template, its grid, cards and pills, in the form used by `AvWOfh9KGq8`, `Vjs9ypYOLAs` and `5isUhjwsAUU`.
- Real tests with real results (hard rule: no invented facts).
- Current -14 LUFS normalisation.

## What to change, in order

1. Opening rule: sentence one holds the subject; a figure is attached to its subject in the same sentence and the same frame (D3).
2. Ending rule: the last line closes the claim; no trailing fragment.
3. Pronunciation: a lexicon for model and product names with a check that the finished audio's ASR contains each name.
4. Template drift: one visual system, verified on preview stills, not new treatments (project memory: do not expand the treatment library).
5. Collect impressions and swipe-away data so the next series can separate topic from packaging.

## Test plan

Make Short 44 onward with one change: question opener, subject in frame 0. Compare 30-second retention and reach with `AvWOfh9KGq8` and `Vjs9ypYOLAs` after the same number of days. Keep a log of age at each reading.
