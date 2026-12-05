# Moon motion reconstruction (Gate B)

The Last Clause · reference channel Moon (`@Moon-Real`, `UCmFeOdJI3IXgTBDzqBLD8qg`) · written 2026-12-05.

This document records how six short sequences from Moon videos move, frame by frame, so that The Last Clause can build its own original motion system. It records mechanisms and measurements. It does not copy Moon wording, footage, artwork or layouts into this repository, and no frame, sheet or MP4 from Moon is committed.

## How to read this document

### Reference format

| Item | Value |
|---|---|
| Long-form downloads | AV1, 640x360 at 25 fps (`1exiUZncNnA`, `GAIcet1mQwg`, `cHdp4iGjVUs`, `uvNkdAggUGU`), 29.97 fps (`v231U-YxDG8`, `xtBtTDcPuRk`) or 30 fps (most others) |
| Exception | `t7STD2ESmWg` is 854x480 at 30 fps |
| Shorts downloads | H.264, 144x256 at 30 fps (`EIXzsd8-0Yw` 38.9 s, `JGlIqICrJLM` 39.9 s, `cX2JONW77hE` 39.5 s, `xdvMK9gGI5E` 94.6 s) |
| Consequence | At 360p, fine type is not readable. Positions are good to roughly 3 px (about 0.5 percent of frame width) and time to one sheet step (0.12 to 0.4 s) unless a row says "frame-measured". |
| Wordmark | A small "MOON" mark sits top right on the 2026 videos. It never moves. |

### Timestamps

All times below are true video time. The contact sheets stamped each frame with a label that read 3.0 s later than the seek time (drawtext `%{pts}` combined with `-copyts` after `-ss`). I confirmed the offset directly on one file only: on `0fC1uf1vYuA` a frame extracted at `-ss 100.0` is the "age of decadence" title card, which the sheet labelled 103.0. The same pattern appeared on the other sheets, but I did not verify each file separately, so the other five timestamps carry that extra uncertainty. The two frame-exact measurements (the highlight in S2 and the red route in S3) were taken with direct frame extraction, not from sheets.

### What each field means

- Confidence **high** means measured from pixels frame by frame.
- Confidence **medium** means read from a sheet at 0.12 to 0.4 s spacing, or from RMS numbers.
- **UNKNOWN** means the video does not reveal it. In particular no easing curve is claimed unless a measured positional series supports it, and layer structure is inferred from what moves independently, not from any source file.
- Sound rows are RMS levels per 100 ms measured with ffmpeg. **Nothing was listened to.** A level change shows that sound happens at that time. It does not show what the sound is.

## Sequence S1. Counter build over a wordmark

| Field | Detail |
|---|---|
| Reference | `GAIcet1mQwg`, 25 fps |
| Timestamps | about 19.0 to 22.0 s (3.0 s) |
| Purpose | Make an abstract amount of money feel enormous by multiplying one object into a field, then reading the figure |
| Initial composition | Company wordmark centred near the top over a black dust and scratch texture. A light outline separates it from the dark ground. |
| Final composition | Wordmark smaller and lower. Below it a curved line of white digits, grouped in threes, runs off the right edge. |
| Layers (inferred) | 1 dust texture, 2 tiled banknote pattern, 3 wordmark, 4 number line |
| Movement | A small stack of banknotes drops in at about 19.24 s and scales up through 19.5 s with a slight rotation. It holds with only grain moving until about 20.2 s. At about 20.32 s the one stack becomes a 3x2 grid. At about 20.56 s the grid becomes a full-frame tiled pattern. The wordmark shrinks to about 0.62 scale and sinks about 30 px (y from about 80 to about 114) between about 20.4 and 21.2 s. The digit line slides in from the lower left from about 20.68 s along an arc that flattens by about 21.16 s, and the text ends cropped at the right edge. |
| Easing | The wordmark move decelerates (the per-step displacement shrinks across the sheet). The stack scale, the grid change and the digit slide are **UNKNOWN**. The grid to tile change reads as a hard multiplication, not an eased move. |
| Opacity | Not separately measured. |
| Masking | None seen. |
| Lighting | None seen beyond the wordmark outline. |
| Typography | Heavy serif-style wordmark, thin sans digits with commas. Digit string cropped by the frame edge on purpose. |
| Transition | Object multiplication inside one scene, no cut. |
| Sound (RMS, 100 ms) | A rise from about -23.7 to about -12 dB at about 18.6 s, level -10 to -20 dB afterwards, short dips near 19.9 and 20.4 s, a sustained plateau near -11 dB from 21.0 to 21.5 s (during the digit build), then a decay to about -22 dB by 22.1 to 22.3 s. SFX identity **UNKNOWN**. |
| Confidence | Sequence order and approximate timing medium. Easing UNKNOWN. |

