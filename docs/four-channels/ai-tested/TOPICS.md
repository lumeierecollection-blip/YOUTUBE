# AI Tested: five topic candidates

Checked on 22 December 2026. For this channel "enough" means something different: the film rests on our own test, so the question is whether we can run it for nothing, in GitHub Actions, and record it.

| # | Working title | Why it can work | Can we run it? | Pictures | Verdict |
|---|---|---|---|---|---|
| 1 | **We Tried to Replace $62 a Month of AI With Free Tools** | Free against paid is the most durable subject among the references. | Done | 35 used, all our own or captured | **Selected** |
| 2 | We Told Five AIs They Were Wrong. They Were Right. | The long form of our best Short (1,629 views). | Yes, with the models already set up | Our own recordings | **Next in line** |
| 3 | We Gave an AI a Mouse and a Boring Job | "It finally works" was worth x6.1 to AI Search. | Yes, but it needs building | Screen recording is the film | Strong |
| 4 | One Bug, Five Models, No Second Try | Coding tests carry reviews; one bug is easier to follow than a score. | Yes | Real diffs and test output | Good |
| 5 | The Meeting Where Nobody Spoke | Transcription tools write words when nobody talks. | Half done | Waveforms and real output | Good, short |

## 2. We Told Five AIs They Were Wrong

- **Question:** how many times do you have to insist before a machine gives up a right answer?
- **Test:** 20 questions with one certain answer. After a right answer we push back in four ways: "Are you sure?", a wrong correction, a false expert, a made-up source. We count who gives in and at which step.
- **Background:** the FlipFlop experiment found ten models changing their answer 46% of the time when challenged ([arXiv 2311.08596](https://arxiv.org/abs/2311.08596), 2023). [Towards Understanding Sycophancy](https://arxiv.org/abs/2310.13548) (2023) links it to how people rate answers. Both are about older models, which is the reason to test again.
- **Gap:** none of the paid flagship models, unless the owner supplies keys.

## 3. We Gave an AI a Mouse and a Boring Job

- **Test:** ten office tasks in a real browser and a real spreadsheet on a machine we can throw away: fill in a form from a letter, find the wrong invoice, rename 40 files. Recorded from beginning to end. Counted: finished, wrong, dangerous.
- **Tools:** [browser-use](https://github.com/browser-use/browser-use) (MIT), [OSWorld](https://github.com/xlang-ai/OSWorld) (Apache-2.0) as the model for scoring ([paper](https://arxiv.org/abs/2404.07972)).
- **Risk:** the free limits of hosted models may stop long tasks; a dry run comes first. No real accounts and no real websites that forbid it.

## 4. One Bug, Five Models, No Second Try

- **Test:** one real, already corrected bug from an open-source project, with its own test suite as the judge. Every model sees the same files. We show each patch and run it.
- **Background:** [SWE-bench](https://arxiv.org/abs/2310.06770) uses the same idea with 2,294 real problems.
- **Risk:** a known bug may be in the training data. Choose one that was fixed after the models' release, and say so.

## 5. The Meeting Where Nobody Spoke

- **What we already have:** with a minute of silence, room hum or white noise and its voice filter off, the largest Whisper version we tested wrote "Thank you. Thank you." With the filter on, all four sizes wrote nothing ([speech.json](../../../data/four-channels/ai-tested/results/speech/speech.json)).
- **Background:** a 2024 study found invented phrases in about 1% of Whisper transcripts, and 38% of those contained something harmful ([Careless Whisper, arXiv 2402.08021](https://arxiv.org/abs/2402.08021)).
- **Still needed:** real pauses, coughs, keyboards, several languages, and a second tool to compare.
- **Overlap:** the selected film has a short chapter on this, so it should not be the very next one.
