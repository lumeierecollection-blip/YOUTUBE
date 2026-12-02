# Production pipeline audit

Scope: the path from topic to published video for Hidden Past, AI Tested and Rival Lines, as it exists in this repository on branch `investigation/three-channel-director`. Each stage lists what was checked, what was found, and how sure the finding is. Nothing here changed the pipeline.

## Summary

The pipeline is strong on grounding (sources are gated) and on delivery safety (private first, human-gated channels). It is weak at the step the owner cares about: checking that the finished video opens the way the script and the reference intend. No gate compares the finished audio with the script, no gate looks at the first seconds of the picture, and several overlapping renderers produce Shorts and long-form with different looks and loudness.

## Stage by stage

| Stage | Evidence | Finding | Confidence |
|---|---|---|---|
| Topic selection | `CLAUDE.md` pipeline description; AI Tested `data/ai-tested/DIAGNOSIS-2026-11-29.md`; Hidden Past transcripts | Hidden Past Shorts are news-recap topics with the outcome in sentence one. AI Tested topics changed lane on 26 Nov (tests to explainers) and back on 29 Nov (Short 43). Topic is not isolated from other changes, so its effect on reach cannot be read. | Confirmed (changes); hypothesis (effect) |
| Research | `CLAUDE.md` hard rules; `scripts/gate-research.js`, `scripts/gate-script.js` | Grounding is gated. Not re-audited here. | Not tested |
| Script | `platform/longform/v2/episodes/*.mjs`, `data/ai-tested/shorts-v5/if/*.txt` | Scripts are written correctly to their own structure, but that structure has the defects in `script-comparison-report.md` (setup before promise, number-dense openers, fragment endings). No gate checks the first sentence against the title. | Confirmed |
| Reference sourcing | `docs/longform/REFERENCES.md` (owner-set, 20 videos) | Rival Lines `2fpY-wOByro` is declared in its source header as a clone of intrcptProductions `gp4cftwGLcQ`, which is not on the designated list (Football Made Simple). The other designated Rival Lines references open on a real person, a real clip or a scoreboard. | Confirmed |
| Asset sourcing | `published-video-inventory.md`; `evidence/sheets/` | Footage appears in about 5 of 24 sampled frames of `2fpY-wOByro`. Football Realm-style episodes depend on a user-set `CLIP_KEY` secret (project memory) and exist only as private uploads. Hidden Past Shorts reference exists only as a contact sheet. | Confirmed (footage share); not verified (secret) |
| Visual direction | `config/channels.json`; frame sheets | Hidden Past: `channels.json` entry 1 says `cinematic-documentary`, `bg_mode: black`, sepia colours. The channel registry spec says editorial on white or warm paper. Shipped Hidden Past videos show three unrelated looks. AI Tested: the template is described as locked, but the public set shows more than one treatment. Rival Lines: one episode design for all three renders of the same topic. | Confirmed (contradiction, variety) |
| Storyboard and cut density | `scripts/measure` evidence (`ours-measurement-summary.txt`) | Long-form: 3 hard cuts in 457 s (Rival Lines), 0 in 257 s (Mount St Helens), first cut at 52 s (Kaliningrad). Hard-cut counts undercount animation, so this is a floor, not a verdict. References: first cut 2 to 20 s, median gap 2 to 25 s. | Confirmed (counts), limited interpretation |
| Narration | `config/channels.json` (`edge-tts`, `en-GB-RyanNeural`, `en-US-AndrewNeural`); ASR | Pace 99 to 149 wpm against 161 to 216 for references. `2fpY-wOByro`: the first spoken words (the figure) are missing from the published audio. Model names and some numbers are misheard by ASR in AI Tested Shorts. | Confirmed (pace, D1); hypothesis (listener effect) |
| Edit and render | `platform/longform/v2/render-episode.mjs`, `platform/shorts-sx/render.mjs`, `data/ai-tested/shorts-v5/if/render-if.mjs`, `channels/rival-lines/render/finish.mjs` | At least four render paths plus the Realm and chunked-render workflows. All current paths normalise to -14 LUFS. The published Hidden Past Shorts and the early AI Tested series sit at -17 to -23 LUFS, so they came from an earlier path. | Confirmed |
| QA | `platform/longform/v2/qa-outputs.mjs` | Checks dimensions, codec, duration, loudness window of -17 to -11 LUFS, true peak, silence count. No check that the spoken words match the script, that the first sentence contains the promise, or that frame 0 shows the subject. | Confirmed for this file; other QA files were not reviewed in full |
| Thumbnails | `config/channels.json` entries 1 and 2: `skip_thumbnail_upload: true`; `src/skills/youtube-publish/run.js` lines 350 to 352 | For Hidden Past and AI Tested the pipeline does not upload a custom thumbnail. YouTube picks a frame. Whether thumbnails were set by hand in Studio is not known. Click-through rate was not collected, so the effect is unknown. | Confirmed (config); unknown (outcome) |
| Metadata | `published-video-inventory.md` | Public titles are clean. Private uploads include raw slug titles ("Everything You Know About money-mindset-shifts-2026 Is Wrong") and scraped phrases. These are private, but they show a title builder that can emit raw input. | Confirmed (private set) |
| Approval and publishing | `config/channels.json` `stay_private`, `src/skills/youtube-publish/queue-guard.js`, `scripts/__tests__/queue-guard-channel-and-review.test.js` | Hidden Past and AI Tested are `stay_private: true`, enforced in code and by tests. Videos on those channels are published only by a person, so posting cadence follows the owner's schedule, not the pipeline. Rival Lines (entry 4) has no such flag, but the Realm workflow uploads private. | Confirmed |
| Analytics | `scripts/analytics/retention.mjs` | Does not request impressions, click-through, traffic sources or subscribers lost. Fixed bands (hook 0 to 3 s, bridge 3 to 30%) are built for 35 s Shorts and mislabel long-form. | Confirmed |
| Process and drift | `git log` | About 1,280 commits in 28 days (2 to 29 Nov), up to 159 a day, with at least 55 workflows. The long-form system was rejected and replaced on 13 Nov (tag `archive/longform-v1-rejected`). AI Tested ran four formats in three weeks. Production changed faster than any change could be measured. | Confirmed |

## Defects with the highest effect on the next production

1. No gate between "audio rendered" and "audio matches the script" (cause of D1 undetected).
2. No opening gate (promise in sentence one, subject in frame 0, number tied to its subject).
3. Visual identity drift between and inside channels, with two sources of truth for Hidden Past.
4. Reference choice for Rival Lines not tied to the designated list.
5. Analytics blind to the reach stage.
6. Many renderers with different loudness and different looks.

## What is sound and should not be touched

- Source grounding and its gates.
- Private-first upload and the `stay_private` enforcement.
- Two-pass loudness normalisation in the current renderers.
- Rendering and verification in GitHub Actions.
