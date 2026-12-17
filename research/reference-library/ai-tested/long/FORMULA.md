# AI Tested: long-form FORMULA

Format: long (8 to 35 minutes). Channel in the library: `ai-tested`. This folder holds two long-form reference channels as separate sections: AI Explained (video ids `AEL_`, source channel aiexplained-official) and bycloud (video ids `BCL_`, source channel bycloudAI). They share a topic area (frontier AI news and research) but their production methods differ sharply, so they are not merged into one average. A new AI Tested long-form script picks one of the two sections as its formula, or states which invariants it takes from each.

The aggregate rests on four AI Explained videos and three bycloud videos. These are small samples. Every number is a range over those videos, not a population estimate. A statement tagged "inferred" is a judgement, not a measurement.

Do not copy footage, script, music, thumbnails, screenshots or paper figures from these videos. The invariants describe structure, not content. The evidence devices listed below are device types. A new video must capture or render its own pages and diagrams.

Per-video files are in `blueprints/<ID>/` (`script-map.json`, `visual-timeline.json`, `edit-blueprint.json`). Packaging is in `ai-explained__packaging.json`, `ai-explained__thumbnail-blueprint.json`, `bycloud__packaging.json` and `bycloud__thumbnail-blueprint.json`.

## Evidence limits (apply to both sections)

- Frames were reviewed only as contact sheets at one frame per 12 to 20 s. Short inserts between the sampled frames may be missing. Visual-timeline rows group several sampled frames.
- Cut detection is a light ffmpeg scene pass (threshold 0.30, 320 px frames). It reports hard cuts only. It misses scrolls, zooms, highlighter moves and the gradual motion inside animated diagrams. For AI Explained the cut statistics are not real pacing. For bycloud, long gaps between hard cuts are animation runs.
- ASR is SenseVoice small int8. It emits few punctuation marks on long lines, so sentence-length statistics are unreliable (`sentence_stats_reliable` is false everywhere). Words, words per minute, line breaks and first-30-second counts are usable. Names in the ASR text are partly garbled. Question counts count "?" characters in the ASR text and are rough.
- Audio, music, sound effects and loudness were not reviewed.
- Descriptions, tags and chapters were not fetched. Thumbnails were viewed as one 3x3 sheet per channel.
- No retention, click-through or impression data exists. None is claimed.

---

# Section A: AI Explained (AEL)

## A1. Measured aggregate

| Measure | 583Th | J3lj | Spuza | wzY2 | Range |
|---|---|---|---|---|---|
| Duration (s) | 1901 | 1493 | 1745 | 875 | 875-1901 |
| Words | 5584 | 4680 | 5093 | 2624 | 2624-5584 |
| Words per minute (speech time) | 180.5 | 190.6 | 179.7 | 185.9 | 180-191 |
| First speech (s) | 0.10 | 0.07 | 0.04 | 0.04 | at most 0.1 |
| Words in first 30 s (prorated) | 78 | 75 | 81 | 83 | 75-83 |
| "?" in ASR text | 6 | 1 | 7 | 4 | 1-7 |
| Sponsor shout-out | 1558-1592 s | none | none | none | optional, mid-late |
| Patreon or own-video mention | none | description link | about 688 s | about 799 s | in 3 of 4 |
| Sign-off | thank-you | thank-you | thank-you | thank-you | fixed in all 4 |

Light-pass hard cuts were 28 to 58 per video (mean gap 29.6 to 57.6 s). Treat that only as "the picture seldom hard-cuts". The real rhythm, read from sampled frames, is a new page, chart or post about every 12 to 30 s, with a few long holds.

Titles (40 collected): mean 58.6 characters (23 to 96), question mark in 6 of 40, a digit in 26 of 40. Recurring patterns: "{Model and version}: {what the release shows}" (10 of 40), "{Lab or leader} says '{quoted claim}'" (7 of 40), "{N} details you may have missed" (4 of 40). Alarm sits in quoted lab statements, not in the narrator's adjectives.

