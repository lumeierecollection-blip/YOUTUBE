# Quality-control report: Leopold II: The King Who Owned the Congo

Reviewed file: `episode.mp4` from GitHub Actions run 51229205156 (commit 31b6e17), SHA-256 `aaefe95753ff30ba3ef1ee1cca2e3a6c5048b1f8091e02559cb35d912d55f345`, reassembled from the parts on the `hp-leopold-out` branch and hash-checked. 1920×1080, 30 fps, H.264 + AAC 48 kHz stereo, 11:33 (693.3 s), 364 MB.

## What was inspected
- The actual MP4: one frame every 4 seconds (173 frames, contact sheets), plus key frames at every chapter card.
- Two rounds of beat stills (114 stills each) before the render, and the first full render (run 51215891279), which failed this review and was fixed (below).
- Loudness (ebur128), black-frame detection (0.5 s, pixel threshold 0.08), silence detection (−45 dB, 2.5 s), file QA (`qa-outputs.mjs`).
- Every on-screen quotation against its source snapshot (QUOTE-CHECK.md): 26 of 26 found word for word.

## Failures found and fixed before delivery
| Found in | Problem | Fix |
|---|---|---|
| Stills 1 | Opening size map cut off the Congo and Belgium | Re-centred the equal-area projection |
| Stills 1 | Boma/Matadi labels overlapped; rapids tag covered places | Labels moved, camera eased out, tag moved |
| Stills 1 | Cartridge figure card used a photo of chained prisoners as background (implied link) | Background removed; the diarist's inference attributed on the card |
| Stills 1 | Timeline labels collided (1903 / Jul 1904) | Added a lifted label row |
| Stills 1 | Depopulation card named "causes missionaries named" without a source | Replaced with the reasons Casement was given at Lukolela (cited) |
| Stills 1 | Diagram camera pushed Leopold's node under the title; German East Africa label clipped; DRC label left the frame | Camera and labels corrected |
| Source check | Red Rubber "£21 million on Antwerp's quays" quote could not be found in any snapshot | Beat replaced with a sourced, disputed claim (Louis and Hochschild vs. others) |
| Source check | Lukolela decline shown without the Free State's published reply | Narration now gives the reply (people crossed to the French side) |
| MP4 1 | 20 s of near-black text cards at 1:03–1:23, plus three 4 s black part cards | New `hptitle` scene: chapter cards over darkened period pictures; black detection now finds 0 segments |
| MP4 1 | Closing sources card still listed Red Rubber; young-Leopold plate said "1850s" (not in the record) | Both corrected |

## Technical results (final file)
- Integrated loudness −14.9 LUFS (target −14), true peak −3.6 dBFS, loudness range 4.0 LU.
- Black segments: 0. Silences over 2.5 s: 0. File QA: pass (video and all three thumbnails).
- Narration: Gemini TTS, one voice (Rasalgethi) for all 11 sections, no fallback voice.
- Sound: music bed 24 dB under the voice and ducked under speech; 6 soft whooshes at part changes (at least 45 s apart); 3 paper sounds at document reveals (Williams' letter, Casement's report, the 1908 proclamation). No impact hits.

**The audio was checked technically, not listened to by a person.** Loudness, peaks, silences, cue placement and voice continuity are measured; pronunciation (Basankusu, Bongandanga, Tshisekedi, Nisco, de Schumacher), pacing and how the music feels have not been heard by anyone.

## Score (target 85/100, no critical failures)
| Area | Weight | Score | Notes |
|---|---|---|---|
| Historical accuracy | 15 | 14 | Every quotation verified in the primary text; disputes attributed (death toll, depopulation causes, building money). One quote (Leopold to Strauch) rests on Wikipedia citing Maurice (1957) and is labelled on screen as quoted text, not a facsimile. |
| Script quality | 10 | 8 | Calm, specific, no invented dialogue. A few lines run long for narration. |
| Opening and progression | 10 | 9 | Consequence first (the 76× claim, then Nsala within 40 s); clear chapters and ending. |
| Visual relevance to narration | 10 | 9 | Each beat shows the document, place or person being described. |
| Map accuracy and readability | 10 | 8 | Modern borders stated on every map; equal-area projection for the size claim. Small overlap left on one timeline. |
| Animated diagrams | 10 | 8 | Power structure, punishment chain, trade ledgers, timelines, size comparison: all story-specific. |
| Archival and portrait assets | 10 | 9 | 23 licence-checked pictures, 5 BiRefNet cut-outs of real photographs, no generated images. |
| Animation and camera | 5 | 3 | The witnesses chapter (about 6:00–8:50) leans on paper documents in a row; they animate, but the rhythm is the weakest part of the film. |
| Thumbnail | 5 | 5 | Real portrait, the territory as the one accent, four words, legible small. |
| Audio | 10 | 7 | Technically clean; capped because no human listen has happened. |
| Technical rendering | 5 | 5 | Clean encode, no black or silent gaps, loudness on target. |
| **Total** | **100** | **85** | No critical factual, visual or technical failure found. |

The 85 depends on the audio holding up when a person listens. If pronunciation or the music bed is wrong, audio drops and the total falls below target.
