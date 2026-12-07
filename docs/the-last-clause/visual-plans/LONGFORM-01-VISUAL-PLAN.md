# LONGFORM-01 visual plan: "A Sports Bet Is Not a 'Swap', Said the Sixth Circuit. Another Circuit Said It Is."

Episode file: `platform/longform/v2/episodes/court-and-spotlight-kalshi-swap.mjs` (beats K01 to K11, narration unchanged). Script and checks: `../long-form/kalshi-swap/`. Single primary source: the Sixth Circuit opinion in KalshiEX LLC v. Schuler / v. Orgel, Nos. 26-3196/5235 (pages 3, 8, 9, 16 already captured as page images with measured highlight rectangles). Preset names are defined in `README-MOTION-VOCABULARY.md`. Estimated running time 220 s from the script's word count (an estimate until the voice take exists; the script is short of the 15 to 30 minute brief, which is a content gap and not something the visuals can fix).

Moon references used: `BP-S1` (one camera over a built world, tracking title that unscrambles, zoom-to-fill into footage), `BP-S3` (chapter title typed on, dated rule, black beat, document push-in), `BP-S4` and `BP-S6` (glitch cuts, defocus bridge, short footage shots).

Status: K01, K05 to K07 equivalents and K04 are the beats built in the motion test (`court-and-spotlight-motion-ref.mjs`); the rest are plans.

## A. Visual direction for the episode