Thumbnails (one sheet, observed): plain white background, one to three words in black condensed capitals between two thick black bars, one or two real-person photos at the side edges, about 35 percent negative space.

## A2. Hook structure (first 30 s and first 100 s)

1. Speech starts at once (first speech at most 0.1 s). No logo sting.
2. The first sentence states the news or the thing under examination, in a flat declarative register.
3. The hook then proves effort or sets up a conflict, by one of four observed routes:
   - Credentialed briefing (583Th): two releases in 24 hours, then what was read (a 264-page card, early-access tests, a second independent source) and a three-point TLDR.
   - Quote-first (J3lj): one widely seen social post, then a promise to explain the reasoning behind it in simplified form.
   - Event plus thesis (Spuza): the release has arrived, the title's thesis is stated, and the viewer is warned that opinions formed on older models are stale.
   - Scenario versus reality (wzY2): a familiar science-fiction picture, a one-line rebuttal, then the real headline.
4. 75 to 83 words in the first 30 s (about 150 to 165 words per minute in the hook, slower than the 180 to 191 of the body).
5. The hook closes with a stated plan within 80 to 101 s ("we begin with ..."). The hook is 80 to 101 s long.

## A3. Section architecture

All four videos have the same skeleton:

1. Hook with stated plan (0 to about 80-100 s).
2. Primary source on screen at once (system card, disclosure post, social post, model page), shown within the first 20 s.
3. A long run of 8 to 12 evidence beats. Each beat is one source or one finding, introduced by a short sentence that names the source and then read or summarised aloud while its page is held on screen.
4. A turn to safety, monitorability, misuse or incentive stakes in the last 25 to 35 percent of the video. 583Th: evaluation awareness at 1592-1831 s. Spuza: production-monitor evasion at 1502-1700 s. wzY2: open-weight models from China at 708-785 s. J3lj: cybersecurity and biology at 1321-1493 s.
5. A short close: one last implication, optionally an apology for length, a Patreon or related-video mention, then a fixed thank-you sign-off.

There is no recap section and no "in this video we covered" list.

## A4. Reveal order

- Observed: thesis and stakes first; benchmarks and capability evidence in the middle; the safety or misuse implication of the same evidence last. The most alarming primary-source detail (an evasion test, an incident timeline, a canary-string artefact) comes in the final third.
- Inferred: the order within the middle is by source rather than by escalating stakes, so the viewer can follow a document page by page.

## A5. Evidence devices (how tools, interfaces, demos and research evidence appear)

All evidence is captured or screen-recorded material. Almost nothing is original animation or live footage.

- `document` / `screenshot`: lab system-card pages, independent-assessment pages, disclosure posts, white papers and news articles shown full width, with a yellow or green highlighter moving along the line being read. The highlighter is the main device.
- `screenshot`: X posts (often with an embedded chart), leaderboard pages, news articles, quote cards.
- `diagram`: paper charts and benchmark bar charts, one figure held while several axes are discussed (J3lj holds one scaling figure with a yellow "this one" arrow, returning to it about four times); a numeric chart can be held very long (an index chart about 90 s in Spuza).
- `ui_demo`: the benchmark's own task interface (multiple-choice screens, a CAD task, an X-ray question) and the model's generated demos (a weather app, a small game, city renders, a protein shape). They are shown in 10 to 60 s runs, not as a sustained product walkthrough.
- `title_card`: a recurring green news-style card at the start and end of one video.
- Long holds: one dark incident page near-static for about 108 s and about 120 s while the narration walks through the timeline (wzY2); a long article held while read aloud (J3lj).
- Live footage: one seated-speaker clip (about 47 s in J3lj). Everything else is capture.
- Cross-promotion: a thumbnail of the channel's own earlier video shown for about 10 s (Spuza at 690 s, wzY2 at 720 s).
- Quote devices: the narrator reads a statement while the page is on screen; the quote is always visible as text.

