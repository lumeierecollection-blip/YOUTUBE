# rival-lines: our published videos vs references (Gemini video+audio analysis)

Label: AI VIDEO+AUDIO ANALYSIS, not a person watching or listening. Same prompt for both sides. `changes_per_min` counts the visual changes the model described per analysed minute: a floor, not a measured cut rate. Shares are % of described screen time (visual) or audio-timeline time (music, SFX).

## Medians

| metric | ours (n=2) | references (n=2) |
|---|---|---|
| changes_per_min | 3.9 | 5.7 |
| median_shot_s | 16.5 | 8.0 |
| changes_first_30s | 2.0 | 7.0 |
| footage_pct | 13.5 | 34.0 |
| photo_pct | 4.0 | 1.5 |
| map_pct | 0.0 | 0.0 |
| chart_diagram_pct | 40.0 | 32.5 |
| document_pct | 8.0 | 0.5 |
| text_card_pct | 32.5 | 0.5 |
| animation_pct | 1.5 | 32.0 |
| static_pct | 22.5 | 1.5 |
| music_pct | 100.0 | 100.0 |
| sfx_pct | 29.0 | 83.5 |

## Per video

| role | video | gate | changes_per_min | median_shot_s | changes_first_30s | footage_pct | photo_pct | map_pct | chart_diagram_pct | document_pct | text_card_pct | animation_pct | static_pct | music_pct | sfx_pct |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ours | [2fpY-wOByro](https://youtu.be/2fpY-wOByro) Why Do Home Teams Win So Much? | PASS | 3.9 | 15.5 | 2 | 27 | 0 | 0 | 38 | 16 | 19 | 0 | 12 | 100 | 54 |
| ours | [XNVln9_QXZA](https://youtu.be/XNVln9_QXZA) Can a Team Win After Trailing 3-0 at Hal | FAIL | 3.9 | 17.5 | 2 | 0 | 8 | 0 | 42 | 0 | 46 | 3 | 33 | 100 | 4 |
| reference | [N8PZt_9_adI](https://youtu.be/N8PZt_9_adI) Football Made Simple | PASS | 6.2 | 7 | 8 | 28 | 1 | 0 | 32 | 1 | 0 | 39 | 2 | 100 | 86 |
| reference | [Nx8h403Sj_s](https://youtu.be/Nx8h403Sj_s) Football Made Simple | PASS | 5.2 | 9 | 6 | 40 | 2 | 0 | 33 | 0 | 1 | 25 | 1 | 100 | 81 |

## Openings (first visual, first line, hook) and endings

### ours: 2fpY-wOByro Why Do Home Teams Win So Much?
- First visual: A deep green screen featuring a cutout photograph of seven Fulham football players in white jerseys celebrating, beside an animating white callout line and percentage number.
- First line: "That is how often the home team won across all 12,704 Premier League matches since the 1993-94 season."
- Hook: Presents a stark statistical disparity (45.6% home wins vs. 28.8% away wins across thousands of matches) using animated graphic lines pointing to celebrating players.
- Promise: The video promises to rigorously test each common theory behind home advantage (crowd, referee, travel, pitch) against empirical match data since 1993.
- Final line: "Tell us in the comments."
- CTA: Spoken request: 'would you rather host the first leg, or the second? Tell us in the comments.'
- Story stages: setup, development, evidence, escalation, evidence, evidence, escalation, payoff, evidence, evidence, escalation, payoff, development, cta
- Music: Gentle, ambient background synth pads playing softly underneath narration.; Continues with minimal rhythmic keyboard pulses.; Soft ambient synth background.
- SFX examples: 0s: Subtle digital whoosh / click when the line graphs animate.; 15s: Subtle popping/ticking sounds as icons illuminate.; 46s: Faint marker or line-drawing sound as the chart traces.; 78s: Whoosh on rapid cuts during footage montage.; 107s: Muffled stadium cheering noise mixed in behind narration.; 130s: Marker highlight sound effect on the paper abstract.

### ours: XNVln9_QXZA Can a Team Win After Trailing 3-0 at Half-Time? 11,780 Premier League Matches
- First visual: A dark green chalkboard-like background with a cut-out photo of celebrating Fulham players on the left and white graphic lines drawing out to stats on the right.
- First line: "Three times, a Premier League team has been three goals down at half-time and still won the match."
- Hook: The narrator states the extreme rarity of recovering from three goals down (only 3 times in Premier League history) before introducing the broader bleak reality that trailing teams win only 7.4% of the time.
- Promise: The video promises to quantify the exact odds of a team coming back from one, two, or three goals down at half-time and examine when hope is statistically futile.
- Final line: "Tell us in the comments."
- CTA: Spoken line 'Tell us in the comments.' combined with on-screen question 'The Best Comeback You Have Seen?'
- Story stages: setup, development, evidence, evidence, escalation, payoff, cta
- Music: Gentle, understated ambient synth and electric piano track in the background.; Continuous subtle acoustic/electronic chords continuing underneath speech.; Continuous mellow background bed.
- SFX examples: 207s: Subtle ticking/counting sound during number rise.

### reference: N8PZt_9_adI Football Made Simple
- First visual: Bold white numbers counting up rapidly on a black screen, settling on '168 GOALS'.
- First line: "168 goals. That's what Flick's tactics have Barcelona on track to score in La Liga alone."
- Hook: A shocking statistical projection (168 goals in a season) presented in bold animated typography and immediate voiceover proclamation.
- Promise: The video promises an in-depth tactical breakdown explaining the mechanics of Hansi Flick's high-scoring Barcelona system.
- Final line: "...examining the tactics of every post-Pep Barcelona manager, including Flick."
- CTA: Drop it down below. And if you liked this video, you'll love this one, examining the tactics of every post-Pep Barcelona manager, including Flick.
- Story stages: setup, development, evidence, development, evidence, escalation, payoff, development, escalation, evidence, payoff, evidence, development, escalation, payoff, evidence, cta, payoff, ending
- Music: Pulsing electronic cinematic synth bed creating urgency and intrigue.; Sub bass drop transitioning to rhythmic minimal electronic groove.; Steady pulsing electronic beat maintaining analytical focus.
- SFX examples: 0s: Subtle digital whoosh on text pop-ups and transition swooshes.; 31s: Impact hit on blackout.; 33s: Soft swish sounds when tactical boards slide and possession counters stamp down.; 105s: Chime/pop sound effects highlighting tactical tokens and tracked players.; 150s: Digital glitch whoosh, subtle UI click sounds during diagram transitions.; 178s: Crowd noise muffled in background from match footage.

### reference: Nx8h403Sj_s Football Made Simple
- First visual: Zoomed-in match footage of Virgil van Dijk standing on the pitch highlighted with a light circle and labelled 'VAN DIJK'.
- First line: "This is Virgil van Dijk."
- Hook: Points out Virgil van Dijk positioned unexpectedly high up the pitch just outside the Arsenal box, requesting cover.
- Promise: Explains how Arsenal tactically baited Liverpool's aggressive pressing system and isolated Van Dijk.
- Final line: "...is this one examining the complete tactical evolution of Mikel Arteta's Arsenal tactics."
- CTA: Spoken and visual recommendation prompting viewers to click the recommended next video examining Mikel Arteta's tactics.
- Story stages: setup, development, evidence, escalation, evidence, escalation, payoff, cta, setup, setup, escalation, development, evidence, payoff, ending, cta
- Music: Low ambient synth drone.; Rhythmic modern beat enters under commentary.; Consistent rhythmic electronic beat with bassline.
- SFX examples: 0s: Subtle whoosh transitions on graphic overlays.; 10s: Electronic UI blips during tactical graphic.; 56s: Subtle swoosh on telestration arrow pop-ups.; 106s: UI click sound on mobile screen graphic appearance.; 150s: Swoosh effects on tactical board graphic transitions.; 169s: Subtle UI whoosh when phone pop-up appears.
