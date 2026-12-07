# Moon scripting framework: structure only, for our four channels

Date of study: 2026-12-07. Branch: recovery/production-2026-12.

## 0. What this document is, and what it is not

This is a study of structure and pacing. It is technique study only. It does not copy any Moon script, claim, wording, image or branding, and nothing in it is a fact about the world that a video of ours could repeat. Every fact, statistic, quote, date or claim in a script of ours must still come from our own fetched or searched research, and every claim must trace to `sources_used`, with every URL in `sources_used` present in the research artifact (`scripts/gate-script.js`, `CHECK-REGISTER.md` SCR-14). Nothing below relaxes that rule. If a research pass cannot ground a beat, the beat is dropped, not filled from general knowledge.

The framework in section 5 is a shape for sourced material. It contains no content.

## 1. Evidence base and its limits

Everything said about Moon's scripts rests on these inputs and no others:

- Auto-generated caption transcripts of ten Moon videos, stored in `docs/moon-study/transcripts/`. These are machine text with whole-second timestamps. They contain recognition errors, and five of the ten have almost no punctuation.
- Sampled stills and frame-difference scene-cut counts from the earlier stages of the study (`docs/moon-study/stills/`, `docs/moon-study/scenes/`, `docs/moon-study/analysis/`). The cut detector is blind to dissolves and other soft transitions, so cut counts are lower bounds on visual change.
- Public view counts only. No analytics, no retention data.

I did not watch or hear any of these videos. Statements about delivery, tone, music, emphasis or voice are not made, because captions cannot support them. Where the text below says "opens with" or "ends with", it describes what the caption text says at that timestamp. Transcript content is paraphrased in this document by design.

The ten videos are: TikTok, Truman, 1984, Dubai, American Psycho, Porn, BlackRock, Discord, Instagram and South Africa (slugs as in `docs/moon-study/REFERENCE-VIDEO-INDEX.md`). Ten is a small sample from one channel. Nothing here shows that any of these patterns causes views.

## 2. Measurement method

The script is `docs/moon-study/measure-transcripts.py`. Run `python docs/moon-study/measure-transcripts.py` from the repository root; it prints JSON.

- Each caption line is parsed from the `[HH:MM:SS] text` format.
- Words are whitespace tokens. Tokens such as `[music]` and `>>` are counted. The effect is under 1 percent.
- Words per minute (WPM) is words divided by the speech span, where the span is the last caption timestamp minus the first. Sponsor reads and pauses are inside that span, so WPM is a pacing figure for the whole video, not a speaking rate. Window boundaries are accurate to roughly plus or minus 2 seconds because timestamps are whole seconds.
- "First 30 s" is words with a timestamp under 30 seconds divided by 30 seconds. "Thirds" splits the span into three equal parts. Min and max are the slowest and fastest whole minute.
- Numeric tokens per 1000 words counts tokens containing a digit. Captions may spell numbers out, so this undercounts numerals in speech.
- Sentence statistics are computed only for files with at least 150 sentence-ending marks, because sentence boundaries come from the machine punctuation. Five files qualify: Discord, Instagram, Porn, South Africa and TikTok. For the other five (1984, BlackRock, Dubai, American Psycho, Truman) sentence length is not measured and no figure is given.
- Sentences are split on a full stop, question mark or exclamation mark followed by space and a capital letter. Abbreviations and machine errors will cause some mis-splits. Treat sentence figures as approximate.

### 2.1 Pacing results (all ten videos)

| Video | Words | WPM overall | WPM first 30 s | WPM by thirds | Slowest / fastest minute | Numeric tokens per 1000 (overall / first 60 s) |
|---|---|---|---|---|---|---|
| 1984 | 10864 | 217 | 200 | 214 / 213 / 225 | 191 / 255 | 5.2 / 10.0 |
| BlackRock | 3198 | 206 | 202 | 208 / 212 / 198 | 181 / 263 | 15.3 / 24.0 |
| Discord | 4720 | 197 | 192 | 195 / 195 / 202 | 166 / 222 | 20.6 / 60.6 |
| Dubai | 3505 | 210 | 192 | 218 / 210 / 203 | 175 / 232 | 10.6 / 9.5 |
| Instagram | 5116 | 218 | 218 | 223 / 215 / 214 | 192 / 237 | 16.2 / 29.9 |
| American Psycho | 3321 | 190 | 194 | 196 / 189 / 186 | 147 / 226 | 6.0 / 5.1 |
| Porn | 4066 | 203 | 188 | 207 / 203 / 198 | 169 / 237 | 18.0 / 9.7 |
| South Africa | 2934 | 182 | 178 | 183 / 176 / 187 | 154 / 221 | 23.9 / 27.9 |
| TikTok | 5896 | 182 | 198 | 188 / 186 / 172 | 86 / 233 | 9.0 / 9.7 |
| Truman | 4539 | 227 | 242 | 224 / 223 / 232 | 206 / 248 | 2.0 / 4.3 |

