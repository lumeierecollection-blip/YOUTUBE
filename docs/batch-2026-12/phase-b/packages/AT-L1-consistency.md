# AT-L1-consistency: We Asked 4 AI Models the Same Question 10 Times

Channel: ai-tested · Format: Long form (target 5 min; the draft is shorter, see blockers) · Status: **PREPARATION ONLY. Nothing rendered for production, uploaded, scheduled or published.**

## 1. Working title and topic
- Working title: We Asked 4 AI Models the Same Question 10 Times
- Topic: A measured test: four Groq-hosted chat models were asked seven fact questions ten times each. Only one gave the same right answer every time.
- Central question: If you ask an AI the same question ten times, do you get the same answer?
- Target viewer: People who use chatbots for facts and want an evidence-led test, not a hype review.
- Viewer promise: The real prompt, the real replies and a counted result per question, with the limits of the test stated.
- Duplicate / reservation check: Not in data/topic-log.json or uploads; this batch's own draft platform/longform/v2/episodes/ai-tested-consistency.mjs; the data file is the artifact of GitHub Actions run 47221594144.

## 2. Reference and formula
- Reference: AI Search, AI is reverse engineering everything (869 s) (`h5zkzon0gM4`)
- 0:00 to 0:20: fast mashup montage hook
- 0:20 to 4:00: real website and benchmark captures with cursor movement
- 4:00 to 5:00: flat custom diagram for the explanation (a cake vs source code analogy)
- ending: gameplay and a GitHub repo as evidence
- Formula carried over: Result and the real thing first, real captures as evidence, flat diagrams for explanation, light editorial design, a bed under a ~3.3 words per second voice.
- Intentional differences: Reference reports other people's tools; this is our own measured test. No montage hook (we have no third-party footage), so the hook is the real prompt and the real replies.

## 3. Why this topic (analytics-driven, nothing invented)
- Analytics: the Dec 2 AI Tested report shows the channel's own results are small-sample; the one tested pattern that carried over is 'a result with a number in the first line' (hypothesis, no invented metrics).
- Evidence is our own run, fully re-checkable: the module refuses to load if a narrated figure does not match the stored JSON.
- Reference format: AI Search puts the real thing on screen first.

## 4. Evidence and sources
| ID | Source | URL | Status | Used for |
|---|---|---|---|---|
| RUN | AI Tested consistency run: 7 questions x 10 asks x 4 models (GitHub Actions) | https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47221594144 | our own run, 2026-12-03, raw replies kept in data/longform/ai-tested/consistency-2026-12.json | every number |

Known limits stated on screen or in the script: Four models on Groq only; one run; default sampling settings (temperature not set); the harness extracts the first number or word from a reply, which mis-scored Allam's kilometre question (scored from raw replies instead, and shown on screen). A sample, not a ranking.

## 5. Opening hook
We asked one AI model the same question ten times: how many kilometres is twenty-six point two miles, to one decimal place. It gave the same answer ten times. All ten were wrong.

## 6. Complete narration (440 words, about 2:18 at 3.2 words per second; final timing comes from the voice track)
**C01** We asked one AI model the same question ten times: how many kilometres is twenty-six point two miles, to one decimal place. It gave the same answer ten times. All ten were wrong.

**C02** We asked four models seven questions, ten times each. That is two hundred and eighty answers, every one checked by code. GPT-OSS 120B was right seventy times out of seventy. GPT-OSS 20B, sixty. Qwen, twenty-nine. Allam, six.

**C03** Here is how the test worked. Seven questions, each with one answer that code can compute. Each model got every question ten times, as ten separate requests, with default settings. Code marked every reply, and every raw reply is kept.

**C04** First question: what day of the week was the fourth of July, twenty nineteen? It was a Thursday. GPT-OSS 120B said Thursday ten times. GPT-OSS 20B, eight. Qwen, two, and it named five different weekdays. Allam never did: Sunday eight times, Saturday twice.

**C05** Next, spell the word mountain backwards. The answer is n, i, a, t, n, u, o, m. GPT-OSS 120B got it ten times. Qwen never did, and gave eight different spellings in ten asks. This is one of them.

**C06** Two more. Days from the twenty-seventh of February to the second of March, twenty twenty-four: four. GPT-OSS 120B, ten of ten. GPT-OSS 20B, three. Qwen, two. Allam, one. And twenty-six point two miles is forty-two point two kilometres. Both GPT-OSS models got it every time. Qwen said forty-two point one, ten times. None of Allam's ten replies said forty-two point two.

**C07** Here is the full score sheet, as the run recorded it: right answers out of ten, for each of the seven questions. The two GPT-OSS models were steadier. But steady is not the same as right.

**C08** Now a different measure: did a model give the same answer all ten times? Green means yes. GPT-OSS 120B: all seven questions. GPT-OSS 20B: four. Qwen: two. Allam: one.

**C09** But the same answer is not always the right one. We asked which of pear, plum, peach, pomegranate and papaya comes first alphabetically. The answer is papaya. Allam said pear, all ten times. Qwen gave the same wrong kilometre figure ten times. Steady does not mean right.

**C10** So, how far can you trust the same answer twice? On this test, only GPT-OSS 120B was right every time: seventy out of seventy. The other models gave different answers to the same question, and two of them gave one wrong answer ten times. If an answer matters, check it, and do not take repetition as proof. These are the limits of this test: four models, seven questions, ten asks each, one day, default settings.

## 7. Beat-by-beat structure, scene durations, visuals and footage/image requirements
Durations are estimates from word count; the voice track sets the real ones.

