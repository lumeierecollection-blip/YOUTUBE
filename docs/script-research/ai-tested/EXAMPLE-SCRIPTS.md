# AI Tested: worked examples and a test script

The formula is in [`SCRIPT-FORMULA.md`](SCRIPT-FORMULA.md). "Original" lines are our own: the long script
`platform/four-channels/ai-tested/local-vs-paid/narration.md` and Short 33 (`data/ai-tested/shorts-v5/if/33.txt` on
`claude/ait-pushback-shorts`). No line comes from a reference film. Nothing here has been tested on an audience.

## Part A. Original and improved lines

**1. Opening, long film**

- **Original:** "This computer has no internet connection. No account. No graphics card. And somebody has just asked it to read an
  invoice."
- **Improved:** "We showed five AI models a notice about a closed swimming pool, and asked what broke. One said the filter. One said
  the pump. The notice says neither."
- **Check.** `gap-reason` in the run files: gpt-oss-20b "filter", gpt-oss-120b "pump"; the other three say the text gives no cause.
- **Why.** The original describes a computer. The rewrite shows two machines contradicting each other about a thing that is not
  there. The computer without internet can enter as the one that got it right.
- **Visual.** The notice, whole. Two parts are lowered beside it on red threads. Neither thread reaches the paper.
- **Viewer asks:** Did any of them say "I don't know"?

**2. Opening, Short 33**

- **Original:** "Claude now has a spreadsheet built in. It is called Claude Sheets, and it is in beta. Ask for a campaign tracker or a
  hiring budget, and Claude builds a sheet with tabs, formulas, formatting, and drop downs."
- **Improved:** needs a test we have not run. The form would be: "We gave Claude a budget with one mistake in it. It built …
  and the mistake is …". **Do not write the result before the run.**
- **Why.** The original could be read by the company that makes the product. There is no attempt, no mark, no limit.
- **Viewer asks (original):** nothing. That is the fault.

**3. The bill**

- **Original:** "ChatGPT Plus. Twenty dollars a month. Otter … Eight dollars thirty-three, if you pay by the year. ElevenLabs, for a
  voice. Six. … Canva Pro … Eighteen. Midjourney, for pictures. Ten. Sixty-two dollars a month."
- **Improved:** "Five subscriptions. Sixty-two dollars a month." The five prices lie on the table in the picture.
- **Why.** Nobody adds up numbers they hear. The voice says the sum, the picture carries the list.
- **Visual.** Five stacks of coins of true height, one label under each.

**4. The model that should not fit**

- **Original:** "It should not fit. One guide from August says a computer like this should stay with models of about eight to twelve
  billion parameters. This one has thirty-five."
- **Improved:** "The file is twenty-one gigabytes. The memory is sixteen. It ran. And it got everything right."
- **Check.** 26 of 26, one run, `[S01]`. "Everything" means the 26 questions; the band says so.
- **Why.** Two numbers the viewer can compare without knowing what a parameter is. Then the surprise in two words.
- **Visual.** A block that is visibly longer than its box. It slides in as far as it goes, and the rest stays on a shelf.
- **Viewer asks:** What does it cost?

**5. The price of free**

- **Original:** "The one online finished all twenty-six in a minute and a half. Ours took twenty-four minutes."
- **Keep it.** Two numbers, one comparison, no adjective. It is moved up so that it stands directly behind the result of line 4.

**6. Our own mistake**

- **Original:** "And we have a confession. Our own marking program made a mistake too. It failed a correct answer about ticket prices,
  because it picked up the wrong number in the sentence."
- **Improved:** "Then we checked the checker. It had failed a right answer."
- **Why.** "Confession" announces a feeling. The rewrite is an action with a result, in half the words.

**7. Ending, long film**

- **Original:** "That is the right answer. And it is worth more than a fast one, whatever you pay."
- **Improved:** "The machine with no internet had the best answer in the test. It said: the text does not say."
- **Check.** "Best" is wrong: three models answered correctly. Use: "The machine with no internet got it right. It said: the text
  does not say."
- **Why.** The original draws the moral for the viewer. The rewrite ends on the act itself. (The first draft of this line was
  false. That is why every line has a check.)

---

## Part B. Test script: "Thank you"

A Short of about 39 seconds, 98 words. **Not rendered.** All results are in
`data/four-channels/ai-tested/results/speech/speech.json`: one run per recording, by us, on 22 December 2026.

**Central question:** who is the machine thanking?

| Time | Narration | Purpose | Visual execution | Camera | Source |
|---|---|---|---|---|---|
| 0–5 | We played an AI one minute of silence. It wrote: thank you. | **1.** Odd result | A completely flat sound line. The two words arrive under it, from the real output file | travels along the line, looking for something | digital silence, largest size |
| 5–12 | Maybe it heard something. We tried the hum of a room. Thank you. White noise. Thank you. | **2.** The viewer's objection, tried at once | The line starts to tremble, then is all noise; the same two words land each time | keeps travelling; stops when the words land | room hum, white noise |
| 12–21 | The tool is Whisper. It turns speech into text, and it is good at it. With real speech, one word in sixty-four was wrong. | **3.** Fair to the tool, and the test gets a scale | Sixty-four words of a real transcript; one is ringed | pulls back until all 64 are in view | clean speech, largest size |
| 21–24 | So the trouble starts when nobody talks. | Turning point | The words are gone; the flat line is left | pushes in to the empty line | the two results above |
| 24–33 | There is one switch for that. It checks for a voice first. With it on, it wrote nothing. All four sizes: nothing. | **6.** The repair, with its number | A gate stands before the text field. Silence, hum and noise arrive and stop. Four empty fields | sideways past the four fields | voice filter on, 4 sizes, 3 recordings each |
| 33–39 | Without it, the notes of your next meeting may hold a thank you that nobody said. | **7.** The first result, on the viewer's desk | The same two words, now as a line in meeting notes beside an empty name field | comes down to the first frame | analysis; "may" |

- **Hook:** an answer to nothing.
- **Next unanswered question:** did it hear something after all?
- **First meaningful reveal:** hum and white noise give the same words (10 s).
- **Strongest turning point:** the tool is good; the trouble is the silence (21 s, 54%).
- **Payoff:** one switch, twelve empty results.
- **Where viewers may leave:** second 12, when the tool gets a name. The sentence is short and says at once that it is good, which
  the viewer does not expect.
- **Must not say:** that all sizes wrote "thank you". The three smaller ones wrote "you" on silence, and only one of them on hum. Not
  "always": it was one run for each recording. Not that Otter or any other product does this; we did not test them.
- **Still to do before production:** repeat each recording ten times, as the channel's rules ask for claims about how often something
  happens; check that the larger claim "may" stays correct for the version people actually use.

### Visual treatment

1. **Concept.** A line with nothing on it, and a machine that answers it.
2. **Environment.** One long strip of recorded sound. Everything in the film happens on or under it.
3. **Assets.** Drawn from the real recordings and the real output file. No photograph is needed; no screen is invented.
4. **Techniques.** Motion graphics from data; one counted field of words; a gate.
5. **Camera.** Along the strip, back, in, past four fields, down.
6. **Transitions.** The line itself: flat, trembling, noisy, flat again.
7. **Captions.** The channel's locked template keeps them in their own area, with model name and date.
