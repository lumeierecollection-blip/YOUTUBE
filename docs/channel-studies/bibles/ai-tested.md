# Production bible — AI Tested

**[O]** observed in `dossiers/ai-tested.md` (FRAMES/OCR/AUDIO-MEASURED/META; never watched or heard). **[R]** recommended. **[H]** hypothesis. The reference is a news channel; every methodology rule below is **[R]** drawn from our own stored runs.

## 1. Channel promise and viewer
[R] "We run the test, show the raw results, and say what we can and cannot conclude." Viewer: practical AI user who distrusts hype.

## 2. Topic rules
[R] Only questions a script can answer with a repeatable run (same prompt, ≥ 10 attempts, known ground truth or a stated scoring rule). No "top 10 tools" lists, no news recaps, no predictions. Skip a topic whose truth value cannot be established.

## 3. Research and source requirements
[R] Test design pre-written: question, models and versions with the run date, scoring rule, attempts, temperature/settings. Results come only from stored run files in `data/`. External claims (a vendor's stated capability) need a primary source (docs, model card). Anything not run is not shown as a result.

## 4. Script structure
[R] Question → why it matters → the setup shown on screen → the runs → the tally → what it does and doesn't prove → the challenge/next question.

## 5. Hook and re-hook formulas
[O] reference opens with a demo (h5zkzon0gM4). [R] ours opens with the result in numbers ("3 of 10"), then rewinds to the setup. Re-hook before each new model with the previous model's score.

## 6. Narration style and pacing
[O] ~180 wpm in the reference. [R] 150–165 wpm, hedged where the data is thin ("in these 10 runs"), no "AI will…" predictions.

## 7. Long-form structure
[R] 8–12 min; chapters listed in the description (reference uses 11 chapters [O]); one test per chapter.

## 8. Shorts structure
[R] One question, one tally on screen, one line of verdict; 25–45 s. Matches the diagnosis lane (same question, many tries).

## 9. Scene and visual grammar
[O] screens/docs 33–77 % in the reference. [R] target ≥ 40 % genuine captures (terminal, API response JSON, run log), each labelled with model/date; tally boards; no stock robots.

## 10. Motion-graphics rules
[R] Counters tick up per attempt; a failed attempt marks once in one signal colour; no glows, no gradients, no particle backgrounds.

## 11. Typography and colour
[R] Monospace for prompts and outputs, sans for headings. **No purple.** Neutral dark/white base with one accent taken from `channels.json` after the owner fixes the config; until then use the `autopilot_palette` white scheme.

## 12. Maps, diagrams, photos, footage and evidence rules
[R] Evidence is the run file: show real raw output text. Diagrams are original. No vendor logos beyond nominative use; no screenshots of third-party UIs without a recorded permission basis (own API runs are fine). No stock footage.

## 13. Audio, music and SFX
[O, measured] −16 to −20 LUFS. [R] −16 LUFS, a quiet licensed bed, a single "tick" SFX per attempt (licence recorded).

## 14. Thumbnail rules
[R] The tally as a number ("3/10") + model name; high contrast; no faces; no purple.

## 15. Title, description and SEO
[R] Title states the test and not a verdict until run ("Can GPT… multiply?" only if the video answers it). Description: chapters, run date, model versions, link to the raw data file, `sources_used`.

## 16. Legal, factual and copyright safeguards
[R] Name model versions and dates; no "X is worse than Y" beyond the tested scope; disclose synthetic TTS (owner decision pending); stored run files are the single source of truth.

## 17. QC checklist
Run file exists and numbers on screen match it exactly; scoring rule shown; attempts count matches; no purple; every capture real; no claim beyond tested scope; rendered frame inspected.

## 18. Known mistakes
News-style videos performed worse (our diagnosis); screen share too low (~6–12 %); purple accent in config; treating the reference's roundup format as a test format.

## 19. Evidence-backed examples
- Reference demo-first opening and 11 chapters: `docs/longform/analysis/h5zkzon0gM4.md` (frame-sampled; timestamps are in that file).
- Our result data: `data/ai-tested/tests/2026-11-29-groq.json` (10 runs/question, e.g. multiplication 12345×6789 = 83,810,205).
- Our diagnosis: `data/ai-tested/DIAGNOSIS-2026-11-29.md`.