## A6. Ending and call to action

- Ending: open implication, then a fixed thank-you sign-off ("thank you so much for watching ... have a wonderful day") in all four.
- Sponsor: one in four videos (583Th, 34 s, about 82 percent of the way through, between argument blocks, link in the description). No sponsor in the other three.
- Own channel: Patreon is mentioned at about 688 s (Spuza), at about 799 s near the end (wzY2); J3lj points to another video in the description. The ask is spoken in a sentence, never an end card (end cards were not inspected).
- No "like and subscribe" request was found in the ASR text.

## A7. Invariants for a new original AI Explained-style long-form script

Each has a check that can be run on the script or on the finished edit.

1. **Speech starts at once.** Check: first speech at or before 0.5 s, no intro before it.
2. **Hook is a flat statement of the news or source.** Check: the first sentence names the model, document or event under examination and contains no greeting or channel name.
3. **Hook length.** Check: 70 to 90 words in the first 30 s; plan stated by 80 to 105 s.
4. **Pace.** Check: 175 to 195 words per minute over speech time, measured with `tools/blueprint/measure.py`.
5. **Length.** Check: 14 to 32 minutes of narration, 2600 to 5600 words. A shorter script is a deliberate departure.
6. **Primary source on screen early.** Check: a named primary source (document, post or release page) is on screen by 20 s.
7. **Source-by-source middle.** Check: the beat list has at least 8 consecutive evidence beats, each tied to a named source.
8. **Every claim has a page.** Check: no claim beat is marked "voice only"; each evidence beat names the capture type (document, screenshot, diagram, ui_demo).
9. **Highlighter as reading aid.** Check: every `document` shot has a highlight or zoom on the line being read; no static page is held more than 130 s without a highlight move or a cut.
10. **Chart holds.** Check: any held chart longer than 40 s has a narrated reason in the script.
11. **Safety or incentive turn in the last third.** Check: one beat with function `reveal` or `escalation` that raises safety, misuse or incentive stakes starts between 60 and 85 percent of the runtime.
12. **Spoken questions rare.** Check: 1 to 7 question marks in the narration.
13. **No recap section.** Check: the last 10 percent of the beats include no summary of earlier beats.
14. **Fixed closing.** Check: the final 30 s contain a thank-you line and no request to like, subscribe or comment. A sponsor, if any, is a single block of 30 to 40 s placed at 40 to 90 percent of the runtime, with a description link.
15. **Own-channel mentions.** Check: at most two, each a single sentence tied to a related video, not placed in the first 25 percent of the video.
16. **Title.** Check: 25 to 90 characters; names the model or document; at most one quoted claim; no more than one question mark.
17. **Thumbnail.** Check: plain background, 1 to 3 words, no more than three elements.
18. **Original capture.** Check: every page, post and figure is captured fresh from its source and logged in the provenance record; none is taken from a reference video.

---

# Section B: bycloud (BCL)

## B1. Measured aggregate

| Measure | cqwKc | mTd3t | oM4ne | Range |
|---|---|---|---|---|
| Duration (s) | 940 | 1191 | 1190 | 940-1191 |
| Words | 2909 | 3747 | 3694 | 2909-3747 |
| Words per minute (speech time) | 191.5 | 189.8 | 187.0 | 187-192 |
| First speech (s) | 0.10 | 0.17 | 0.07 | under 0.2 |
| Words in first 30 s (prorated) | 96 | 98 | 97 | 96-98 |
| Light-pass hard cuts | 163 | 83 | 116 | 83-163 |
| Mean gap between hard cuts (s) | 5.73 | 14.18 | 10.17 | 5.7-14.2 |
| Median gap (s) | 3.95 | 5.75 | 4.71 | 4.0-5.8 |
| Cuts per minute | 10.4 | 4.2 | 5.9 | 4.2-10.4 |
| First hard cut (s) | 2.5 | 7.6 | 4.7 | 2.5-7.6 |
| "?" in ASR text | 2 | 0 | 0 | 0-2 |
| External sponsor | none | 37-121 s (84 s) | 58-136 s (78 s) | 2 of 3, 7 percent of runtime |
| Own-product plug | 125-195 s and 900-925 s | 1107-1177 s | 1120-1175 s | in all 3 |
| Supporter roll and sign-off | 925-940 s | 1177-1191 s | 1175-1190 s | in all 3 |