| Beat | Part | Start | Dur | Words | Visual | Footage / image requirement |
|---|---|---|---|---|---|---|
| C01 | cold open | 0:00 | 10.3 s | 33 | Real prompt and the stored reply as a chat panel, white editorial layout | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |
| C02 | cold open | 0:10 | 11.6 s | 37 | Side-by-side results for the four models, counted right answers | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |
| C03 | the test | 0:22 | 12.5 s | 40 | Flat diagram of the test: one question, ten asks, four models | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |
| C04 | the questions | 0:34 | 13.4 s | 43 | Grid of the ten stored replies per model, wrong ones marked | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |
| C05 | the questions | 0:48 | 12.2 s | 39 | Real prompt and the stored reply as a chat panel, white editorial layout | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |
| C06 | the questions | 1:00 | 19.1 s | 61 | Side-by-side results for the four models, counted right answers | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |
| C07 | the questions | 1:19 | 11.3 s | 36 | Light-theme results table (no dark green terminal) | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |
| C08 | the questions | 1:30 | 9.1 s | 29 | Grid of the ten stored replies per model, wrong ones marked | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |
| C09 | the questions | 1:39 | 14.7 s | 47 | Real prompt and the stored reply as a chat panel, white editorial layout | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |
| C10 | verdict | 1:54 | 23.4 s | 75 | Verdict card with the run's own limits on screen | Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken. |

## 8. Motion and transitions
- Clean white editorial layout: strong headline hierarchy, one number per scene, no purple gradient, no dark green terminal.
- Real prompt and real reply typed in as stored; wrong replies marked in red, correct in green, with the ten replies shown, not summarised.
- Cuts on the beat of the bed at sentence starts; floating labels enter by quick fades (reference).
- No decorative card where a real capture can be shown.

## 9. Music and SFX direction
- Voice: en-US-AndrewNeural (config), energetic, about 3.3 words per second (reference ~3.2 to 3.5, model analysis).
- Bed: lo-fi/hip-hop bed ducked under the voice (reference). The episode uses its own bed setting; track not chosen.
- SFX: none for UI actions in the body (reference); optional short tick when the counted number appears.
- No listening QA has been done.

## 10. Re-hooks and progression
- After each question the next one is teased by its result ('the next one is worse').
- The verdict reopens with the limit, then the comment question.

## 11. Payoff and ending
C10: only one model gave the same right answer ten of ten on every question; the verdict states the run's limits.

## 12. Call to action
Comment question only: 'What should we test it on next?'

## 13. SEO
- Title: We Asked 4 AI Models the Same Question 10 Times
- Description:

```
We asked four chat models the same seven questions ten times each. One was right every time. The others changed their answer from one try to the next.

The run is public: https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47221594144. Models were hosted on Groq with default settings; this is a small test, not a ranking.

#AI #ChatGPT #LLM #AITested
```
- Hashtags: #AI #LLM #AITested
- Tags: AI test, LLM consistency, GPT-OSS, Qwen, Allam, Groq, AI accuracy

## 14. Thumbnail concept
White editorial thumbnail with the real result: '10 / 10 vs 0 / 10' over a stored reply. No green terminal.

## 15. Asset and rights ledger
| Asset | Needed for | Source / candidate | Rights status | Fallback if unavailable |
|---|---|---|---|---|
| Stored replies (consistency-2026-12.json) | all chat, grid and compare beats | https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47221594144 | our own data | n/a |
| Capture of the GitHub Actions run page | evidence beat (not yet planned in the episode) | https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47221594144 | our own page | stored replies only |
| Model provider pages (Groq model list) | optional context beat | console.groq.com | screenshot of a public page, credit on screen; not captured | omit |

## 16. Similarity to the reference formula (rubric total 69 / 100)
| Component | Weight | Score | Why |
|---|---|---|---|
| Topic angle and promise | 10 | 8 | Result-first evidence promise, our own test rather than a news item. |
| Hook architecture | 15 | 8 | Opens on the real prompt and reply; no montage because there is no footage to montage. |
| Narrative progression | 15 | 11 | Question, counted result, verdict; the reference explains a trend, ours tests a claim. |
| Scene pacing | 10 | 6 | Reference changes every 5.3 s; our beats are 20 to 30 s. Needs sub-beats. |
| Visual sequence and assets | 15 | 9 | Real replies on screen; no real third-party site captures. |
| Evidence placement | 10 | 9 | Every number from the run, limits on screen. |
| Motion and composition | 5 | 4 | Light editorial layout in place. |
| Audio and transitions | 5 | 3 | No SFX policy fits, nothing listened to. |
| Payoff and ending | 5 | 4 | Verdict with limits. |
| Packaging | 10 | 7 | Number-in-title packaging; no CTR data. |

As prepared: 69 of 100, below 85. The draft runs 440 words, about 2.5 to 3 minutes against the 5 minute target and the 14 minute reference, so pace and length are the biggest gaps.

## 17. Open blockers
- Draft is 440 words (about 2.3 min at 3.3 wps), not 5 min: either add a captured explanation section or state the shorter length.
- The 'AI long re-render' run 47240205476 from an earlier phase was never inspected.
- A failing tests workflow was seen on lfr/ai-tested-consistency; cause not diagnosed in this phase.
- No real third-party captures taken; capturing public pages needs a browser step (not run here).
- Light terminal scene is committed (2320a808e) but not yet shown in a rendered frame in this phase.

## 18. Expected full-render time
Not measured in this phase. Target under 20 minutes; the earlier consistency render's duration was not recorded here.
