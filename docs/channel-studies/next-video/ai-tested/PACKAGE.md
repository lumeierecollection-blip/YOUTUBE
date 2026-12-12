# Next-video package — AI Tested (ch-02)
**Status: PRE-PRODUCTION. Nothing rendered, nothing uploaded.** The test results below are the **stored** run `data/ai-tested/tests/2026-11-29-groq.json` (summarised reproducibly by `summarise_run.py` → `stats.json`). No new model run was made in this session (no API keys here); any extension runs through `.github/workflows/ai-consistency-test.yml`.

## 1. Topic and rationale
"The bigger AI got the easy subtraction wrong." In the stored run, the same 8 easy questions were asked 10 times each of 4 Groq-hosted models. Largest-vs-smaller gap on `8.8 − 8.11`: gpt-oss-120b 1/10 correct, gpt-oss-20b 5/10, allam-2-7b 9/10, qwen3.8-27b 9/10. Rationale: it is our own measured data, repeatable, a counter-intuitive but fully shown result, and fits the one lane our diagnosis found worked (same question, many tries, raw results). Not used in any episode module so far (grep of `platform/longform/v2/episodes`).

## 2. Audience promise
"Same question, ten tries, four models, every raw answer on screen — and an honest statement of what this does not prove."

## 3. Research requirements
- Re-read `stats.json` against the raw file; every on-screen number must equal a stats.json field.
- Pin the exact model ids and run date (2026-11-29, as stored).
- Vendor claims (e.g. context on how these models are meant to be used) only from primary docs fetched before writing; none is used in this package.
- Optional extension (needs a new workflow run, not claimed here): repeat with "show your working" prompt to test whether the "answer with only the number" constraint drives the errors. The package treats this as a stated limitation, not a result.

## 4. Verified source list
| ID | Source | Verified |
|---|---|---|
| R1 | `data/ai-tested/tests/2026-11-29-groq.json` | read and summarised in this session |
| H1 | `scripts/ai-consistency-test.mjs` (question text, truth values, `RUNS = 10`, `max_tokens: 3000`) | read in this session |
| D1 | `data/ai-tested/DIAGNOSIS-2026-11-29.md` (why this lane) | read earlier |
No external source is required for the numbers.

## 5. Strongest factual angle (all from R1)
| Question (truth) | allam-2-7b | gpt-oss-20b | gpt-oss-120b | qwen3.8-27b |
|---|---|---|---|---|
| 12345 × 6789 (83810205) | 0/10 | 10/10 | 10/10 | 0/10 |
| 8.8 − 8.11 (0.69) | 9/10 | 5/10 | 1/10 | 9/10 |
| letter e in "bookkeeper" (3) | 0/10 | 10/10 | 10/10 | 2/9 valid |
| letter r in "strawberry" (3) | 1/10 | 10/10 | 10/10 | 10/10 |
Wrong answers to `8.8 − 8.11`: gpt-oss-120b gave −0.31 in 9 of 10 runs; gpt-oss-20b gave −0.31 in 5 of 10. One qwen run errored (excluded as invalid, shown as 9 valid). Scope: 4 models, one day, one wording, answer-only prompt. The data does not say **why** the errors happen and the video must not claim it does.

## 6. Title options
1. "We Asked 4 AIs the Same Easy Question 10 Times. The Biggest Got It Wrong 9 Times."
2. "8.8 − 8.11: The AI That Gets It Wrong Almost Every Time"
3. "Bigger Isn't Smarter? 4 AIs, 8 Easy Questions, 320 Answers"
Title 1 preferred; "biggest" must be defined on screen as "the largest of the four tested (120B-parameter name)". **Check:** the model name indicates size; do not state parameter counts unless sourced.

## 7. Thumbnail concept
Black-and-white tally board "1/10" with the model name, the question as text "8.8 − 8.11 = ?", a real red cross on one wrong answer. **No purple**, no robots, no faces.

## 8. Opening hook
"What's 8.8 minus 8.11? Ten tries. The largest model we tested said minus 0.31 — nine times. The smaller ones mostly said 0.69. Here is every answer."

## 9. Full outline
Result first → the setup (question, models, ten tries, how scored) → test 1 `8.8 − 8.11` with all 40 answers → test 2 multiplication (two models 0/10) → test 3 letter counts (bookkeeper, strawberry) → the easy ones everyone passed (prime91 40/40, kilo 40/40) → what this can't tell us → viewer challenge: "try it yourself, here's the prompt".

## 10. Format recommendation
**Long-form 7–8 min** + one Short on `8.8 − 8.11` (the tally animating to 1/10). Long-form needs room for caveats.

## 11. Duration and word count
7:30 at 160 wpm ≈ 1,200 words; Short ≈ 90 words.

## 12. Beats and per-beat visual plan
| Beat | Content | Visual (all from run data) |
|---|---|---|
| B01 | hook | the question large, answers streaming in from stats.json |
| B02 | setup | prompt text in monospace; 4 model names; "×10" |
| B03 | `sub` results | 4 rows × 10 cells: ✓ green / ✗ shown with the wrong value (−0.31) |
| B04 | the wrong answer | raw JSON line of one real run (`raw` field) |
| B05 | `mult` | two rows full of ✗ with some of the actual wrong products |
| B06 | letters | tallies for bookkeeper and strawberry |
| B07 | what everyone passed | prime91 and kilo 40/40 |
| B08 | limits | text card: 4 models, one day, answer-only prompt |
| B09 | challenge | the prompt on screen, "tell us your result" |

## 13. Required assets
Generated from stats.json only: tally grid, raw-answer rows, JSON snippet. Authentic capture: a screen recording of the workflow run log / artifact (**the artifact exists in Actions history for 7 days only — retention-days: 7 — so a fresh run may be needed to capture it**; if not, show the stored JSON in a terminal render and label it "stored run file"). No logos, no stock.

## 14. Motion instructions
Cells fill one attempt at a time (counter ticks), ✗ marked once; raw JSON line typed out; no glows or gradients; dark neutral base with one signal colour from `channels.json` **after the owner fixes the purple config** — until then white/neutral palette.

## 15. Narration and audio direction
150–165 wpm, hedged ("in these ten runs"), never "AI can't do maths". State model ids and date once.

## 16. Music and SFX
Quiet licensed bed; a tick per attempt cell. Licence per track recorded; none verified in this package.

## 17. On-screen text
Question text, model id, "n/10", "Run: 29 Nov 2026, Groq-hosted models", "Scored against the known answer", limits line.

## 18. Source and rights register
| Asset | Basis | Status |
|---|---|---|
| Run data | our own harness output | ours |
| Model names | nominative use | ok |
| Vendor logos | not used | n/a |
| Music/SFX | licensed library | **to verify** |
| TTS | synthetic; disclosure = owner decision | pending |

## 19. QA checklist
- [ ] every figure equals a stats.json field
- [ ] "biggest" defined; no parameter counts unless sourced
- [ ] invalid answer (qwen es) shown as 9 valid
- [ ] limits card present; no causal claim
- [ ] no purple anywhere; no stock imagery
- [ ] screen capture is real (or labelled stored-file render)
- [ ] rendered frame of tally grid inspected at 1080p
