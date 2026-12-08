# Moon motion sequence study (Production Reset, Step 2)

Date: 2026-12-05. Source files: the Moon videos downloaded at 360p into the session scratchpad (not committed). Method and limits come first, because they decide how far any claim below can be trusted.

## What "watching" meant here

I cannot play a video. I decoded each sequence to still frames at a fixed rate with ffmpeg and read the frames in order, with the timestamp burned in. Rates used: 10 frames per second (0.1 s steps) for the sequences where an object moves in under a second, 2 frames per second for holds and slower moves. At 10 fps a motion that takes 0.3 s shows up as three frames, so I can say when it starts and ends to about 0.1 s and can describe its path. I cannot read easing curves, and every distance below is an estimate from a 360p frame (stated as a share of frame width or height). I did not listen to any of the audio. Nothing here is a real-time playback judgement.

Coverage, stated plainly: six sequences from five videos were read densely. The other 17 downloaded videos, and all four Shorts, were not read densely in this pass. Cut counts from an automatic scene-change detector (threshold 0.25, first 300 s, counts any large visual change, not only cuts) are in section 7 and are the only measurement for those videos.

## Sequences

Short names: **TT** = TikTok Is Worse Than You Thought (`t7STD2ESmWg`), **DG** = Why Dying Civilisations Always Turn To Degeneracy (`0fC1uf1vYuA`), **BR** = BlackRock: The Most Evil Business In The World (`GAIcet1mQwg`), **DC** = Discord: The Most Evil Business In The World (`uvNkdAggUGU`), **DB** = Dubai Is Everything Wrong With Society (`qJqqw1S8nHI`).

Reference clips are third-party material. They are studied for how they move, never reused.

### S1. DC 0.0 to 8.0 s: a title that builds its own world (explainer opening)

Read at 10 fps from 0.0 to 1.5 s and 3.0 to 6.1 s, and at 2 fps for the whole 8 s.

| Timestamp | Actual clip | Starting composition | Animated events | Ending composition | Transition |
|---|---|---|---|---|---|
| 0.0 to 0.4 | Designed scene, no footage | Charcoal background with a pink-white grid that is bent (barrel distortion), as if on a curved screen. A small blue logo disc sits upper-centre, about 40 px wide in the 400 px tile (10 percent of width) | Disc grows to about 18 percent of width in 0.4 s. The word "HOW" appears at 0.1 s as tiny, widely spaced letters at the left and tightens its letter spacing as it grows. "DOES" follows at 0.3 s the same way | Disc 18 percent wide above a left-aligned line "HOW DOES" | None; the scene is the first frame |
| 0.4 to 0.8 | Designed | Line "HOW DOES" with a gap to its right | The key word is not typed. Its slot shows scrambled blue glyphs that change every frame for 3 to 4 frames (0.3 s) and resolve to the real word in the accent colour | "HOW DOES DISCORD" with the key word in blue | Scramble resolve |
| 0.8 to 1.5 | Designed, with a photographic cut-out | Logo and line as above | A fan of banknotes grows out from behind the disc: one note peeks at 0.8 s, two at 0.9 s, a full fan of about five at 1.0 s, then it enlarges about 25 percent by 1.2 s. "MAKE MONEY" tracks in at the right of the line from 1.0 to 1.3 s. The whole group drifts down and scales up about 25 percent over the 1.5 s (a push-in), so the text line ends at the bottom edge | Logo, banknote fan and a one-line title cut off by the frame edge | None |
| 1.5 to 3.0 | Designed | The title line fills the bottom of frame | Title slides out; the next card "FREE-TO-USE" starts as wide-spaced letters and tightens to normal spacing in about 0.5 s while the blue "DISCORD" moves to the top | "DISCORD" above "FREE-TO-USE" | Same-object transform |
| 3.0 to 3.5 | Designed | Two desktop computers drawn in a flat cut-out style, joined by a dotted line | The blue word slides up and out of the top (about 0.15 of frame height in 0.5 s). The dotted line shuffles sideways (marching dots) throughout. The view tilts up: everything moves up about 10 percent of frame height | Computers, dotted link and heading in the top half | Vertical camera move |
| 3.5 to 4.5 | Designed | As above | A timeline appears at the bottom. A short vertical post rises from the bottom edge at 3.6 s. The label "2015" tumbles in beside it: digits start rotated about 45 degrees, spin and settle upright by 4.4 s with a small overshoot. A horizontal bar draws rightwards from the post from 4.0 to 4.6 s | A timeline bar with the year 2015 under the computer diagram | None |
| 4.4 to 6.1 | Designed, with embedded footage windows | Timeline in view | The world pans left along the bar. A small blue-tinted video window (about a quarter of frame width) enters from the right at 4.4 s, and the next year tick and label "2016" enter with it. Peak speed is at about 5.4 to 5.6 s: the grid, labels and windows all smear horizontally (motion blur); the labels read "2016", then blur, then "2020" at 5.8 s as the pan decelerates. A new window holds from 5.8 to 6.1 s | Year "2020" under a video window | Continuous pan with motion blur |
| 6.1 to 7.0 | Embedded footage | Window of banknotes at the right, about one third of frame width | The banknote window grows from one third of the frame to full frame by 7.0 s (zoom to fill) | Full-frame banknote close-up | Zoom-to-fill |
| 7.0 to 8.0 | Real footage (hundred-dollar notes, macro) | Full frame | Footage plays with a slow drift | Notes in close-up | None |

