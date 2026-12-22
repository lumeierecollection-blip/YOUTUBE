# Four channels: rebuild, first deliverables

22 December 2026. Branch `claude/four-channel-rebuild`. Everything here is research, scripts and plans. **No film has been rendered and nothing was uploaded.** Production starts after the owner has approved the scripts and the visual plans.

## 1. Which channel is which

The names in the brief and the names in the registry did not match. This was settled by logging in to each upload slot and reading the channel it reaches (run 51028269839), not by guessing.

| Name in the brief | Registry key, slot | YouTube channel | Title on YouTube | State |
|---|---|---|---|---|
| Hidden Past | `hidden-past`, 01 | `UCTUvox63wWPYClFTtq0gUkw` | Hidden Past | login works |
| AI Tested | `ai-tested`, 02 | `UCZY_vlCgnK839ZJjhCCWuyg` | AI Tested | login works |
| The Last Clause / Court & Spotlight | `court-and-spotlight`, 03 | `UCUVHRlp26j2gN_W9wgoQAxw` | The Last Clause | login works. One channel with two names: Court & Spotlight is the old registry name |
| Betrayed | `betrayed`, 54 | `UCBdsNgcXAUYPI1nBg-4nt4g` | betrayed | login works, no videos yet. **The owner must confirm that this is the right channel**; until then the registry keeps it as `not_configured`, so nothing can be uploaded to it |

The existing Doom and Kang film, "From Kang to Doom: How Marvel Rewrote the Avengers", was uploaded privately to The Last Clause (`Nxv8KyucLCg`). It is untouched.

## 2. The documents

| Channel | Strategy and references | Five topics | Narration script | Storyboard |
|---|---|---|---|---|
| Hidden Past | [STRATEGY](hidden-past/STRATEGY.md) | [TOPICS](hidden-past/TOPICS.md) | [narration](../../platform/four-channels/hidden-past/poland-moved-west/narration.md) | [storyboard](../../platform/four-channels/hidden-past/poland-moved-west/storyboard.md) |
| Betrayed | [STRATEGY](betrayed/STRATEGY.md) | [TOPICS](betrayed/TOPICS.md) | [narration](../../platform/four-channels/betrayed/dooms-trophy/narration.md) | [storyboard](../../platform/four-channels/betrayed/dooms-trophy/storyboard.md) |
| The Last Clause | [STRATEGY](court-and-spotlight/STRATEGY.md) | [TOPICS](court-and-spotlight/TOPICS.md) | [narration](../../platform/four-channels/court-and-spotlight/doja-get-a-job/narration.md) | [storyboard](../../platform/four-channels/court-and-spotlight/doja-get-a-job/storyboard.md) |
| AI Tested | [STRATEGY](ai-tested/STRATEGY.md) | [TOPICS](ai-tested/TOPICS.md) | [narration](../../platform/four-channels/ai-tested/local-vs-paid/narration.md) | [storyboard](../../platform/four-channels/ai-tested/local-vs-paid/storyboard.md) |

The external repositories, their licences, pinned commits and what is used from each are in [INTEGRATION](INTEGRATION.md).

## 3. The first four films

| Film | Sentences | Shots | Words | Draft narration |
|---|---|---|---|---|
| The Night Stalin and Churchill Moved a Country | 72 | 160 | 1,662 | 13:22 |
| Why Doctor Doom Kept Kang's Broken Helmet | 69 | 139 | 1,380 | 7:58 at the first speed; now set slower |
| Doja Cat Told Her Fans to Get a Job. Then She Needed Them. | 67 | 147 | 1,507 | 8:53 |
| We Tried to Replace $62 a Month of AI With Free Tools | 61 | 135 | 1,410 | 9:29 |

Lengths are measured on the generated drafts. The storyboards show planned times, which can differ by up to about two minutes; production uses the measured ones, in `data/four-channels/narration/<channel>/<film>/timing.json`.

Each film folder in `platform/four-channels/` holds:

- `film.txt`: the only file edited by hand: sentences, sources per sentence, and the shots under each sentence
- `sources.json`, `assets.json`: every source and every picture, with its rights and its state
- `script.json`, `narration-plan.json`, `narration.md`, `storyboard.json`, `storyboard.md`: made from `film.txt`

```
python platform/four-channels/film.py platform/four-channels/hidden-past/poland-moved-west          # rebuild
python platform/four-channels/film.py platform/four-channels/hidden-past/poland-moved-west --check  # check only
```

The check stops a film with a sentence that has no source, a shot without a picture or a described drawing, an unknown source or asset, or the same picture twice in a row. The channel rules (allegations attributed, tests backed by results, and so on) are in `platform/script-engine/channels.mjs`. It cannot judge whether a picture is good, or whether a source is read correctly; that was done by reading. The workflow `four-channel-films` runs it on every change and makes the draft narrations, which can be downloaded from the run for 30 days.

## 4. What is proven, and what is not

Proven:

- The satellite map with a moving camera, borders and routes, on still frames (`data/four-channels/mapstage-proof/contact-sheet.jpg`)
- The AI Tested results. We ran the tools; the answers, times and recordings are in `data/four-channels/ai-tested/results/`
- The four narrations. The words were read back by a speech recogniser and compared with the script, and every line starts from silence, so no first word is cut. Nobody has listened to them from start to finish

Not proven:

- How any of the four films looks. The storyboards are written plans
- Whether music, trailers or comic pages bring a copyright claim. That shows only on a private upload
- Two of the AI Tested measurements (free video, and one more small model) were still running when this was written. The film does not use them

## 5. Decisions for the owner

1. Is `UCBdsNgcXAUYPI1nBg-4nt4g` the right Betrayed channel?
2. Should the existing Kang to Doom film also be uploaded, privately, to Betrayed?
3. Are the four scripts and storyboards approved for production, or what should change?
