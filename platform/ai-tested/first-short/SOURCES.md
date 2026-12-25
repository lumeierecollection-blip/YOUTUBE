# Short 54: source and rights register

## Claims

| # | Claim in the video | Evidence | Status |
|---|---|---|---|
| 1 | Mountain has eight letters; backwards it is niatnuom | String reverse; `questions-2026-12.json` "how" | computed |
| 2 | One model, 10 tries, 10 different answers, none right | `data/ai-tested/tests/raw/ask-qwen3.8-27b-2026-12-25.json` (10 counted replies, 10 distinct, 0 correct, 0 transit errors) and the matching `.cast` | measured_statistic, our test |
| 3 | The exact prompt, sent through Groq's API, 10 times per model | Same files; request code `platform/ai-tested/first-short/ask.mjs` | demonstrated_feature, our test |
| 4 | gpt-oss-120b right 10 out of 10 | `raw/ask-gpt-oss-120b-2026-12-25.json` | measured_statistic, our test |
| 5 | An earlier run today split the same way | `2026-12-25-groq.json` (run 51692178812): gpt-oss-120b 10/10, qwen 0/10, also gpt-oss-20b 8/10, allam-2-7b 0/10 | measured_statistic, our test |
| 6 | Same settings | Both scripts: no system prompt, default sampling, max_tokens 4000 | documented in code |

Model names are the ids the Groq models endpoint returned on 25 Dec 2026. The video says "Qwen three point eight" for
`qwen/qwen3.8-27b` and "G P T O S S one twenty B" for `openai/gpt-oss-120b`.

## Visual and audio assets

| Asset | Subject | Source | Owner | Licence / permission | Attribution | Scene | Why |
|---|---|---|---|---|---|---|---|
| `v7/54/qwen.mp4`, `gpt-oss.mp4` | Our terminal running ask.mjs live | asciinema recording in Actions run 51694253468, rendered by agg | AI Tested (own recording) | own work | none | 4, 5 | The real input, process and output |
| `v7/54/answers.png` | qwen's ten on-camera answers | drawn by `data/ai-tested/tests/make-cards-54.py` from the JSON | own | own work | none | 1 | Evidence first |
| `v7/54/prompt.png` | The prompt, verbatim | same script | own | own work | none | 3 | The input |
| `v7/54/scoreboard.png` | Every Groq chat model, full run | same script, from `2026-12-25-groq.json` | own | own work | none | 6 | Shows it was not a one-off |
| Model ids as text | `qwen/qwen3.8-27b`, `openai/gpt-oss-120b` | Groq models endpoint | Groq / model makers | factual names | none | 4, 5, 6 | Names the models tested |
| Voice | Narration | Microsoft edge-tts en-US-AndrewNeural (channel voice, registry) | Microsoft service | as used by every AI Tested Short | none | all | |
| SFX | whoosh, click, boom, error beep | `data/ai-tested/shorts-v5/assets/sfx2/SOURCES.json` | Freesound creators listed there | CC0 1.0 | none required | all | |
| Music | none | `assets/music/bgsong.mp3` has no recorded source or licence, so it is left out (NO_MUSIC=1) | | | | | |
| Font | Inter Tight | Google Fonts via @remotion/google-fonts | Rasmus Andersson et al. | SIL OFL 1.1 | none required | all | |

No logos, no third-party screenshots, no stock footage, no generated images.

## Notes on the recordings

- The terminal clips are shown sped up (about 2x) so each fits its sentence; the screen says "recorded run, sped up".
- The first line (`~ $ node ask.mjs qwen 10`) is echoed by the wrapper `demo.sh`, character by character, before it runs that
  exact command. Everything below that line is the program's live output as the replies arrived.
- "Every Groq chat model" on the scoreboard: the full run asked every id the Groq models endpoint returned, minus speech,
  guard and tool models (filter in `consistency.mjs`); the list it used is the first line of `raw/2026-12-25-groq-log.txt`.
- "Two runs" in the verdict means the full run and the on-camera run. A third valid run (51693988570, rerecorded only because
  the typed command lost its spaces) gave the same result: qwen 0/10 with ten different spellings, gpt-oss-120b 10/10.
  The discarded first recording (51693339049) had one qwen reply that corrected itself to the right answer; see SCRIPT.md.