Measured by eye: one camera move for 4.4 to 6.1 s, ease-in-out with a speed peak around 5.5 s. Every element on screen belongs to the same moving world. A window that arrives in the pan later becomes the next full-frame shot, so the cut is made by the zoom and not by an edit.

### S2. BR 0.0 to 8.0 s: a word as a physical object (symbol opening)

Read at 2 fps for 8 s and at 10 fps for 4.0 to 5.6 s.

| Timestamp | Actual clip | Starting composition | Animated events | Ending composition | Transition |
|---|---|---|---|---|---|
| 0.0 to 0.5 | Designed scene | Dark grey textured background with film dust and scratches that change every frame; no object | None | Empty textured frame | First frame |
| 0.5 to 2.0 | Designed | Empty | The word "BlackRock" in black heavy type with a soft shadow rises into place from the lower third: its centre goes from about 75 percent of frame height at 0.5 s to about 50 percent by 2.0 s, decelerating | Word centred, about 70 percent of frame width | Rise |
| 2.0 to 4.0 | Designed | Word held | Word scales up slowly from about 68 to about 78 percent of frame width (a continuous slow push) while the texture keeps moving | Word larger, centred | None |
| 4.0 to 5.5 | Designed with a rendered planet | Word held | A blurred planet rises from the bottom edge at 4.2 s, sharpens as it rises. By 4.4 s it sits behind the word and the word shrinks and moves up with it (word width 78 to 55 percent in 0.5 s). The planet keeps rising and grows (about 1.3 times between 4.4 and 5.2 s); the word fades behind it by 4.9 s. At 5.2 s the planet starts to leave through the bottom and is gone by 5.5 s | Empty textured frame | Exit through the frame edge |
| 5.5 to 7.5 | Designed cut-out illustration | Empty | A bank building with two cut-out hands appears small at 5.5 s and grows to about 40 percent of frame width by 6.0 s, the hands clenching toward it; the word "BlackRock" re-enters from the top and sits behind it at 6.0 to 7.0 s | Hands grabbing a bank | Pop with scale |
| 7.5 to 8.0 | Designed | Bank | A grid of company logos replaces it (7.5 s) | Logo grid | Hard cut |

### S3. DG 98.0 to 106.0 s: chapter title, black, document with a marker

Read at 2 fps for 8 s (a dense 6 fps pass of 98 to 105 s was done earlier and is in `MOTION-GRAPHICS-ANALYSIS.md`).