- Dark field (#07080A) with a faint warped grid and film dust, as in the reference's designed backgrounds. Yellow (#FFE14D) marks the thing the source says; red (#C8102E) marks the court that ruled against Kalshi.
- Two kinds of picture only: a camera-driven world made of nodes (courts, the product, the ruling) and the real opinion pages. Footage appears only where the narration describes an event no document can show, always chipped "illustrative footage, not the event".
- Rhythm: world moves on the proper nouns, document pushes on the quoted line, a dated chapter beat at each turn. No static hold over 0.5 s without a marker, camera or type moving.

## B. Beat plan

**K01 cold open, about 28 s. Scene `world`. Vox level 7 (one dominant camera move, three nodes).**
Background: dark grid world. Foreground: title "NOT A SWAP", node cards SIXTH CIRCUIT (red), KALSHI (yellow), THIRD CIRCUIT (yellow), a footage window.
Motion: start at the world origin, title wide-tracked and scrambled on line two. On "Kalshi" plus 0.5 s the camera pans (CAM-PAN, 40 frames, x 0 to 1800, zoom 1.0 to 0.85). Nodes pop on their cue words, edges draw "NOT SHOWN" (court to Kalshi) and "OPPOSITE" (Third Circuit to Kalshi). On "opposite" plus 0.6 s CAM-DIVE (62 frames, zoom 0.85 to 2.0) into the stadium footage window, which fills the frame.
Sync: "Kalshi" pan; "marketed" Kalshi node; "swaps" minus 0.1 s title unscrambles; "another" Third Circuit node; "regulator" plus 0.2 s window opens; "opposite" plus 0.6 s dive.
Type: title lines "NOT A" / "SWAP"; node text from the narration; chip ILLUSTRATIVE FOOTAGE; credit Pixabay; bug with the primary source.
In: cold start, no fade. Out: dive ends full frame, then `fadeblack` into K02.
Footage: `tl-stadium` (Pixabay, illustrative).
Built: yes, as motion test beat M01. Not yet seen rendered.

**K02 date, about 4 s. Scene `chapter`. Level 5.**
Background: black. Foreground: kicker "THE LAST CLAUSE", heading typed on word by word (TYPE-ON), dated rule with one marker at "22 JAN 2025 Sports contracts listed".
Motion: words land at 9-frame steps with a 3-frame glitch each, the rule draws left to right under them, playhead stops on the first date. BLACK-BEAT after the last word.
Sync: heading finishes on "twenty-second".
In: fadeblack. Out: cut to black then DOC-PUSH.
Footage: none.

**K03 page 8, about 33 s. Scene `source`. Level 5 (document, one marker).**
Background: the real page 8, surroundings dimmed. Foreground: yellow marker boxes.
Motion: page enters at scale 1.0 and pushes to 1.35 across the beat toward the first decisive line (DOC-PUSH). Marker 1 sweeps "the first nationwide legal sports betting platform" on "first" minus 0.3 s, then "sports betting [is] legal in all 50 states on Kalshi" on "claiming" minus 0.3 s. The camera slides down to "Kalshi does not currently comply with either State" and marker 3 lands on "does not currently comply" in red.
Sync: markers keyed to the spoken phrases; the third marker waits for the word "complies".
Type: the page's own text; label "KalshiEX LLC v. Schuler, 6th Cir., opinion, page 8".
In: fade. Out: cut.
Footage: none, document.
Note: red for the third marker is a change from the existing single-colour highlight and needs the `source` scene to accept a tone per highlight. Mark as extension E1 in the compliance matrix.

**K04 the case, about 24 s. Scene `reel`. Level 6 (cut rhythm of 5 shots, glitch and defocus joins).**
Background: footage. Foreground: chip "ILLUSTRATIVE FOOTAGE, NOT THE PARTIES", bug.
Motion: five shots of about 4 to 5 s: courthouse (whip in, glitch out), gavel (glitch in, defocus out), phone app (defocus in, glitch out), justice statue (glitch in, hard cut out), law books (cut in). Each shot drifts scale 1.0 to 1.1 or 1.1 to 1.0. GLITCH-CUT 4 frames, DEFOCUS-BRIDGE 12 frames.
Sync: shot change on "enforcement", "sued", "Ohio", "Tennessee" minus the 0.2 to 0.7 s Moon lead.
In: `hblur` whip from K03. Out: cut.
Footage: `tl-courthouse`, `tl-gavel`, `tl-phone`, `tl-justice`, `tl-books`. None presented as Ohio, Tennessee or Kalshi.
Built: yes, as motion test beat M04.

**K05 date, about 3 s. Scene `chapter`. Level 5.** Same build as K02 with "25 SEP 2026 The Sixth Circuit rules" and the playhead on the third rule entry. Ends on a 39 frame black beat.

**K06 quote, about 4 s. Scene `quote`. Level 4.**
Background: dark, a slow vignette breath. Foreground: the holding sentence as a white card with black serif type, speaker line "Judge Julia Smith Gibbons, KalshiEX LLC v. Schuler, 6th Cir., opinion page 3".
Motion: card rises 40 px and settles in 15 frames (Manual "complex"); the characters 3 to 17 (the existing `mark: [3, 17]` range, "hold that Kalshi") take a yellow underline sweep timed to the word "sentence". Hold 0.5 s then cut.
In: from black. Out: cut.
Footage: none. Quote text is verbatim from page 3.

**K07 page 16, about 30 s. Scene `source`. Level 5.**
Page 16 enters and pushes 1.0 to 1.4. Marker 1 "intrinsically associated with a financial consequence", marker 2 "hedging financial risk or ascertaining pricing information", camera slides to marker 3 "downstream economic consequences" (red). Cues: "intrinsically", "hedging", "downstream". Built in the motion test as M03 (markers 1 and 2 only).

**K08 page 3, about 27 s. Scene `source`. Level 5.** Page 3 pushes to "neither expressly nor impliedly preempts Ohio". Second movement: a small ruling tag rail on the right (AFFIRMED OHIO, VACATED TENNESSEE, REMANDED) enters one tag per spoken clause as stacked cards sliding 60 px with opacity 0 to 1 over 9 frames, to show the three outcomes the narration lists. Final beat: a "PRELIMINARY INJUNCTIONS, NOT A FINAL JUDGMENT" lower line wipes in on "Note". Requires extension E2 (tag rail on `source`).

**K09 footnote 3, about 29 s. Scene `source`. Level 5.** Page 9 pushes to footnote 3. Four markers on the cues "sister circuits", "Third Circuit", "Ninth Circuit", "Fourth Circuit". The line "I have only the Sixth Circuit's description" gets a quiet caption bar at the bottom, no marker.

**K10 the split, about 14 s. Scene `world`. Level 7.**
Replaces the static `relations` diagram. Camera starts on the KALSHI node at centre; four circuit nodes sit at the corners. The camera swings to each circuit in narration order (CAM-PAN 30 frames each): Third (yellow, "for Kalshi"), Sixth and Ninth (red, "against"), Fourth (grey, "had not ruled"). Edges draw on the cue words. Ends pulled back (zoom 1.0) so all five nodes are visible.
Sync: "Third" pan, "Sixth" pan, "Ninth" node edge, "Fourth" pan.
Footage: none, original graphics. Node text and dates exactly as in the existing `relations` node data.

**K11 the ending, about 24 s. Scene `world` with a timeline row. Level 6.**
A horizontal timeline occupies the frame; the camera tracks along it from 22 Jan 2025 to Pending (CAM-PAN 36 frames per step), each entry rising on its date word, the Pending entry drawn with a dashed outline. Last 3 s: everything dims 40 percent, the line "I make no claim about what has happened since" sits centre in yellow, then the frame fades to black over 15 frames.
Footage: none.

## C. Visual continuity

One camera language across the film: the same world grid, the same node card, the same red/yellow rule, the same marker. The reel (K04) is the only place the grid disappears, and the grid returns on the K05 chapter, so the audience reads footage as an interruption of the document world.

## D. What is not yet true

No frame of this plan has been inspected yet except through the motion test. Extensions E1 and E2 do not exist. Narration was not listened to. The footage clips have not been looked at.
