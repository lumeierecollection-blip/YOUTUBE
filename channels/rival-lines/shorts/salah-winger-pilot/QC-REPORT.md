# QC report: Salah winger pilot (render run 51703113677)

Reviewed by Claude on 2026-12-25 from the rendered MP4s themselves: 1 fps contact sheets, the first 3 seconds at 4 fps, full-size
frames at every scene, head crops at 4 fps for A and B, and the automatic checks in `tools/qa.sh`. Nothing was passed on a successful
render alone. Outputs are sealed on branch `rl-salah-pilot-data` under `render-51703113677/` (owner's key).

## Automatic checks (all three)

| Check | A | B | C |
|---|---|---|---|
| Duration (≤ 35 s) | 33.43 s | 33.43 s | 33.43 s |
| Size | 1080x1920 | 1080x1920 | 1080x1920 |
| Audio stream | yes | yes | yes |
| Decoded audio hash (identical = same narration, music, SFX and timing) | a3232f976a01111b | a3232f976a01111b | a3232f976a01111b |
| Black segments | 0 | 0 | 0 |
| Integrated loudness | −20.9 LUFS | −20.9 LUFS | −20.9 LUFS |

## Brief's QA list

| Item | Result |
|---|---|
| Narration and timing identical | Pass: one narration file and one timeline drive all three; audio hashes match. |
| Motion graphics present and meaningful | Pass: count-ups, comparison bars, Golden Boot drop-ins, ranking card, split-screen face-off, evidence card with a season timeline, assist bars with avatars, title dots, verdict cards, closing question. Something changes about once a second; no random zooms. |
| Characters and graphics interact | Pass: players turn toward the number or rival the narration points at (A and B act; C leans), and layouts reorganise around them. |
| Likeness | C: strong (real photos). A: strong, stylised. B: good at rest, painterly; jersey lettering smears. |
| A not childish | Pass: semi-realistic editorial poster style, no cartoon proportions. It is a stylised photo, not drawn art. |
| B not stiff | Partial: head turns, blinks, smiles and breathing are visible but small. Bigger turns tear at the hair edge, so the range is held back. |
| C professional | Pass: clean cut-outs, consistent edges. |
| Captions, spelling, safe margins | Pass after fixes: every caption is one line inside x 60–1020; graphics inside y 150–1290; nothing important in the Shorts title or button zones. |
| Audio sync | Pass: captions and graphic cues are computed from word start times; checked on frames at "193", "Salah's 32" and "13 titles". |
| First 3 seconds | Pass: Salah is on screen from frame 0, "193" lands at 1.5 s, the debate band at 3.6 s. |
| Stats verified | Pass: every number traces to `research/stats.json` (Premier League official stats, fetched 2026-12-25, plus cited news pages). |
| 1080x1920, ≤ 35 s, no black frames or glitches | Pass. |

## Problems found and fixed

First render (run 51700963075) failed review on four points, all fixed in run 51703113677:

1. Hook band: "THE DEBATE" was clipped on the left and "GREATEST PL WINGER?" wrapped out of its band. Resized and kept to one line.
2. Closing caption "GREATEST PREMIER LEAGUE" ran off the right edge. Captions now shrink to fit on one line.
3. Peak scene: Ronaldo was cut by the right edge. Both players moved inward and slightly smaller.
4. A and B credit line wrapped to two lines and touched the verdict cards. Shortened to one line.
5. Frame 0 showed an empty stage while Salah slid in. He is now on screen from the first frame.

## Known limits (not fixed, reported)

- Ronaldo's only licensed United-era photo is a side profile: no face landmarks were found, so he does not blink or change
  expression in A or B.
- Salah's licensed photo is 1050x700, so his figure is upscaled and slightly soft at hero size.
- A's head tilt is a cut-out rotation of one layer, not a depth turn; B's turns are kept under about 12 degrees to avoid tearing.
  The reference sheets show each rig's full range, including the tearing.
