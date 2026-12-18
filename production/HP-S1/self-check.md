# HP-S1 revision 2: producer self-check

This is a producer self-check. It is not a score and not an acceptance decision. The independent reviewer scores the video. Nothing is published.

Run: 50168046981 (workflow hp-s1.yml, code commit 9eaa7868). Review r1 (REVISE, 76.6/100) and its history are kept in `production/reviews/HP-S1-r1/` and `production/HP-S1/r1/`.

## What changed, by review route

- Editing rhythm: events cut from 44 to 23, one pill on screen at a time (no stacked pills), and a timed pill change inside every stretch longer than 2 s. The plan events have a median gap of 1.28 s and a longest gap of 2.88 s; the 5.5-8 s and 13-17 s stretches now carry a new thing about every 1.5-2.5 s.
- Visual quality: one 30 m Landsat WELD source from NASA GIBS for both the wide and the close layers, so there is no colour seam between them. It is graded darker and higher contrast. The olive Minnesota fill is removed (outline only).
- Audio: voice rate +18% (r1 +28%), 113 words (r1 120). Measured 207.2 wpm by ASR on the final audio, inside the reference range 198-234. Duration 32.7 s.
- Script: spoken numbers are 1818, 49th and 149 (r1 had 5). measure.py counts 2 because its regex does not match "49th". 1783, 125 sq mi, 2020 and 1755 are on screen only.
- Ending: the punchline at about 29.1 s now has a payoff visual: Canada tinted flat red, a yellow route with an arrow through Manitoba, and a camera push. The last beat starts at about 93 % of runtime.
- Caption: the overlap of the word "far north" with the river line is gone in the final mp4 (checked at about 13 s).
- Thumbnail: rebuilt from a frame of the CI mp4 at 25.28 s, tight on the Angle with the 149 dots, caption "Only 149" at about 0.665 of the height.

## Gates

All technical gates pass on run 50168046981 (see `gates.json`). A pass on gates is not replication acceptance.

## Remaining differences and open items (not hidden)

- Hook: the opening is a concrete oddity with a teased cause. The reference opens on belief then contradiction. This departure was disclosed after r0 and is unchanged.
- Sentences are shorter than the reference, and the sign-off is 5 words against 12.
- Voice is synthetic (edge-tts, en-US-AndrewNeural) from an unofficial Microsoft endpoint. Its terms are not a licence grant. This is an open risk for the owner.
- Audio quality is NOT tested. The voice, the 23 synthesised effects and the bed were not listened to by the producer. A human must listen.
- Loudness is mastered to -14 LUFS because the gate requires it. The references measure -17 to -20 LUFS. This conflict is an open owner decision recorded in FORMULA.md. It is not decided here.
- Imagery is an annual Landsat WELD composite dated 2000 (the layer covers only 1983-85, 1988-90 and 1998-2000). It can show composite seams and does not show the present day. Credit is on screen in the last second and in the description.
- The 1755 oval, the resident dots and the road route are illustrative and labelled as such on screen.
- OpenFilm printed SVG path warnings during render (one line in render.txt). They were not root-caused.
- Cut detection is not applicable: the camera is continuous on one map, so no cuts are detected.
- The plan still has three event gaps between 2.7 and 2.9 s. Each is covered by a pill change, but the reviewer may judge them too long.
- The reference punchline is flat-colour contrast. The payoff here is similar in kind (flat red Canada, yellow arrow) but is an interpretation, not a copy.