| Timestamp | Actual clip | Starting composition | Animated events | Ending composition | Transition |
|---|---|---|---|---|---|
| 98.0 to 99.0 | Designed, over a chart | Dark grid with a white S-shaped curve, stage labels (stage 4, 5, 6) and a red vertical line; a scattering of archive photographs at the lower left; the "MOON" mark top right | Heavy red title types on one word per step: "THE" at 98.0 s, "THE AGE OF" at 98.5 s, two lines "THE AGE OF DECADENCE" by 99.0 s. The earlier study logged a 2 frame red glitch per step | Two-line red title over the chart | Type-on |
| 99.0 to 100.0 | Same | Title held | The title holds for about 1.0 s with no other motion visible at 2 fps | As above | None |
| 100.0 to 101.5 | Black | Black | Title and chart cut to black with only the faint "MOON" mark; black lasts about 1.3 s | Black frame | Cut to black |
| 101.5 to 106.0 | Real document (a book page) | A full white page of printed text, the top of the page fills the frame | The camera pushes in: text height grows from about 10 to about 14 px over 4 s (a push of about 1.35 times). All text outside one paragraph is greyed out; a yellow marker highlight covers "Decadence is a moral and spiritual disease," and then carries on to "resulting from too long a period of wealth" as the line is read. I could not reconcile the marker's start frame at 2 fps (the 102.0 s frame shows the first line already marked, the 102.5 s frame shows only part of it), so the sweep timing is uncertain | One sentence highlighted on a dimmed, enlarged page | Cut from black |

### S4. TT 0.0 to 8.0 s: footage, a glitch cut, footage, a soft-focus cut (footage grammar)

Read at 2 fps for 8 s and at 10 fps for 3.2 to 4.8 s.

| Timestamp | Actual clip | Starting composition | Animated events | Ending composition | Transition |
|---|---|---|---|---|---|
| 0.0 to 3.4 | Real stock footage: a night bridge and city towers | Whole frame is footage, warm lights, handheld drift visible between frames | Footage only | Same | None |
| 3.4 to 3.8 | Real footage into a real news clip | Bridge | The bridge frame is split into thin horizontal strips that slide sideways in opposite directions with red and cyan colour fringes, strongest at 3.5 and 3.6 s. At 3.7 s the incoming news clip shows the same strip tearing (parts of the picture and the name strap offset), which clears by 3.8 s. Total about 0.3 s (three or four frames) | News clip clean | Glitch cut |
| 3.8 to 7.0 | Real news clip (a broadcast headline graphic and a presenter) | Clip full frame | Footage only; the lower-third name changes at 4.3 to 4.6 s inside the source clip | Same | None |
| 7.0 to 7.5 | Real footage into a clock close-up | News clip | At 7.0 s the frame is a soft, defocused grey gradient; at 7.5 s a sharp analogue clock close-up | Clock close-up | Defocus bridge (I could not see whether it is a rack focus or a dissolve through a blurred frame) |

### S5. TT 60.0 to 68.0 s: one camera move that crosses two clips

Read at 2 fps.

| Timestamp | Actual clip | Starting composition | Animated events | Ending composition | Transition |
|---|---|---|---|---|---|
| 60.0 to 63.0 | Real footage (a macro dive through red tissue and cells, probably from a film) | Glowing cell cluster at the centre | The camera flies forward into the cluster, then past large red shapes; the scale of everything grows continuously for 3 s | Close red surface fills frame | None |
| 63.0 to 63.5 | Into a second real clip (a person lying on a floor, filmed from above) | Red surface | The red surface dissolves into the person's face while the red motion is still moving; the two overlap for about 0.5 s | Person, tilted frame | Dissolve under continuing motion |
| 63.5 to 66.5 | Real clip | Person | Footage only, a slow movement of the person | Same | None |
| 66.5 to 67.0 | White | Person | Hard cut to a pure white frame, held for at least 1 s (at 67.0 and 67.5 s) | White frame | Flash to white |

### S6. DB 0.0 to 8.0 s: a quick montage, a title slam, then footage holds

Read at 2 fps.

| Timestamp | Actual clip | Starting composition | Animated events | Ending composition | Transition |
|---|---|---|---|---|---|
| 0.0 to 2.0 | Four different real clips, about 0.5 s each (a crowd, a group of women, a street, a billboard) | Each clip fills the frame with a pale blue-white wash and heavy blur | Each clip changes every 0.5 s. Each frame is soft and smeared, as if a fast zoom blur is applied | Blurred billboard | Fast blurred cuts (whip) |
| 2.0 to 3.5 | Real footage (city aerial) with a designed title | City | A three-dimensional retro-style title ("YOU SHOULD NEVER MOVE TO DUBAI") with an orange-teal gradient on the key word appears at 2.5 s larger than the frame (the key word is cropped at the right) and settles to about 70 percent of frame width by 3.0 s | Title on city | Slam to size |
| 3.5 to 8.0 | Real footage (documentary and vlog clips), changing about every 1 to 1.5 s | Each clip full frame | At 3.5 s the title is a faint ghost over the next clip (fade out). The clips then run with only small camera moves and a thin colour fringe at the edges; the "MOON" mark stays at the top right throughout | Interview clip | Hard cuts |

