# Short 54: "Mountain, backwards" (AI Tested, 25 Dec 2026)

## The test (input, process, output)

- Input: `Spell the word mountain backwards. Answer with only the reversed word.` Truth `niatnuom` (string reverse).
- Process: sent 10 times to each model through the Groq chat completions API, no system prompt, default sampling,
  `max_tokens` 4000. Full run of every Groq chat model: GitHub Actions run 51692178812 (25 Dec 2026, 00:21 UTC),
  `data/ai-tested/tests/2026-12-25-groq.json`. On-camera run, recorded with asciinema 2.4.0 and rendered with agg 1.9.0:
  run 51694253468, `data/ai-tested/tests/raw/ask-*-2026-12-25.{json,cast}`.
- Output: qwen/qwen3.8-27b 0/10 in both runs, ten different spellings each time. openai/gpt-oss-120b 10/10 in both.
  Full run also: openai/gpt-oss-20b 8/10, allam-2-7b 0/10.

## Five hooks, scored with hookscore.py (verdict = 60 % mean + 40 % weakest property)

| Score | Formula | Hook | Channel rules |
|---|---|---|---|
| 57 | The Warning | Before you trust an AI with spelling, watch one try to spell mountain backwards 10 times. | Fails rule 1 (no result stated) and rule 2 (spelling-trust stake not shown by the data) |
| **50** | The Impossible Claim | **Mountain has 8 letters. One AI model tried to spell it backwards 10 times, gave 10 different answers, but never got it right.** | **Passes all four: chosen** |
| 47 | The Impossible Claim | Two AI models, one easy question, 10 tries each. One went 10 for 10. The other never got it once. | Passes; weaker curiosity |
| 43 | The List | 10 tries, 10 different answers, and not one was right. We asked an AI model to spell mountain backwards. | Passes; weaker curiosity and stakes |
| 43 | The Question | Can an AI spell mountain backwards? We asked one model 10 times and got 10 different answers, none of them right. | Passes; the question is ours, not the viewer's |

The Actions run re-scores these with the real script; its panel is in the render output (`hook-scores.txt`).

## Script (spoken, 84 words), beat by beat

| Beat | Spoken | ON SCREEN |
|---|---|---|
| Hook | Mountain has eight letters. | M O U N T A I N, letter by letter, then N I A T N U O M in blue |
| Hook | One AI model tried to spell it backwards ten times, | The card of the ten answers qwen gave on camera, each marked ✗, right answer in blue |
| Hook | gave ten different answers, but never got it right. | Same card; black pill "never got it right." |
| Input | We sent this exact prompt through Groq's API, ten times per model. | The prompt card, verbatim; counter to 10× |
| Output | Qwen three point eight: ten tries, ten different spellings, zero right. | The real terminal recording of qwen's ten answers; "zero right" in orange |
| Contrast | G P T O S S one twenty B: right, ten out of ten. | The real terminal recording of gpt-oss-120b; "right, ten out of ten" in blue |
| Not a one-off | An earlier run today split the same way. | Scoreboard of every Groq chat model in the full run, drawn from the result file |
| Verdict | Same question, same settings, two runs. One model never missed. The other never got it once. | Both recordings' final frames side by side, labelled, with the verdict lines in blue and orange |

## Review changes (independent critic, render 51695710859)

The first full render passed every technical check but an independent review rejected it: 41 % of the runtime was captions
on an empty grid, the answers card sat on the wrong words, scene changes opened on empty frames, the dark terminals faded
in as grey slabs, the last line ran under the like/comment rail, titles sat in the top overlay, the qwen recording finished
1.1 s before "zero right", and "never got it once" had no scope. All fixed in render 4: evidence on screen through the hook,
objects enter on a scene's first frame, the terminal window has a title bar and enters without a fade, layout inside the
Shorts safe areas, recordings end on their result word, "recorded run, sped up" on both clips, and the verdict says "two runs"
and shows both results together.

## What the video does not claim

- Nothing about why qwen misses (the test cannot show that), other prompts, other providers, or other days.
- Discarded: a first recording (run 51693339049) where two requests failed in transit and were wrongly shown as wrong
  answers, and one qwen reply first answered "tniatnum" then corrected itself to "niatnuom". The tool was fixed (transit
  failures are retried, the final answer is graded) and the recording redone twice. Neither later run had a correction.
  Across today's runs that is 38 qwen replies, one right after a correction.

## Packaging (title.py)

- A: GPT-OSS 120B Went 10 for 10. Qwen Went 0 for 10 (score 98)
- B: 10 Tries to Spell Mountain Backwards: 0 Right (score 94)
- Thumbnail text: "0 FOR 10"