What to take from it: an amount becomes real when one object multiplies into a field and then a figure is read against it, with the label resizing to make room.

## Sequence S2. Highlighter on a document page

| Field | Detail |
|---|---|
| Reference | `0fC1uf1vYuA`, 30 fps |
| Timestamps | true 100.0 to 111 s; highlight measured from 101.6 to 108.4 s |
| Purpose | Show the reader exactly where in a document the claim sits, at reading pace |
| Initial composition | A red chart title on a dark grid (100.0 s), then black for about 1.2 s (about 100.2 to 101.4 s). |
| Final composition | A white book page. The target paragraph is black text with a translucent yellow highlight over it. All other text is greyed. |
| Layers (inferred) | 1 white page with greyed text, 2 sharp black target paragraph, 3 yellow highlight, 4 Moon mark. The page is wider than the frame, with a grey strip at the right edge. |
| Movement | Fade up from black to full white between about 101.6 and 101.8 s. A push-in follows for about 1.0 s. After that a slow drift continues: the highlight span widens from 266 to 283 px (about 6 percent) between 102.1 and about 107 s, and the left edge moves from 193 to 184 px over about 5.8 s. Highlight sweep line 1 (17 px high, y 138 to 155) is below. Line 2 (y 158 to 175) starts about 104.3 s and runs from x 175 to 461 by about 106.1 s. Line 3 (y 180 to 197) starts about 106.0 s, reaches x 251 by 106.8 s, pauses to about 107.2 s, and reaches x 355 by 107.9 s. Line 4 starts about 108.7 s. Gaps between lines are 0.1 to 0.4 s. |
| Easing | The line-1 sweep is not linear: slow start, a surge mid-line, then deceleration. The pause in line 3 shows it is paced to the narration, not run by a timer. The curve itself is measured below, but its mathematical form is not claimed. |
| Opacity | Non-target page text about 0.3 to 0.4 visually (estimated from the frames, not measured). |
| Masking | The highlight is a rectangle whose right edge advances. The text stays black on top, so it behaves like a multiply or marker layer. |
| Lighting | None. |
| Typography | Book-page serif, black on white. The Last Clause must use its own typeface and page images. |
| Transition | Fade from black, fade out. |
| Sound | Not measured for this sequence. |
| Confidence | **High** for the highlight geometry and timing. Medium for the push-in and opacity. |

Measured right edge of the line-1 highlight (frame-extracted, yellow mask R>215, G>185, B<150, R-B>80):

| t (s) | right edge x (px) |
|---|---|
| 102.1 | about 253 |
| 102.5 | 271 |
| 102.7 | 303 |
| 102.9 | 369 |
| 103.0 | 389 |
| 103.1 to 103.4 | 403 to 439 |
| 103.6 | 449 |
| 103.9 | 459 |
| 104.2 | 461 |

Peak speed is about 100 px per 0.1 s around 102.8 to 103.0 s, against about 20 px per 0.1 s at the start and the end. Yellow pixel area grows from about 5 px to about 16,000 px by about 108.4 s.

