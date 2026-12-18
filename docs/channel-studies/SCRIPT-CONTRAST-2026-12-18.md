# Script contrast: our channels versus the winning references (2026-12-18)

Measured by `reverse-engineering/channel-research/fetch-refs.py` (json3 captions via yt-dlp, `en-orig` track) and
`score-ours.py` (our script text). Raw numbers: `script-metrics-2026-12-18/`. Medians over the first 10 reference videos
per group listed in `reference-topics-2026-12-14.json` (Paper Pitch 5, FMS Shorts 6 with captions).

| Group | words/s | sentence length | connectives /100w | numbers /100w | "you" /100w |
|---|---|---|---|---|---|
| InsiderForce Shorts (AI Tested ref) | 3.25 | 12.9 | 1.3 | 1.9 | 6.2 |
| AI Search (long) | 2.88 | 16.3 | 3.0 | 2.1 | 2.6 |
| RealLifeLore Shorts (Hidden Past ref) | 3.00 | 26.8 | 1.9 | 0.9 | 0.0 |
| Moon (Last Clause ref, long) | 3.08 | 15.1 | 2.6 | 1.7 | 1.7 |
| Football Realm (Rival Lines ref, long) | 3.65 | 16.7 | 3.3 | 2.9 | 1.0 |
| **Ours: ai-tested fixed script** | n/a | 5.6 | 0.0 | 17.8 | 0.0 |
| **Ours: rival-lines Messi (before)** | n/a | 11.4 | 1.9 | 11.7 | 1.0 |
| **Ours: hidden-past geohistory (round 12)** | 2.2-2.9 | 15.2 | 0.0 | 8.2 | 0.0 |
| **Ours: gray-matter sample** | n/a | 8.0 | 4.2 | 4.2 | 0.0 |
| **Ours: dopamine-loop sample** | n/a | 13.2 | 3.0 | 1.5 | 4.5 |

## What the contrast says

- Our scripts carry 4x to 9x the number density of every winner. Winners use one or two figures per sentence at most,
  and let the sentence carry cause and effect. Ours are lists of figures.
- Our sentences are shorter than the winners' in four of five channels, and connected by almost nothing
  (0.0 connectives in AI Tested and Hidden Past). That is the "random sentences" feeling.
- RealLifeLore Shorts use long, causal sentences (27 words) at 3 words/s. Our Hidden Past Short is at 2.2-2.9 words/s with 15-word sentences.
- InsiderForce speaks to the viewer ("you" 6 per 100 words). Our AI Tested script never does.

## Limits of this comparison

- Number counting regexes differ slightly between the two scripts (ours also counts spelled-out tens such as "thirty"); the gap is far larger than that.
- Reference groups for Football Realm, Moon and AI Search are long-form. Our Rival Lines and Last Clause Shorts are 35-40 s by channel rule, so the
  35-38.5 s fitting window in `platform/production/fitscript.mjs` limits how connected a Rival Lines Short can be. The connected variants added to
  `messi-story.mjs` were tried through `fitScript`: at the voice's pace only some are picked, the rest are dropped to fit. Not rendered.
- Red Space Facts, Dopamine Loop and Gray Matter have no reference group yet; discovery in progress.
- Nothing here has been listened to or watched by a human.
