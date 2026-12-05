# Motion graphics proof of capability (Gate D)

Date: 2026-12-05. Branch `batch/ten-videos-2026-12`, pushed to `preview/court-and-spotlight-lastclause-motion-proof`.

## What was built and rendered

A 33.9 second, 1920x1080, 30 fps landscape sequence on one researched topic: the Sixth Circuit opinion in KalshiEX LLC v. Schuler (Nos. 26-3196/5235, 25 September 2026). The topic, claims K1 to K4 and narration are the ones already fact-checked for the Kalshi Short; only the treatment is new. Every animation is driven by a word-level time in the measured narration (`motion/cues.mjs`), so a move cannot drift from the voice, and every sound effect is placed on the same frame as the move it belongs to (`platform/production/sfx-mix.mjs`).

Two renders were made and inspected:

| Run | Result | Notes |
|---|---|---|
| 47449175078 | Passed QA | First render. Found four defects (below). |
| 47452566164 | Passed QA | Same code with those four fixed. The narration is re-generated on every run, so this one is 33.9 s against 30.4 s for the first; cue frames moved with it, which is the intended behaviour. |

QA numbers for run 47452566164 (measured, from `qa-report.json` and ffmpeg): 1920x1080, 30 fps, h264/aac, mean volume -21.6 dB, integrated loudness -19.0 LUFS, LRA 4.1 LU, true-peak figure -0.3 dBFS, 0 black segments, 0 frozen segments, the only silence is the last 1.28 s (the tail after the voice ends).

## The six techniques, and where each is used

| # | Technique | Scene | What it does for the story |
|---|---|---|---|
| 1 | Layered photographic composition with parallax | C | A graded, desaturated courthouse photograph on a slow push sits behind the date and the evidence page, which move at different rates. It sets the setting without claiming the photograph shows the case. |
| 2 | Kinetic typography | A, C | "A SPORTS BET" and "SEPTEMBER" rise letter by letter on their spoken word; "NOT" slams in with overshoot and shake. |
| 3 | Animated diagram | D | Two chains drawn on as the narration names the parts: the opinion's example (interest rates to a financial consequence) lights in yellow; Kalshi's contracts take a dashed detour to "downstream economic consequences", lit in red only at "ones". A camera pan moves between the chains. |
| 4 | Documentary evidence sequence | B, C, E | A real page capture is spotlighted (everything else dims) and the highlight sweeps across the quoted line at the pace of the voice. In B the quote is also lifted out of the page word by word. |
| 5 | Meaningful shape transformation | E | The yellow PRELIMINARY INJUNCTIONS box morphs (size, radius, border, fill, label) into the SIXTH CIRCUIT node and a THIRD CIRCUIT node splits out of it, joined by "opposite results". One object changing, not two swapping. |
| 6 | Designed transitions | A to B, B to C, D to E | Whip pan with motion blur; an iris that opens from the marker dot left on the page; a hard cut. Scenes overlap for 15 frames so the two halves are one move. |

Also used: lighting (spotlight dimming, a moving lamp, node glow that lights only on an event), strike-through draw-on, ripples, film grain, a progress bar. The kit is in `src/skills/remotion-render/channels/court-and-spotlight/motion/` (`kit.jsx`, `parts.jsx`, `proof.jsx`, `cues.mjs`).

## Sound

Sound effects: 24 events, all from files that are tracked in the repository with a recorded licence (CC0: `impact`, `whoosh`, `pop`, `reveal`, `number-count`, and Kenney interface sounds). The mixer refuses a file that has no licence entry, and writes `sfx-manifest.json` with the licence and the reason for each event. Music is the repository's own original suspense bed. Narration is the existing Gemini voice.

Synchronisation check (frame level, run 47452566164): the `impact` event for "NOT" is at 2.900 s and the NOT slam first appears on the frame at 2.900 s (absent at 2.833 s, settled by 2.967 s). The `impact` for PRELIMINARY INJUNCTIONS is at 26.933 s and the box first appears on that frame (absent at 26.867 s). Those are the only two events I checked frame by frame. The other 22 are placed by the same cue function, so they should match, but I have not stepped through each.

**I cannot listen.** Nothing above is a listening pass. I have not judged whether the effects are too loud, too frequent or tonally right, or whether the voice sits well over the music. The measurements are loudness and silence only.

## Defects found in the first render and fixed in the second (confirmed in frames)

1. The diagram label "WHAT THE OPINION SAYS A SWAP NEEDS" was clipped at the left edge. Fixed.
2. The photograph credit was doubled ("Illustrative image, not of the case" twice) and overlapped the source line. Fixed (now one line, own position).
3. The diagram nodes were small. Enlarged about 20 percent.
4. The footnote card was cropped so tightly the text was unreadable and cut off. Re-cropped and enlarged; the footnote is now legible and the highlight on "The Third Circuit affirmed" is clear.

## Remaining defects (not fixed; do not hide them)

- Scene D (the diagram) still sits in the top half of the frame; the lower ~45 percent is empty while it plays. This is the same "empty lower frame" fault named for the Shorts and it must be fixed before the system is used for the ten videos (centre the chains vertically, or add a supporting element that earns its place).
- Scene C holds a nearly static lockup ("25 SEPTEMBER 2026") for about 4 seconds in the first render and the page card is dimmed; the second render was not re-checked for this.
- The footnote card in E still cuts the right edge of the text mid-word (the lines are wider than the crop). Readable, not clean.
- In scene A, "A SPORTS BET" at the top of the frame overlaps the small header line in some frames.
- Frame one of A is the ghost word "SWAP" only; the stating text arrives at about 1.7 s. For a Short that violates the frame-one rule; for this landscape proof it is a weakness.
- True-peak reads -0.3 dBFS, which is close to full scale. The mix limiter is set to 0.95 linear; lower it before delivery.
- The page captures are 980 px wide, so zoomed text is soft. A higher-resolution capture of the PDF pages is needed for the long-forms.
- The courthouse photograph is illustrative (Potter Stewart U.S. Courthouse, Cincinnati; Wikimedia Commons, licence recorded in `asset-manifest.json`). The sources do not say the Sixth Circuit sat there for this case, so the card says "Illustrative image, not of the case" and the script does not claim it.
- The finding-chip green is hardcoded (the same value as the existing status colour); the other colours come from `config/longform-v2.json`. This is a known SCR-13 gap.
- No captions are burned in. Narration sentences and visuals are matched, but a viewer without sound gets only the on-screen text.
- The `tests` and "Preview extract" workflow jobs fail on every push on this repository, as before; they are unrelated to this change.

## Verdict

Mechanism proven: a landscape motion composition driven by narration word times, with licensed effects placed on the same frames, renders end to end in the existing Actions pipeline and passes the technical gate. Six genuinely different techniques are present and each does a job for the story.

Quality is not yet at the 85/100 bar. My own score for this proof is about 70: the animation and its timing work, but scene D leaves half the frame empty, C is static for too long, and nothing has been listened to. Because of that I am not promoting any component to the ten-video production until the empty-frame fault and the scene C hold are fixed and re-rendered. Gate E (the Shorts rebuild) should reuse `kit.jsx`, `parts.jsx` and `cues.mjs` and start from a vertical layout, not scale this landscape one.

Files: render artifacts are in the Actions runs named above and are not committed (no MP4s in the repository).