What to take from it: the highlight is a reading-paced wipe over the real document, not a fixed-speed bar. For The Last Clause the wipe should be keyed to word timings from the narration, which the repository already produces for captions.

## Sequence S3. Map route with icons and a glow

| Field | Detail |
|---|---|
| Reference | `v231U-YxDG8`, 29.97 fps |
| Timestamps | true about 62 to 79 s; red route frame-measured 66.6 to 69.8 s |
| Purpose | Turn a chain of named parties into a path the viewer can follow |
| Initial composition | A close-up of a sticky note on a hand (62.0 to 63.6 s). |
| Final composition | A dark map with small labels, a lit icon at the start of the route, a lit icon at the end, and thin rings radiating from one icon. |
| Layers (inferred) | 1 dark map, 2 faint building silhouette, 3 route lines (white, then red with a halo), 4 icons that go from dim to lit, 5 labels, 6 ripple rings, 7 vignette, 8 Moon mark |
| Movement | Hard cut at about 64.0 s to the map. The camera drifts, so the first dot rises and moves right over about 4 s. A thin white line draws from the dot to the first icon between about 65.2 and 66.4 s, and the icon goes dim to lit by about 66.4 s. At about 67.0 s a red line appears with a glow and a branch to the left, ending at a second icon (dim at about 68.0 s, lit by about 68.4 s). The camera zooms in from about 66.8 to 69.2 s (the top label clips off the frame at 69.2 s) and eases back out from about 69.6 to 71.2 s. The top label changes text at about 70.4 s. Between about 72.4 and 76.4 s five thin white rings radiate from the first icon over about 4 s, while the camera drifts left and the second icon leaves the frame. About 78.4 s: cut or wipe to the next scene. |
| Easing | UNKNOWN for the camera and the icons. The red route's frame-measured geometry is below. |
| Opacity | Icons dim to lit. No other opacity measured. |
| Masking | The line draw behaves as a draw-on along a path. Whether it is a stroke dash or a mask is **UNKNOWN**. |
| Lighting | Red route has an outer halo. The second icon later sits on a red radial glow disc (see S5). |
| Typography | Small monospace map label, bold sans icon label. |
| Transition | Hard cut into the sequence. Camera moves carry the continuity inside it. |
| Sound | Not measured for this sequence. |
| Confidence | Medium for the order and timing. High for the red-route geometry. |

Red route frame measurement (pixels with R>150, G<90, B<90, 640x360, 29.97 fps), sampled every other frame, left edge to right edge and top to bottom of the red mask:

| t (s) | red pixels | x range | y range |
|---|---|---|---|
| 67.00 | 139 | 290 to 465 | 115 to 185 |
| 67.20 | 210 | 189 to 470 | 111 to 178 |
| 67.60 | 233 | 185 to 488 | 100 to 171 |
| 68.00 | 423 | 196 to 518 | 77 to 161 |
| 68.40 | 568 | 216 to 567 | 50 to 141 |
| 68.80 | 603 | 232 to 595 | 36 to 127 |
| 69.00 | 600 | 233 to 592 | 37 to 127 |
| 69.40 | 480 | 216 to 545 | 58 to 138 |
| 69.80 | 416 | 192 to 485 | 89 to 159 |

No red pixels before about 66.93 s, so the route appears at one frame (about 67.0 s), not as a fade, in this mask. The mask also picks up some glow and icon pixels, so the count is a size trend and not a line length. The route bounding box climbs about 1.6 px per frame in y during the zoom-in (from y 115 at 67.0 s to y 36 at 68.8 s), stays almost still from 68.7 to 69.1 s (the apex of the zoom), then moves back at about the same rate. The up and back pattern is symmetric, which fits an ease-in-out camera move. This is a fit to the data. The exact curve is not claimed.

What to take from it: the route is drawn after the viewer has seen the first icon, the camera zooms while the route draws, and one extra effect (rings) is held back until the camera is quiet.

## Sequence S4. Typed email between two prop shots

