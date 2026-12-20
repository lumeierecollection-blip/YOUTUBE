# Doom Short v2 review (court-and-spotlight-hybrid-v2)

Render: GitHub run 50684315233, source commit 545f833 on `claude/doom-short-v2`. Output is on the branch
`claude/doom-short-v2-renders` under `render/50684315233-545f833/` (MP4, contact sheet, reports, photo manifest).
v1 (`court-and-spotlight-hybrid`, branch `claude/new-reference-production`) is untouched. Nothing is uploaded,
published or merged.

## What changed from v1
- Rule applied: every person, character, company, film and event lands on screen at the word that names it.
  The beat for each is read from the Kokoro word timings (`reports/word-beats.json`).
- Hook: Marvel Studios logo on "Marvel's", empty frames on "villain", Doom on "Doctor Doom", Kang (Jonathan Majors,
  labelled as the actor cast as Kang) beside Doom on "Kang", with THE PLAN / NOT THE PLAN tags.
- The Kang Dynasty logo, the Quantumania logo over a Quantumania-event photo, Majors' case timeline (arrest March 2023,
  verdict 18 Dec 2023) with guilty / acquitted cards, Marvel Studios mark and a severed link on "dropped", Hall H at
  Comic-Con 2024 with Downey "as" Doom and the Avengers: Doomsday logo, Feige with his Variety quote, and a
  Doom-underway bar drawn back past the firing on the same timeline, then the accelerated stretch.
- No photograph is reused. Eleven real cut-outs (v1: four). All 21 sound cues are licensed recordings (v1: 8 of 15).
- Narration keeps Feige's two points apart: Doom was underway before Majors was fired; the firing sped things up.

## Measured
27.47 s, 1080x1920, -17.98 LUFS, -3.88 dBTP, 0 near-static samples. Claim gate: all 16 phrases found in freshly
fetched sources (Wikipedia x3, Variety 18 Nov 2026).

## Known limits
- Narration variant 2 ran: the longer scripts with "mixed reviews" and "revealed as Doctor Doom" ran 32 s in Kokoro,
  over the 28.6 s limit. So the MIXED REVIEWS strip is not shown (it is only drawn when the words are said), but its
  paper sound cue at 7.48 s still plays.
- 14 of 21 sound onsets are within 40 ms of their visual; one paper cue (2.24 s) is 380 ms late. No one has listened.
- No licensed photo of the Kang character exists on Commons; Kang is shown as Majors with a label. Doom images are
  fan cosplay photos, labelled as cosplay. Downey and Feige photos are file photos, not from the 2024 panel or the
  2026 interview.
- Logos are Commons files (public domain text logos; the Kang Dynasty logo is a CC BY-SA recreation); trademark
  rights still apply.
- `docs.mjs` in the v2 folder is still the v1 packaging text and has not been rewritten.
