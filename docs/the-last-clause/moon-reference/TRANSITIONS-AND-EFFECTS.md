# Moon: transitions and effects

Evidence: scene-change counts, the 6 fps pass in `MOTION-GRAPHICS-ANALYSIS.md`, and single frames. Durations at this sampling are good to about 0.2 s; easing is not observable. Labels as in `CHANNEL-OVERVIEW.md`.

## Transition inventory

| Transition | Where (video, approx. time) | What happens | Label |
|---|---|---|---|
| Hard cut on a sentence start | TikTok 0:00, Truman, BlackRock throughout | Image changes at the first word of a new claim | OBSERVED |
| Cut to a full-frame text card, back out | TikTok about 28 s "I WAS HOOKED", about 72 s "WE WERE WALKING INTO A BUZZSAW" | Footage drops to black or colour with one phrase, then resumes | OBSERVED |
| Glitch flash | TikTok "WARNING" about 96 s; Degeneracy title at 98 to 99 s | A two or three frame colour-split/jitter on the text as it appears | OBSERVED |
| Word-by-word type-on | Degeneracy 98 to 99 s | Each word added with a glitch | OBSERVED, about 1 s total |
| Title, then black, then document | Degeneracy 98 to 101.5 s | Title holds about 1.2 s, about 1.3 s near-black, hard cut to page | MEASURED at 6 fps |
| Chart state change | Degeneracy 0 to 80 s | Same chart redrawn with new markers (stage markers, then a red "You are here" label with a skull) | OBSERVED |
| Black-to-white reset | Degeneracy about 112 s | Dark chart section to a white "Age of Decadence" card with an illustrated portrait | OBSERVED |
| Match on the subject | Conspiracy 4 to 40 s | A prop (email, note, clipping) held while narration moves on to the next claim | OBSERVED |
| Source-bug clip in | CIA, Rogan | Third-party clip enters with a lower-left label; no transition | OBSERVED |

No dissolves, wipes or zooms-through were seen in the sampled frames; the channel's transitions are hard cuts plus text cards. Dissolve usage between long runs may exist and was not detectable at 4 s sampling. UNKNOWN.

## Effects inventory

| Effect | Where | Notes |
|---|---|---|
| Chromatic split / colour fringe | Thumbnails (BlackRock, Porn, TikTok); TikTok "WARNING" card | Emphasis effect |
| Red or yellow highlight on a sentence | Degeneracy, Porn, Rogan, Tesla, Podcasts | Core evidence device |
| Slow drift / push on a still | Degeneracy page, conspiracy stills | Keeps a static image alive |
| Black bar over eyes | CIA frame | Anonymising |
| Redaction bar on text | Conspiracy 4 s | Document realism |
| Grain/dust overlay | BlackRock 0:00 (dust and grain texture) | Aged-archive look |
| Neon rim on UI tiles | TikTok 12 s | Brand-coloured template |
| Glow on map route | Conspiracy 64 to 80 s | Draws the eye along the chain |

## Our adaptation (design targets, to be checked on rendered frames)

| Transition | Use | Duration | Not allowed |
|---|---|---|---|
| Hard cut on narration beat | Default | 0 | Cuts mid-word |
| Document push-in then highlight | Evidence reveal | 0.6 s in, 0.8 s highlight | Highlight on text that is not in the source |
| Chapter card | Section change | 1.2 s hold, 0.3 s in | Black gap over 0.5 s |
| State change on the spine diagram | Section opening | 0.5 s | A new diagram every section |
| Quick type-on | Call-out line | 0.6 s | Glitch on a quoted statement (it implies tampering) |
| Cross-fade | Time jump only | 0.4 s | As filler |

## Do not copy

The glitch-and-chromatic-split treatment of a word is part of Moon's look; The Last Clause uses a plain cut or a type-on and never applies a distortion effect to a quoted source line.