Long gaps between hard cuts are original animation runs (up to about 250 s in mTd3t at 493-742 s), not static shots. A new picture or animation step appears about every 5 to 12 s from frame samples.

Titles (40 collected): mean 50.1 characters (25 to 68), question mark in 13 of 40, a digit in 14 of 40. Recurring patterns: "The Most {superlative} {thing} {qualifier}" (10 of 40), "{Concept} Explained (Simply)" (6 of 40), "{Actor} Just {did something surprising}" (5 of 40). Register is excited and plain-spoken with intensifiers.

Thumbnails (one sheet, observed): near-black background, one large concept image bleeding off the left half, two to three lines of bold uppercase text in the right half with a key word in green or red, a small outline cloud icon at top right on all three.

## B2. Hook structure (first 30 s and first 60 to 125 s)

1. Speech starts at once (first speech under 0.2 s).
2. The hook sets up why the topic matters, by one of three observed routes:
   - Jargon demystifier (mTd3t, oM4ne): a headline specification or a famous quote that most people cannot explain, plus a promise to explain the essence in plain terms. mTd3t adds a not-sponsored disclaimer.
   - Delayed news (cqwKc): a 111 s concept frame (what language models gained and why robotics was supposed to be harder), then the dated event at 111-125 s.
3. 96 to 98 words in the first 30 s (about 195 words per minute, as fast as the body).
4. An external sponsor read follows the hook in two of three videos at 37 to 58 s, before any explanation. An own-product plug follows it in the third (125 s).

## B3. Section architecture

1. Hook (0 to 37-111 s).
2. Sponsor or own-product plug (37-136 s), 70 to 85 s long.
3. Concept ladder (about 60 to 75 percent of the video): each idea is introduced by a short question or "so" sentence, explained with a custom animated diagram, then shown to fail in a specific way that the next idea fixes. mTd3t: number formats, why four bits is hard, block scaling, outliers, the four-part recipe. oM4ne: shared representation, pixel versus representation prediction, three components, collapse, heuristic fix, principled fixes. cqwKc is a demo ladder instead: what it is, never-trained tasks, simulator demo, bare-hand demo.
4. Evidence block: paper charts and result tables with highlighter, numbers read aloud.
5. Peak and payoff: the strongest result or the hardware or application consequence (the throughput table in mTd3t, a medical application in oM4ne, the wallet example in cqwKc).
6. Own-platform plug of 50 to 70 s, with a discount code in two of three.
7. Supporter roll and sign-off (15 s).

A caveat or heuristic turn appears at 31 to 54 percent of the runtime (mTd3t: outliers break a shared scale at 372 s, 31 percent; oM4ne: the moving average is only a heuristic at 637 s, 54 percent; cqwKc: 59 percent success at 508 s, 54 percent).

## B4. Reveal order

- Observed: the question and stakes first, the building blocks in dependency order, the failure case, the fix, the evidence for the fix, then the consequence or application last.
- Inferred: the order is chosen so that each section is needed to follow the next, so the viewer cannot skip ahead and still follow.

## B5. Evidence devices (how tools, interfaces, demos and research evidence appear)