| Field | Detail |
|---|---|
| Reference | `v231U-YxDG8`, 29.97 fps |
| Timestamps | true about 2.0 to 12.5 s |
| Purpose | Make a redacted written source feel like a found document |
| Initial composition | A faceless white mannequin at a desk with an old monitor (2.0 to 2.3 s). |
| Final composition | A black room with one small green light (10.1 to 12.5 s). |
| Layers (inferred) | 1 photographed or rendered prop, 2 document image in perspective, 3 black redaction bars, 4 typed line with caret, 5 Moon mark |
| Movement | Hard cut at about 2.6 s to a classified-style document shot as a 3D prop, with a rack focus (blur resolving from about 2.6 to about 3.8 s) and a slow dolly. Hard cut at about 4.4 s to an email on a screen photographed in perspective (a tilted plane). One sentence types character by character with a caret from about 4.4 to about 9.5 s while the camera pushes slowly. Fade to dark at about 9.8 s. |
| Easing | UNKNOWN. The typing rate is steady by eye; not fitted. |
| Opacity | Fade to black only at the end. |
| Masking | Black bars over names are static. |
| Lighting | The prop shot uses depth of field. Green LED in the final room. |
| Typography | System-style type in the email, typed with a caret. |
| Transition | Hard cuts when content changes. Fade only into black. |
| Sound | Not measured. |
| Confidence | Medium. |

What to take from it: cut on content change, keep the camera moving inside each shot, and use the typed line only where a real sentence from a source is being quoted.

## Sequence S5. Diagram reveal, typed year, rising document

| Field | Detail |
|---|---|
| Reference | `v231U-YxDG8`, 29.97 fps |
| Timestamps | true about 82.0 to 89.5 s |
| Purpose | Move from structure (who connects to whom) to date and document |
| Initial composition | A diagram of one named party, one box and a three-node tree of person icons with folders (82.0 s). |
| Final composition | A white page fills the frame, pushed in so one line of text fills it (about 89 s). |
| Layers (inferred) | 1 diagram, 2 map with the red route and glow disc (84.2 to 85.4 s), 3 dimmed handheld footage (from 85.6 s), 4 typed year, 5 rising page |
| Movement | The diagram is revealed by a camera tilt up, so it slides down through the frame (82.0 to 84.0 s). From 84.2 to 85.4 s the map is back: the red route from S3 reappears, now with a red radial glow disc behind the second icon. At 85.6 s a hard cut to footage dimmed to about 25 to 30 percent. A bold slab-serif year types in digit by digit at about 0.2 s per digit ("1" about 85.8 s, two digits about 86.0 s, three about 86.2 s, four about 86.6 s). It holds to about 88.0 s. At about 88.0 s a white page rises from the bottom edge: about a quarter of the frame high at 88.2 s, about half at 88.4 to 88.6 s, and so on. The year greys as the page rises. About 89.0 s: the camera pushes into the page by about 2.5x. |
| Easing | UNKNOWN. |
| Opacity | Footage about 25 to 30 percent behind the year. Year greys while the page rises. |
| Masking | The page rise is a bottom-up reveal. |
| Lighting | Red glow disc. |
| Typography | Slab-serif typewriter figures, cream on dark. |
| Transition | The route returning to the map is a continuity device: the same object appears in a later scene. Page rise is a designed reveal. |
| Sound (RMS, 100 ms, true 85.0 to 89.4 s) | A dip to about -41 dB at 85.6 s (near silence at the cut), -19 to -21 dB while the digits type (86.1 to 87.0 s), -37 and -35 dB around 87.5 s and 88.3 and 88.7 s, rising to about -17 dB at 89.0 s. Identity of the sound **UNKNOWN**. |
| Confidence | Medium. |

What to take from it: a recurring object (the route) returns later to link scenes, and silence at a cut plus a sound at the reveal makes the reveal land.

## Sequence S6. Warning glitch and tile cluster