Reading of the numbers:

- Overall pace runs from 182 to 227 words per minute with a median of about 204.5. This is fast, and it is steady: the three thirds of each video differ by at most about 15 WPM in nine of ten videos (TikTok's last third is lower, 172 against 188 and 186).
- The first 30 seconds are not systematically faster or slower than the whole. Moon does not appear to sprint at the start; the hook is dense in claims, not in speed.
- TikTok's slowest minute is 86 words. That is far below its other minutes and is probably a sponsor card or a pause, but I did not verify that.
- Numeric density varies widely (2.0 to 23.9 per 1000). It is highest where a video leans on figures (South Africa, Discord, BlackRock). Discord's first minute is 60.6 per 1000, the densest opening in the set, so a numbers-first opening is one of several openings Moon uses, not the rule.

### 2.2 Sentence length (five punctuated videos)

| Video | Sentences | Mean words | Median | 90th percentile | Share of 6 words or fewer | Share of 25 words or more | Questions | Questions per 10 min | Questions in first 60 s |
|---|---|---|---|---|---|---|---|---|---|
| Discord | 270 | 17.5 | 15 | 32 | 9% | 19% | 14 | 5.9 | 3 |
| Instagram | 297 | 17.2 | 16 | 27 | 8% | 16% | 7 | 3.0 | 0 |
| Porn | 179 | 22.7 | 18 | 45 | 9% | 37% | 5 | 2.5 | 1 |
| South Africa | 158 | 18.6 | 16 | 32 | 11% | 20% | 4 | 2.5 | 1 |
| TikTok | 357 | 16.5 | 14 | 31 | 13% | 19% | 20 | 6.2 | 0 |

Reading of the numbers:

- Typical sentences are 14 to 18 words at the median. Very short sentences (6 words or fewer) are only 8 to 13 percent, so this is not a staccato style. Long sentences of 25 words or more are 16 to 37 percent. The rhythm comes from a steady medium-length sentence with periodic long ones, not from punchy fragments.
- Questions are rare: 2.5 to 6.2 per 10 minutes. Most are rhetorical. Only Discord opens with a question. The questions that appear in the first minute are few (0 to 3). This matters for us: our own Hidden Past template is "curiosity-gap" and Moon's captions do not show heavy question use. A curiosity gap in these captions is built mostly from a stated thesis with a withheld explanation, not from interrogatives.
- Connective density per 1000 words across all ten files, as counted: "but / however / yet" 5 to 10; "you" 6 to 20; "I" 1 to 19 (Porn is 19 and American Psycho 11, so those two are first-person heavy; Dubai is 1); "this is why / that's why" 0 to 2; "now" 1 to 8. The contrastive turn ("but") is the most reliable connective across the set. First-person presence is a per-video choice, not a channel constant.

### 2.3 One comparison with our own writing

For scale only, I ran the same sentence splitter on the written narration of our Hidden Past Chagos package (`docs/batch-2026-12/phase-b/packages/HP-L1-chagos.md`, section 6, paragraphs V01 to V15). This is written text, not a captioned recording, so it is not a like-for-like comparison with the table above.

- 1006 words, 48 sentences. Mean 21.0 words, median 21, 90th percentile 33.
- 2 percent of sentences are 6 words or fewer. 37.5 percent are 25 words or more. Two question marks in the whole narration.
- The package states 6:42 at 2.5 words per second (150 WPM). That is a planning estimate in the package, not a measured recording, and final timing comes from the voice track.

What this suggests, with the sample-size caveat: our script has longer and more uniform sentences than the punctuated Moon captions (median 21 against 14 to 18; almost no short sentences), and its planned pace of about 150 WPM is well below the 182 to 227 WPM seen in Moon's captions. Whether either gap matters for a viewer was not tested. A lower pace suits a map-and-archive format where the picture needs time to be read, so I do not recommend matching 200 WPM. I do recommend mixing in short sentences, which our drafts almost never use.

## 3. How Moon structures a video (captions only)

All of this is paraphrase of caption structure.

### 3.1 The first 30 seconds

The ten openings fall into a handful of types:

- Thesis first, as a stacked run of claims: BlackRock, Truman, 1984 (1984 uses a second-person "imagine if" hypothetical followed by a question that asks whether the situation sounds familiar).
- Question first: Discord.
- Personal confession: TikTok.
- Contrarian command: Dubai.
- Warning thesis: American Psycho.
- Time-travel contrast, past against present: South Africa.
- A surprising present-tense claim followed by a comparison: Porn.
- A "used to be good, then changed" arc: Instagram.

Common features across all ten: a position is stated within the first lines; the subject of the video is named almost at once; nothing in the first 30 seconds is a channel intro or a greeting that the captions show; pace is the same as the rest of the video. A re-hook, meaning a second reframing or promise, appears around 0:56 to 1:40 in the videos where it is visible.

### 3.2 Escalation and middle structure

The clearest minute-by-minute read is the BlackRock analysis. Its sequence is: a claim stack; an origin and history section; a mechanism section (how the thing works); a sponsor read; an expansion of power into other areas; a political escalation; the payoff. The other videos follow the same general shape of claim, then origin, then mechanism, then widening consequences, then a restated thesis. I have not verified this on all ten at minute level, only on BlackRock, Truman and the cross-video summary in `docs/moon-study/analysis/CROSS-VIDEO-PATTERNS.md`.

Escalation is carried by scope widening (from one company or app to society or politics) rather than by faster talking, given the flat pacing in section 2.1.

### 3.3 Repetition devices

Anaphora and triads ("It lies in... It lies in...", "more divided than ever, weaker than ever"), a thesis restated in both the first and last minute, and chains of "that's why" sentences. In the five punctuated files, "this is why / that's why" density is low (0 to 2 per 1000), so these chains are occasional.

### 3.4 Sponsor reads

Position as a fraction of runtime, from the caption timestamps:

- South Africa about 28 percent (4:30 to 6:07)
- Porn about 38 percent (from 6:57, a QR card at 7:39)
- BlackRock about 45 percent (6:40 to 7:57)
- Instagram about 53 percent (12:34 to 13:44)
- American Psycho about 77 percent (13:40 to 15:18)
- Discord about 93 percent (22:30 to 23:57)
- Truman, 1984, Dubai and TikTok: none found in the captions.

Six of ten have a read, and their position varies from about a quarter to nearly the end, so there is no fixed slot. Each read ends with a spoken return to the video and uses a link, a code or a QR card. We have no sponsors on any channel, so this section is background only.

### 3.5 Calls to action

1984 has a self-promotion for a weekly emailed essay at about 22:19 and again at the end. Truman, Instagram and Discord have membership or Q and A pitches (one includes a monthly price; that offer is Moon's own and is not to be reproduced). TikTok ends on an instruction to delete the app. Dubai, Porn and South Africa have no end CTA in the captions. The end of the video is therefore usually the thesis or a warning, and a CTA is present in only about half.

### 3.6 Payoffs

A speculative moral (BlackRock, "perhaps..."); anaphora and triads (TikTok); a prediction that a facade will crumble (Dubai); a thesis restated as a systemic warning (South Africa, Porn); a summary of what a film means (American Psycho). The payoff is usually a restatement of the opening thesis at larger scope. Several are opinion or prediction, which is a different kind of statement from a sourced fact. Our scripts must keep sourced statements and opinion visibly separate.

## 4. How script beats line up with visual changes

Source: the Truman per-video analysis and the cross-video summary (stills and frame-difference cut counts, not live viewing).

- In hooks, each caption phrase is tied to a new image every 1 to 4 seconds.
- Kinetic type appears on key words, year counters on dates, and screenshots with a highlighter on quoted sources.
- A named expert or person gets a label card on first introduction.
- Detected cut cadence across the ten is 3.1 to 14.2 shots per minute, median about 9.5. Because the detector misses soft transitions, the true rate is higher.
- A payoff is often a plain footage frame with the type stripped away.
- Escalation is shown by faster cutting, a bigger wall of clips, or a colour tint change.

The lesson for us is the alignment, not the look: a new claim gets a new picture, a date gets a visible date, a quote gets a visible quote, and the end is visually quieter than the middle. Our rule from memory still applies: every scene needs its own distinct visual and never text alone.

## 5. Reusable framework for our channels

### 5.1 The evidence ledger comes first

Before any beat is written, build a ledger from the research artifact. One row per atomic claim: claim text as the source states it, the source URL, the date retrieved, and whether it is a fact, a quotation, a figure or a disputed claim. A beat may only be written from ledger rows. A beat with no row is cut. The schema field `sources_used` (at least 2 entries, `schemas/script.section.json`) is the ledger's URL set, and `scripts/gate-script.js` checks the URLs against the research artifact. Opinion or prediction must be flagged as such in the script, attributed to a named source or to the channel's own reading of the evidence, never presented as sourced fact.

### 5.2 Beat map (applies to all channels)

Map onto the existing schemas: `hook` is 30 to 220 characters and `sections` is 3 to 7 entries, each with a `voiceover` of at least 40 characters and an optional `visual_cue`.

1. Stake and thesis (0:00 to about 0:30). State what the video is about and what the viewer will be able to explain by the end, using only ledger claims. Name the subject at once. No greeting and no channel intro.
2. Withheld explanation. Promise the answer to a specific question and delay it. In Moon's captions this is mostly a thesis with a missing "how" rather than a string of questions, so do not stack interrogatives.
3. Re-hook at about 1:00 to 1:40. A reframing or a narrowed question, so a viewer who has taken in the setup has a new reason to stay.
4. Origin or context section. Dated, sourced.
5. Mechanism section. How the thing works or how the decision was made. This is where evidence-heavy beats live.
6. Widening consequences. Scope grows. Mark where the sources stop and where inference begins.
7. Payoff. Restate the thesis at larger scope, in terms the ledger supports. Say plainly what is still unresolved or unknown.
8. Close. One optional CTA, which for us is a question for comments or a link to a related video of ours. No sponsor slot.

### 5.3 Sentence and pace rules

- Mix sentence lengths on purpose: a medium sentence as the default (about 14 to 20 words), a short sentence (6 words or fewer) for each turn or key fact, an occasional long one only when it carries a list from one source. In the Chagos draft only 2 percent of sentences are short; aim for noticeably more.
- Use the contrast word at turns. Moon's captions use "but / however / yet" at 5 to 10 per 1000 words.
- Use questions sparingly and for real questions the video then answers. About 2 to 6 per 10 minutes is the observed Moon range; our Chagos draft has 2 in about 7 minutes, which is within it.
- Pace is the voice track's job. Do not target Moon's 180 to 230 WPM for map or archive formats; set it from how long the picture needs to be read, and check the timing after TTS.
- Repetition is allowed as a structural device (the thesis in the first and last minute, a three-part list), never as a way to pad a thin source set.

### 5.4 Beat-to-visual rule

For every beat, the script row gets a `visual_cue` that names a real asset we hold or will fetch, and a source for it: archival photograph with credit, map from open data, screenshot of a page we fetched. Dates get on-screen dates; quotations get the quoted text on screen with its source; named people and places use real verified photographs only, and fall back to a graphic when none can be verified. Introduction of a named person or institution gets a label. Cut rate may rise with scope, but the cut must not make a claim the source did not make.

### 5.5 Per channel

Hidden Past (documentary maps and archival). Template in `config/channels.json`: curiosity-gap hook, 5 sections, reveal at 60 to 70 percent, closing reflection, investigative-revelatory tone. Use the beat map with the reveal placed at 60 to 70 percent. Open on the present-day stake, then the question, then slow map sequences with a credited picture per dated beat. Add the short-sentence turn at each date change. Every place and date comes from the ledger; every image needs a credit line in the credits file.

Rival Lines (football data analysis). Open on the single number or comparison the video turns on, taken from the fetched data, with its source and the date the data covers. Origin becomes "what was measured and how"; mechanism becomes "what the numbers show"; widening consequences become "what the numbers do not show". State the sample, competition and period every time a figure appears. Clubs and players are named only from the data fetched. Opinions about what a team should do are labelled as opinion.

The Last Clause (legal and consumer explainers). Open on the situation the viewer is in and the rule that applies, quoted or cited from the fetched statute, regulator page or ruling. Mechanism is "what the clause or rule actually says and who enforces it". Every legal statement carries its source, jurisdiction and date. Say plainly that the video is explanation, not legal advice, and where the sources stop. Note the renderer for this channel is not in Git, so visual claims for it cannot be checked from the repository.

AI Tested (AI testing). Follow the locked format in the project notes; this framework only adds the claim discipline. Open on the test and its stated result, and show the method before the result. Every number comes from a run we actually performed and logged, with the prompt, the model name and version, the date and the output kept as evidence. If a test was not run, no result is stated. No comparison claim without both sides run under the same conditions.

## 6. Checks to add to the review of any script written from this framework

These are review questions, not new check IDs; `CHECK-REGISTER.md` stays the single source for IDs and any new gate would need to be added there, in the existing namespace.

- Does every sentence with a fact, number, date or name map to a ledger row?
- Is every URL in `sources_used` present in the research artifact?
- Are opinion and prediction labelled as such?
- Does every beat have a distinct, sourced visual?
- Does the opening name the subject and the thesis in the first 30 seconds?
- Are there short sentences at the turns?

## 7. Limits stated plainly

- Captions only; no audio heard, no video watched, no retention data.
- Ten videos from one channel; no evidence that any pattern drives views.
- Sentence statistics cover five of ten videos; the others are unpunctuated.
- WPM includes sponsor reads and pauses, and is accurate to about 2 seconds per window.
- The Chagos comparison is written text against captions of speech.
- Visual alignment is from stills and cut detection, which misses soft transitions.
- The framework is structure only. No content, claim, figure or wording in it may be reused in a video; content comes from our own sourced research.