- `animation`: original dark-background animated diagrams (chips, bit layouts, number lines, encoder boxes, latent blobs, scatter plots, matrices), the main device, in runs of 60 to 250 s without a hard cut.
- Mascot: a cartoon cloud-head mascot stands in for the narrator on a blackboard or as a reaction cutaway, used as a breather between idea blocks.
- `document`: paper pages, abstracts and result tables with green or yellow highlighter, red and green boxes on tables, hand-drawn arrows on bar charts.
- `live`: lab-released demo clips (robot demonstrations with sensor-panel overlays) in 3 to 10 s clips with text chips (cqwKc).
- `screenshot` and `ui_demo`: X posts, a PubMed page, sponsor product screens (terminal and code editor, server-room photo, website banner), the narrator's own course-platform pages.
- `photo`: meme stills as jokes and breathers (several per video in the sampled frames; not counted).
- Text cards: large centred claims, a red or green emphasis word, a promo-code banner.
- Step titles in the top-left corner of diagrams.

## B6. Ending and call to action

- Ending: a payoff line or clarification, an own-platform plug (with a discount code in two of three), a supporter roll, a sign-off. Two of three also carry a newsletter or course plug before the end.
- External sponsor: one block of 78 to 84 s at 37 to 58 s in two of three videos (about 7 percent of runtime). It is sold as a link in the description. In mTd3t a not-sponsored disclaimer for an unrelated company precedes it.
- Own product: course platform in all three, a newsletter in one.
- No "like and subscribe" request was found in the ASR text.

## B7. Invariants for a new original bycloud-style long-form script

1. **Speech starts at once.** Check: first speech at or before 0.5 s.
2. **Hook is a stake or a jargon gap.** Check: the first 30 s state a specification, claim or question that the viewer cannot yet explain, and promise a plain explanation or a dated event; no greeting.
3. **Hook length.** Check: 90 to 100 words in the first 30 s; the concept or promise is complete by 37 to 111 s.
4. **Pace.** Check: 185 to 195 words per minute over speech time.
5. **Length.** Check: 15 to 20 minutes, 2900 to 3750 words.
6. **Plug placement.** Check: at most one external sponsor block, 70 to 90 s, started before 140 s and disclosed in the voice; the narrator's own-product plug is 50 to 70 s and sits in the last 10 percent of the runtime, before the supporter roll (two of three references; cqwKc instead plugs its course at 125 s and a newsletter at about 900 s). Total plug time stays under 20 percent of the runtime.
7. **Concept ladder.** Check: the beat list has at least four consecutive claim, evidence or escalation beats in dependency order, each followed by a failure or limit stated in the next beat.
8. **Mid-video caveat.** Check: one beat with function `turn` starts between 30 and 60 percent of the runtime.
9. **Animation as main device.** Check: at least 50 percent of the runtime is original animated diagrams or captured demos; no hard-cut gap exceeds 260 s; at least one new picture or animation step every 12 s.
10. **Mascot or meme breather.** Check: breathers (mascot or meme still) recur inside explanation runs; a soft target of one per 60 to 120 s, since the interval was not measured.
11. **Paper evidence is highlighted.** Check: every `document` shot has a highlight or red or green box on the line being cited.
12. **Spoken questions are rare.** Check: 0 to 3 question marks in the narration.
13. **Peak near the end.** Check: the payoff beat starts between 70 and 90 percent of the runtime and is a consequence or application, not a recap.
14. **Closing sequence.** Check: own-product plug, then supporter roll, then sign-off; no request to like or subscribe in the voice.
15. **Title.** Check: 25 to 70 characters; one superlative or "Just ..." claim or an "Explained" form; at most one number.
16. **Thumbnail.** Check: near-black background, one large concept image on one half, 3 to 6 words of heavy text with one green or red key word, at most four elements.
17. **Original rendering.** Check: every diagram, animation and card is rendered fresh; paper figures are captured fresh with source credits; no reference footage, meme or music is reused.

---

## Not yet established

- Music and sound design in either channel.
- Whether AI Explained's real change rate (page changes, scrolls) is faster than the 12 to 30 s read from sampled frames. A denser pass would be needed.
- Descriptions, tags and chapters.
- Retention data. None was collected and none is claimed.