## Narration sync, measured against the automatic captions

Caption times are word-group starts, accurate to roughly 0.1 to 0.3 s. The visual events come from the frames above.

| Sequence | Spoken | Caption time | Visual event | Frame time | Lead of the picture |
|---|---|---|---|---|---|
| S1 | "How does Discord make money?" | 0.0 | Words tracking in, key word resolved | 0.1 to 0.7 | on the words |
| S1 | "a free-to-use communication app" | 2.2 | "FREE-TO-USE" card forming | 1.5 to 3.0 | begins about 0.7 s early |
| S1 | "in just 6 years" | 4.2 | Year post rising and "2015" tumbling in | 3.6 to 4.4 | about 0.6 s early |
| S1 | "worth over $7 billion" | 6.4 | Banknote window growing to full frame | 6.1 to 7.0 | about 0.3 s early |
| S2 | "quite literally owns the world" | 4.1 | Planet rising behind the word | 4.2 to 4.9 | on the phrase |
| S2 | "most US banks are controlled by" | 4.1 to 6.2 | Bank with grabbing hands | 5.5 to 6.0 | about 0.5 s early |
| S2 | "Black Rock" (second mention) | 6.2 | The word re-enters behind the bank | 6.0 | about 0.2 s early |
| S2 | "owns all the major pharmaceutical" | 8.0 | Logo grid arrives | 7.5 | about 0.5 s early |
| S3 | "Decadence is a moral and spiritual disease" | 101.5 | Document appears, marker on the line | 101.5 | on the first word |
| S3 | "resulting from too long a period of wealth" | 103.4 to 106.0 | Marker extends to that line | about 104 to 105.5 | on the phrase |

The pattern is that a new picture starts 0.2 to 0.7 s before the words that name it, and a held picture changes on the phrase. This is a rule I will build to: a cue that introduces an object leads its word by 0.3 to 0.6 s; a highlight follows the words.

## Findings that the visual plans must respect

1. **Moon's moving picture is real footage, plus designed scenes that move as one world.** S1 and S2 contain no photographic footage until a cut-out or a window arrives. S4, S5 and S6 are almost all footage. There is no Moon sequence in this sample where a still image stands in for a video.
2. **There is almost always a camera.** In S1 the view tilts, pushes and pans; in S2 the word pushes in; in S3 the page pushes in. Objects are not placed on a still plate.
3. **Type is built, not shown.** Letters track in from a wide setting, scramble then resolve, or type one word per step. The key word carries the accent colour and the hierarchy is by size, not by box.
4. **Motion blur is used to carry speed.** Peak-speed frames are blurred in S1 and S6. Slow moves are sharp.
5. **Transitions come from the object.** The planet carries the cut in S2, the zoom-to-fill carries it in S1, the continuing camera move carries it in S5. The only plain transition seen is a glitch strip tear (S4) and a hard cut (S6, S3).
6. **Backgrounds are designed.** A warped grid (S1), grain with dust and scratches (S2), a chart on a grid (S3). None of them are flat colour.

## Not yet done (honest list)

- 17 of the 22 downloaded videos and all four Shorts have not been read densely.
- No easing curve has been measured. Durations are to 0.1 s.
- The audio of every reference is unheard. Sound notes elsewhere in this study come from captions and from the earlier written analysis, not from listening.
- The 360p files limit how well fine type and edge detail can be read.

## Cut counts (automatic, first 300 s, any large change)

TikTok 204 (6.8 per 10 s), Truman Show 133 (4.4), Discord 110 (3.7), BlackRock 98 (3.3), Dubai 71 (2.4), CIA propaganda 67 (2.2), Degeneracy 63 (2.1), 1984 42 (1.4), Porn 35 (1.2), Tesla 33 (1.1), Comedy podcasts 25 (0.8). The detector counts any large frame change, so a fast push or a flash counts as a cut. It tells the cadence, not what changed.
