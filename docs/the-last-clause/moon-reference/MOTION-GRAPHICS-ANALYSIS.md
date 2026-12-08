# Moon: motion graphics analysis

Method: a dense 6 fps pass (about 0.17 s resolution) over one section of the Degeneracy video (`0fC1uf1vYuA`, 98.0 to 105.0 s), plus an earlier dense pass over TikTok (`t7STD2ESmWg`, 60 to 80 s), plus single frames elsewhere. Easing curves and exact durations cannot be read from 6 fps frames, so they are **estimates** and are labelled. The channel's actual software is UNKNOWN.

## Measured sequence: chapter title then document (Degeneracy, 98.0 to 105.0 s)

| Time | Element | Observed behaviour | Label |
|---|---|---|---|
| 98.0 | Chart (cycle graph, red stage marker) | Already on screen, dark grid ground, slow sideways drift | OBSERVED |
| 98.2 to 99.0 | Title "THE AGE OF DECADENCE" in heavy red | Appears one word at a time ("THE", "THE AGE", "THE AGE OF") with red glitch on each step, then second line "DECADENCE" appears glitched and settles | OBSERVED; whole type-on about 1 s (MEASURED to the nearest frame) |
| 99.0 to 100.2 | Title | Holds fully formed on the chart, about 1.2 s | MEASURED |
| 100.2 to 101.5 | Whole frame | Near-black frame with only the "MOON" mark, about 1.3 s | MEASURED (frames at 6 fps) |
| 101.5 | Document page | Cuts in as a grey book page, brightens to white paper as it scrolls | OBSERVED |
| 102 to 105 | Yellow highlight | Marker on the sentence "Decadence is a moral and spiritual disease" is present and stays; a second pass extends it along following lines as the page drifts slowly upward | OBSERVED; sweep rate UNKNOWN |

## Motion spec table: reconstructed device library

Rows below mix MEASURED values (where marked) and design choices for The Last Clause. "Easing" and "Sound" are not observable and so are our own specification, not Moon's.

| Element | Start | End | Initial | Final | Easing | Duration | Sound |
|---|---|---|---|---|---|---|---|
| Chapter title, word-by-word type-on | chapter boundary | held | each word at 0 opacity | full opacity | step (per word) with 2-frame glitch jitter | 1.0 s (measured at Moon); ours 0.8 s | soft key tick per word (ours, spec only) |
| Title hold | after type-on | before exit | full | full | none | 1.2 s (measured) | quiet bed |
| Fade through black | end of title | start of document | title | black | linear | about 1.3 s of black (measured) | room-tone dip (ours) |
| Document cut-in | black | page | none | page at 100 percent | cut, then slow brightness lift | cut + 0.5 s | page-turn foley (ours, licensed) |
| Marker highlight draw | page settled | sentence covered | highlight width 0 | width of sentence | ease-out (design) | 0.6 to 0.9 s (ours) | marker-pen swipe (ours) |
| Document drift | page appear | page exit | scale 1.00 | scale 1.04 | linear (design) | length of the shot | none |
| Label pop (name tag on subject) | subject first seen | 2 s later | scale 0.85, opacity 0 | scale 1, opacity 1 | back-out (design) | 0.2 s in, 0.15 s out | tiny pop (ours) |
| Counter ticker | number scene start | number reached | 0 | target | ease-out cubic (design) | 1.2 s | rising pitch tick |
| Node-and-route draw | map shown | route complete | stroke length 0 | full | ease-in-out | 1.5 s per leg (ours) | rising whoosh per leg |
| Active list item enlarge | item reached | next item | item at 100 percent, others dim | item at 130 percent, red tint | ease-in-out | 0.3 s | soft thud |
| "You are here" marker | chapter intro | held | none | pin at stage | back-out | 0.4 s | none |

## Reusable motion library for The Last Clause

Eight reusable modules, each built on the existing Remotion renderer and the court-and-spotlight theme (colour from config, SCR-13): `TypeOnTitle`, `PageCrop` with `Highlight` (already present in `lastclause.jsx`), `Call` pull-quote (present), `StatusChip` (present), `Counter`, `RouteMap`, `LedgerList` (active-item enlarge), `Timeline`. Items marked present exist in the Shorts composition; the others are added where a storyboard needs them and are listed in each package's scene plan.

## Defects to avoid (OBSERVED at Moon)

- A full-frame near-black gap of over a second between a title card and the next scene can read as a stall (OBSERVED once, not measured elsewhere).
- Source label bugs overlapping lower-thirds on clip footage (CIA and Rogan frames).

## Limits

Sub-frame timing, easing curves, particle and glow parameters, and sound sync were not measured. The `MOTION-GRAPHICS-ANALYSIS` values marked "ours" are design targets to be verified on our own rendered frames, not claims about Moon.