| Field | Detail |
|---|---|
| Reference | `t7STD2ESmWg`, 854x480, 30 fps |
| Timestamps | true about 95.6 to 105.5 s |
| Purpose | Mark a chapter change with a warning, then introduce a new subject |
| Initial composition | Crane and silhouette footage fading toward dark (95.6 to 96.5 s). |
| Final composition | Three glowing tile cards on a dark starfield that blur out, with large type fading up behind them. |
| Layers (inferred) | 1 footage, 2 glitch overlay (colour flash, RGB split, slice displacement, bands), 3 pixel-font warning word, 4 tile cards with glow, 5 starfield, 6 chapter type |
| Movement | Glitch burst about 96.8 to 97.7 s: a yellow flash, horizontally displaced slices with colour split, green and purple bands. At 97.7 s the pixel-font warning appears doubled and vertically offset, settles by about 98.0 s, then jitters with scan bars and a horizontal tear until about 100.4 s (about 3.5 s in all). At about 100.7 s it glitch-slices out. At about 101.0 s a crossfade into the tile trio. From about 102 to 104.6 s the tiles slowly shrink. From 104.6 to 105.5 s they blur out and the chapter type fades up behind them at about 105.5 s. |
| Easing | UNKNOWN. |
| Opacity | Crossfade from warning to tiles; tile blur-out. |
| Masking | Glitch slices are horizontal bands. |
| Lighting | Neon-purple glow on the tiles. |
| Typography | Pixel font for the warning, large sans for the chapter word. |
| Transition | Glitch-out, then a crossfade, then blur-out. |
| Sound (RMS, true 95.5 to 106.4 s) | About -25 and -26 dB at 96.5 to 96.6 s, a jump to -8.5 and -7.6 dB at 96.8 to 96.9 s (the burst), -20 to -21 dB at 100.3 to 100.6 s, back to -8 and -10 dB at 100.7 to 101.2 s (the glitch-out and the tile entry), then a steady -21 to -23 dB from 104.4 s. The glitch events are sound-accented. Identity **UNKNOWN**. |
| Confidence | Medium. |

What to take from it, with a warning: this is a style specific to a technology subject. The Last Clause covers court and regulator documents, so a glitch warning would be a style mismatch there. The transferable part is that a transition is paired with a sound hit and that a chapter break is a different visual regime from the body.

## What the six sequences share

1. Every move has a job: an object multiplies to show scale, a highlight tracks the reading, a route draws between two named things, a year types to fix a date.
2. A camera exists inside the picture. Zooms, drifts and tilts happen during a shot, not only at cuts.
3. One new thing at a time. In S3 the rings wait until the route and the zoom are finished.
4. Recurring objects carry across scenes (the route and the glow disc in S3 and S5).
5. Cuts are hard when content changes. Fades are used into and out of black.
6. Sound events sit on the visual events (S1, S5, S6). Silence is used as a beat (S5).

## What this reconstruction does not establish

- No exact easing curve for any move except what the S2 series and the S3 bounding box show, and those are measured positions, not fitted functions.
- No layer structure beyond what visibly moves independently.
- No sound identity. A listening pass was not done and I cannot do one.
- Six sequences from four videos is a sample, not the whole channel. Shorts at 144x256 were not frame-extracted in this gate.
- The BlackRock map and crown drop, the Shorts and the 2026 videos were not decoded here. If the owner wants those as references, they are a next step.
- The three Moon downloads and all sheets live in a scratch folder outside the repository and are not committed.

## Use in the next gate

`MOTION-GRAPHICS-ARCHITECTURE.md` should offer these as original building blocks, each built from our own assets: a reading-paced highlight keyed to narration word times, a camera that moves inside a shot, a route that draws between two icons with a glow, a typed figure with a caret, a bottom-up document rise, an object-multiplication scale beat, a hard-cut-on-content rule with fades only into black, and a sound hit placed on each reveal. Each of these will be tested in a rendered scene before it counts as a reusable component.
