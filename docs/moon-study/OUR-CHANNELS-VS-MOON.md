# Our channels against Moon: The Last Clause, Rival Lines and Hidden Past

Date: 2026-12-07. Branch: `recovery/production-2026-12`.

This compares three of our channels (The Last Clause, slot 03; Rival Lines, slot 04; Hidden Past, slot 01) with the ten Moon (@moon-real) videos in the technique study. For each of seven areas it says what Moon does, what we do, what to keep and what to improve. It is a technique comparison, not a plan to copy Moon's topics, imagery, wording or branding. Several of Moon's thumbnails and topics use sexualised or violent material that we do not use and do not recommend.

## 1. Basis and limits

How I know each thing is stated where it is used. In short:

- **Moon figures** are quoted from `docs/moon-study/analysis/CROSS-VIDEO-PATTERNS.md`, `MOON-SCRIPTWRITING-FRAMEWORK.md` and `MOON-THUMBNAIL-FRAMEWORK.md`. They rest on auto-captions (text, not audio), a frame-difference scene detector with threshold 0.30 at 320 px and a 1.5 s merge window, contact sheets, and a few dense sampled stretches that cover roughly 5 to 9 percent of each video. The detector misses dissolves, wipes and graphic builds, so Moon's shots-per-minute figures are floors. The ten videos are a hand-picked sample from one channel, not a random one, and they run 15 to 50 minutes. Our videos run 3 to 7 minutes. Nothing shows that any Moon pattern causes views.
- **Our figures** come from four sources, labelled as they appear: (a) storyboard text in `platform/longform/v2/episodes/` (read and counted); (b) `qa.json` and `render-log.json` for the render runs (read); (c) my own frame-difference measurement of six local MP4s, described in section 5; (d) earlier recovery documents (`CHANNEL-STATE-2026-12-07.md`, `CHANNEL-PERFORMANCE-AND-REFERENCE-ANALYSIS.md`, `docs/the-last-clause/audit/*`, `.../recovery/LAST-KNOWN-GOOD-PRODUCTION.md`), which I quote and did not re-derive.
- **What I did not do.** I did not watch or listen to any Moon video or any of ours. I viewed one contact sheet of one Rival Lines render (Shots) during this work. No Last Clause video file exists locally; for it I rely on the earlier documents, whose authors also state they did not listen.
- The three Rival Lines storyboards are not in the working tree on this branch; I read them with `git show` from their render branches (`lfr/rival-lines-pl-*-rec`) without touching the worktrees that have those branches checked out.

## 2. What each channel's data does and does not show

**The Last Clause.** 3 subscribers. Four public long-forms, all published on 2026-11-29, with 3, 6, 14 and 17 API views (`CHANNEL-IDENTITY.md`, 2026-12-02 pull). Only one video has a retention curve, built from about 12 viewers, where each 10 percent step is one viewer. The 99.9 percent average viewed on the 7:02 video is one analytics view and is very likely the owner. Impressions, click-through rate and traffic sources were never collected. **No statistical conclusion is valid.** All the data can say is that the channel did not get an audience; it cannot say whether packaging, distribution or content is the cause. Everything below about this channel is a description of the files and a hypothesis, not a finding.

**Rival Lines.** The public video `2fpY-wOByro` had 770 views on 2026-12-06 and 31.2 percent average viewed, with 45 percent of viewers gone by 23 seconds and a steepest drop of 31 points at 4.6 seconds. That is a single video. The three recovery videos (Shots, Half-time, Favourites) are private and have no audience data. The 2026-12-02 curve for `2fpY-wOByro` came from a token whose origin the earlier analysis could not trace. No impressions or click-through data exist. The data supports "the opening lost many viewers in this one video" and nothing about cause.

**Hidden Past.** Two public long-forms: Kaliningrad `5Lq95IVXXnQ` (211 views, 45.8 percent average viewed, 25 percent gone by 29 seconds, curve flat after about 20 percent of the runtime) and Mount St. Helens `P_CYP9kbEBY` (23 views, 37 percent gone by 13 seconds). The best Short had 274 views. The three recovery long-forms are private with no audience data. Again, no impressions or click-through data. The Kaliningrad curve is the only evidence that viewers who pass the first minute mostly stay; it is one video.

None of the three channels has enough data to rank topics, hooks or thumbnails. The owner decided on 2026-12-02 not to call reach the confirmed primary problem until `scripts/analytics/reach.mjs` data exists.

## 3. Comparison by area

### 3.1 Topic selection

**Moon (ten videos, inference from slugs and the study).** Each topic is a widely known subject (a platform, a film, a company, a book, a country) framed as a thesis about society, with long videos on top. I cannot say how Moon chooses; the study did not measure that, so this is a description of the sample.

**Hidden Past.** The recovery topics (Chagos, Baikonur, Svalbard) are places whose present legal status has a clear historical cause, chosen so each has a one-sentence factual hook and a map-first treatment (`TOPIC-SELECTION-REPORT.md`). Topics needing archive footage with no documented licence were rejected.

**Rival Lines.** The recovery topics (Half-time comebacks, Do bookmakers know who will win, Do more shots win matches) are questions answered by our own count of a free results dataset (12,704 Premier League matches, `data/longform/rival/pl-more-compute.py`). They need no footage.

**The Last Clause.** Four existing videos on four unrelated subjects (social-media addiction law, OnlyFans chat agencies, music-streaming fraud, sports-betting prosecutions), all released on one day, with no Shorts, no playlist and no repeatable format (`PREVIOUS-VIDEO-POSTMORTEM.md`). Planning documents exist for five new long-forms (`docs/the-last-clause/long-form/`) and none is produced, because the renderer is not in Git.

**Keep.** Hidden Past's "place whose status has a historical cause" and Rival Lines' "question answered by our own dataset" are both repeatable formats with a defined promise, and both keep the source rule easy to meet. Do not abandon either.

**Improve.** The Last Clause needs a named, repeatable format before more videos (postmortem finding 1, stated there as a hypothesis). What Moon shows that applies to all three: a topic is a claim a viewer can state in one sentence. A topic that needs a long preamble before the claim (Last Clause "Who Are You Really Talking To?" reaches its case at 107.8 s of 334 s; Kaliningrad spends about 48 s before naming Kaliningrad) is a topic whose claim has not been made yet.

### 3.2 Hook

**Moon (captions, first 15 to 30 seconds).** Seven of ten open on black or an empty ground; three open on a finished image. Four state a thesis in the first sentence; the rest use a question, a command, a confession, a hypothetical, a counter or a single kinetic word. Common to all ten: a position or subject is stated within the first lines, and no greeting or channel intro appears in the captions. A second hook (a re-hook) appears at 0:56 to 1:40 where visible. Nine of ten first transitions are soft or motion-blurred.

**Hidden Past (storyboard text, read).** Baikonur: "Every Russian crewed spaceflight launches from Baikonur, and Baikonur is not in Russia." Svalbard: "There is a Norwegian land where foreigners do not need a visa, a work permit or a residence permit." Both state the claim in sentence one with the subject in it. Chagos opens by describing the territory and the base before the treaty ("The Chagos Islands are a British territory in the Indian Ocean, and Britain and the United States run a military base on one of them, Diego Garcia. On the twenty-second of May 2025, Britain signed a treaty..."), so the claim arrives in sentence two. Measured first visible change after the opening: about 11 s on Chagos, 7 s on Baikonur and 8 s on Svalbard (section 5). The topic report records the Chagos first change at about ten seconds against a target of eight.

**Rival Lines (storyboard text, read).** All three open with a concrete case or figure, then the question, then the count, then a promise: "Everton had thirty-four shots. West Bromwich Albion had five. West Brom won one-nil. So do more shots win football matches?"; "Three times, a Premier League team has been three goals down at half-time and still won the match."; "Before the twenty fifteen, sixteen season, bookmakers offered five thousand to one on Leicester City winning the Premier League. Leicester won it." The second and third beats each use the same shape ("By the end you will know ..."). That is a clear promise and also a template; three videos in a row use it. Measured first visible change: about 21 to 22 s on all three (section 5), against the 2 to 8 s of the references in the earlier analysis and the owner's target of 8 s. The earlier analysis recorded that the baseline video's first audible word was missing; `DIR-04` now checks that on the mix, and has run on one AI Tested render (`output/recovery/run-47717041522/opening-asr.json`), not on these three.

**The Last Clause (quoted from the postmortem, which I did not independently check).** Hooks are concrete and fast: "You open it for one minute. You look up. It's been an hour."; "It's 2am. Your phone lights up."; "April 2023. On YouTube Music's family plan, Taylor Swift's entire catalogue pulls 9.3 million streams..."; "I knew these games were rigged" (a quoted guilty plea). The postmortem judges these to meet the first-3-seconds rule and rates the next 90 seconds as the untested part.

**Keep.** Hidden Past Baikonur and Svalbard (claim and subject in sentence one); Rival Lines' figure-plus-subject and the Last Clause's concrete cold opens. These match what Moon's openings do (subject named at once, position stated early) and they are already ours. Do not reword them toward Moon.

**Improve.** (1) Put the claim in sentence one on Chagos. (2) Move the first visible change inside about 8 seconds on the Rival Lines videos; today it is about 21 seconds, which is the clearest gap measured. (3) Add a re-hook inside the first two minutes; none of the three Hidden Past storyboards was checked for one and I did not look for it in the Rival Lines scripts, so I cannot say whether any exists. (4) Vary the Rival Lines "by the end you will know" line so a series of videos does not read as one script.

### 3.3 Script structure and pace

**Moon (captions).** Pace is 182 to 227 words per minute (median about 204.5), steady across thirds in nine of ten. Sentence statistics exist only for the five videos with enough punctuated captions: median 14 to 18 words, with questions at 2.5 to 6.2 per 10 minutes, mostly rhetorical. Structure repeats: claim, origin, mechanism, widening consequences, payoff. Escalation comes from widening scope, not from speeding up. These are 15 to 50 minute videos with a sponsor read in six of ten, so the middle is built for length that ours do not have.

**Our scripts (storyboard text, measured by me).** Words are narration text in the storyboard's `vo` fields, as written for text-to-speech (numbers spelled out). Pace is words divided by rendered length. Sentences are split on a full stop, question mark or exclamation mark followed by whitespace, which is looser than the Moon framework's splitter (it also required a capital letter); figures are indicative, not exact.

| Video | Beats | Words | Pace (wpm) | Sentences | Median words per sentence | Questions per 10 min |
|---|---|---|---|---|---|---|
| HP Chagos | 15 | 1006 | 136 | 48 | 21 | 2.7 |
| HP Baikonur | 14 | 805 | 142 | 49 | 14 | 1.8 |
| HP Svalbard | 14 | 638 | 134 | 46 | 14 | 2.1 |
| RL Shots | 13 | 478 | 144 | 49 | 8 | 15.0 |
| RL Half-time | 15 | 608 | 149 | 55 | 10 | 14.7 |
| RL Favourites | 15 | 538 | 139 | 56 | 8 | 10.4 |

The Last Clause: 149 to 162 words per minute, measured by the postmortem from faster-whisper transcripts of the four published videos (149, 162, 149 and 152). No sentence statistics exist for it.

Observations, with the sample caveat. Our pace is 134 to 162 words per minute against Moon's 182 to 227. The topic report gives about 143 for Hidden Past; my figure (134 to 142) divides storyboard word count by rendered length and may differ from what was actually spoken. Hidden Past Chagos has long, uniform sentences (median 21); Baikonur and Svalbard are at Moon's lower bound of 14. Rival Lines sentences are very short (median 8 to 10) and ask three to five times as many questions as Moon. Whether any of this matters to a viewer is untested; Moon's pace is not a target, because our pictures are held longer and a text-heavy card needs reading time.

**Keep.** Source discipline and dated, concrete sentences in Hidden Past; Rival Lines' stated method ("Here is what we counted... That is all the data holds"), which is the same honesty as the hard rules; the Last Clause's "allegation" and "not decided" labels.

**Improve.** Cut Chagos's longest sentences (37.5 percent of its sentences are 25 words or more per the scripting framework); use questions in Rival Lines for decisions rather than every beat; add a mid-script re-hook; plan pace from picture reading time, and check it by ASR on the rendered audio rather than by speeding up the voice. The earlier analysis proposes 155 to 175 words per minute; I treat that as a proposal to test, not an established number.

### 3.4 Visual grammar

**Moon (study counts, ten videos).** Screenshot proof, often with a yellow highlighter on the quoted line: 10 of 10. Logo cards, photo cutout collages and kinetic type: 8 of 10 each. Film clips: 8. News clips with lower thirds: 7. Maps or globes and number-counter cards: 5. Hand-drawn illustration: 3. Footage is given one texture by grading (tint, vignette, RGB fringing). Colour is set per section; red is the usual accent for danger or the key number.

**Hidden Past (storyboards, read).** Scene types per video: 7 or 8 "footage" scenes (the type is named footage but in these storyboards every one points at a single JPEG still, such as an admiralty chart, a portrait or an aerial photograph, with a date tag and a caption), 3 or 4 map scenes and 3 or 4 figures scenes. Each of the three videos has 11 or 12 picture slots in the footage and figures scenes but only 6, 6 and 8 distinct images (Chagos 12 and 6, Baikonur 11 and 6, Svalbard 12 and 8; counted by grep). There is no motion footage, no screenshot proof, no kinetic type, and no cutaway or montage (`autocut`, `montage` do not appear in the three files). Credits are in the description and on screen in very small text.

**Rival Lines (storyboards, read, and one contact sheet viewed).** The `ix*` scene system: `ixstat` (counted figure), `ixbars`, `ixquote`, `ixclip`, `ixdots`, plus `ixcollage`, `ixface`, `ixboard`, `ixline`, `ixscatter`, `ixslip`, `ixvs` in single scenes. No match footage (rejected for lack of a documented licence). The contact sheet of Shots shows about 11 to 12 distinct scenes and several text-only cards. `CHANNEL-STATE-2026-12-07.md` records text-only cards in all three videos ("price in, probability out.", "one bookmaker. one method.", big-number cards) as a known problem that breaks the rule that every scene needs its own visual.

**The Last Clause (postmortem and last-known-good documents, from contact sheets at one frame per 6 to 10 seconds).** About half the running time is real footage (Senate hearings, press conferences, news clips) with named lower thirds, credit lines and "ALLEGATIONS ONLY" labels; the rest is a fixed vocabulary of graphic scenes (flip-calendar card, count-up number with a red label chip, white document page with a yellow highlighter on the key sentence, an icon grid, red-glow headline, corkboard photo pin, logo pair, case-file card). The postmortem says many frames hold only text on a darkened clip and that the same card shapes repeat. The rights status of the news clips is not established anywhere in the repository.

**Comparison.** Of Moon's listed devices, the Last Clause has the closest match (footage with lower thirds, a highlighted document page, logo pair, count-up number); Rival Lines has number-counter cards, quote cards and charts but no screenshot proof or kinetic type; Hidden Past has maps (5 of 10 Moon videos use maps or globes) and captioned archive stills. Moon's strongest recurring proof device, a captured page with the quoted line highlighted, is in none of our recovery videos. I did not check whether the Last Clause's document-page scene is a captured real page or a drawn one.

**Keep.** Hidden Past's maps, credited archive pictures and documentary restraint; Rival Lines' own-data charts and its counted-figure cards (`DIR-06` now checks that the number settles on the narrated value); the Last Clause's credit lines, named lower thirds and highlighted document pages (for the document page, once the renderer exists or is rebuilt from frames).

**Improve.** (1) A scene is never text only, which is a project rule and also what Moon avoids. (2) A real captured page with a highlighted quote wherever the claim is a quoted document: `platform/longform/v2/capture.mjs` and the `article-highlights` skill exist for this and no recovery storyboard uses them (no run evidence seen). (3) More distinct pictures per beat; Hidden Past reuses 4 to 6 pictures across 11 or 12 slots. (4) Kinetic type and camera-world titles: the Shorts canvas has a kinetic module, the long-form scenes do not use it, and I verified no camera-world title scene in long-form (the inventory states this). Treat both as not built, not as small additions. (5) Footage: Moon's film and news clips are not available to us under a documented licence. Licensed stock, Commons video and our own captures are the honest replacement and will look different.

### 3.5 Shot cadence

**Moon (study).** Detected shots per minute: 3.1 to 14.2, median about 9.5, with five videos at 10.7 or above and four at 3.1 to 5.6. Median gap between detected shots: 3.1 to 9.8 seconds. Because the detector misses soft transitions, these are floors.

**Ours.** Section 5 gives my own measurement of six local renders. In short: with a frame-difference detector of my own at a stated threshold, visible-change events ran at 3.4 to 4.8 per minute in Hidden Past and 1.7 to 2.6 per minute in Rival Lines, with median gaps between events of 11 to 35 seconds and longest gaps of 31 to 95 seconds. Between 78 and 86 percent of consecutive 0.25-second samples were essentially identical frames. With ffmpeg's `scene` filter at the 0.30 threshold I found no hard cut in any of the six videos; at 0.15 I found one in Rival Lines Shots and one in Favourites. The Last Clause's four videos, measured by an earlier document with the `scene` filter at 0.35, had 25, 21, 19 and 14 hard cuts in 422.5, 250.6, 334.3 and 202.2 seconds, which is 3.6, 5.0, 3.4 and 4.2 per minute.

The storyboard beat count is a detector-independent check on Hidden Past: 15, 14 and 14 beats in 444, 340 and 285 seconds, which is 2.0, 2.5 and 2.9 beats per minute and an average beat of 30, 24 and 20 seconds, each holding one picture or one map. For Rival Lines, 13, 15 and 15 beats in 199 to 244 seconds is 3.7 to 3.9 beats per minute and a beat of about 15 seconds.

**What this does and does not say.** The direction is consistent across every measure: our recovery videos change picture more slowly than Moon's lowest-cadence videos and far more slowly than the faster half, and the Last Clause, whose hard cuts the same family of tool can see, changes faster than our Hidden Past and Rival Lines renders. The size of the gap is not established, because Moon's detector, mine and ffmpeg's differ and I did not run mine on Moon's files. The earlier recovery documents reach the same conclusion by other measures (first hard cut at 52 s in Kaliningrad, 0 cuts in Mount St. Helens, 97.1 s and three cuts in Rival Lines home advantage).

**Keep.** Hidden Past's slow, readable maps are right for the content; slow is not the defect by itself. Rival Lines' count-up cards need time to land.

**Improve.** Break the long still stretches with cutaways and montage from licensed material (`platform/longform/v2/autocut.mjs` exists and states this purpose; used in Tilbury, Home Advantage and Shootout storyboards, not in the three Hidden Past recovery storyboards). Set a target with the owner. A proposal, not a measured requirement: no single still holds for more than the narration needs, a first change inside 8 seconds, and a visible change at least every 10 seconds, to be checked by frame difference rather than cut count (the earlier analysis's rule). A change every 3 to 10 seconds is where Moon's detected medians sit; I do not claim we need Moon's rate for 4 to 7 minute videos.

### 3.6 Thumbnails

**Moon (ten images, `MOON-THUMBNAIL-FRAMEWORK.md`).** Zero to three words, one dominant subject, high saturation in most, and in some cases sexualised or violent imagery that we reject. No performance data exists for any of them.

**Hidden Past.** Primaries for the three recovery videos are a tall archival photograph of an unnamed man with coconuts under a headline that overlaps his torso (Chagos), the most saturated of the three (Baikonur) and a paler image (Svalbard). Mean saturation 69, 208 and 82 on a 0 to 255 scale against Moon's range (stated in the framework); Chagos and Svalbard are paler and less saturated than all ten Moon images. The in-image credit strip is unreadable at feed size. The red label chip differs from the configured accent `#D4A574` and font (open question). The two public Hidden Past thumbnails differ from the series look.

**Rival Lines.** The three recovery thumbnails follow the Football Realm and Paper Pitch references (dark vignette, big overlapping subjects, huge italic words, club crests). The framework notes saturated red, crests, very large numerals and a caption bar with a lot of text. The crests are non-free logos used to identify clubs; the licensing of crests inside a thumbnail is not verified. The public thumbnail is white and hand-drawn, a different style.

**The Last Clause.** The four public thumbnails are in three or four different styles (a slot-machine phone, a hooded figure, a Spotify logo with an arrow, four named athletes' faces with the word "FIXED?"). The framework says they are closest to Moon's one-big-word, strong-subject grammar. The postmortem judges the fourth risky: an accusation word over named people's real photographs, which contradicts the channel's own labelling rule.

**Keep.** One big subject and one to three words; Last Clause's strong-subject approach; per-video original images on Rival Lines.

**Improve.** Follow the thirteen rules in `MOON-THUMBNAIL-FRAMEWORK.md` section 5, including a feed-size test at 168 pixels, no text on the focal point, every word traceable to a source, credits in the description, and no accusation over a real person's face. One series template per channel, so a viewer can tell the channel at a glance, which none of the three has yet. Settle the accent-colour question against `config/channels.json` (rule `SCR-13`). No click-through rate exists, so no thumbnail change here is evidence-based on performance.

### 3.7 Audio

**Moon.** Not established. The study used captions only and states that audio design (music, effects, voice level) cannot be derived from its evidence. This area is one-sided: I can describe our audio but not compare it to Moon's.

**Hidden Past.** Measured in `qa.json`: -14.1 LUFS on all three, sample peak -1.2, -1.2 and -1.1 dBFS, no silences. The render logs list a few light effects and the note "nothing auditioned by ear". Each log also has a `music` entry (applied gain -14 dB for Chagos and -28 dB for Svalbard) beside the note "no music bed (owner: the piano bed sounded like noise)"; I cannot tell from the logs whether a bed is audible.

**Rival Lines.** `qa.json`: -14.7 LUFS, peaks -3.9 to -4.0 dBFS, no silences. The render logs say "no music bed; a few light SFX only; nothing auditioned by ear" and have `music: null`. The earlier baseline measured -13.8 LUFS.

**The Last Clause.** Measured by the postmortem with ebur128: -16.9 to -17.2 LUFS, loudness range about 4 LU; about 3 LU below YouTube's -14 LUFS reference. No true-peak figure was captured. The postmortem did not listen either.

Nobody has listened to any of our recovery narration or mixes. The only audio finding that is more than a measurement is the `DIR-04` opening check, which ran on an AI Tested render, not on the six videos here.

**Keep.** Hidden Past and Rival Lines are at the -14 LUFS target, with no silences. Do not "fix" loudness.

**Improve.** A person listens to each narration and mix before anything leaves private. Decide whether a bed exists and whether it is audible. Use the `longform-audio-mix` skill and, for Rival Lines, `AUD-10` to `AUD-16` for beds and licences. Bring the Last Clause to -14 LUFS when it is rebuilt.

## 4. Summary: keep and improve

| Area | Keep | Improve |
|---|---|---|
| Topic | HP place-with-history; RL question answered by own data | LC needs a repeatable format; put the claim before the preamble |
| Hook | HP Baikonur and Svalbard; RL figure plus subject; LC cold opens | HP Chagos claim in sentence one; RL first change inside 8 s (now about 21 s); a re-hook; vary RL promise line |
| Script | Source discipline, "allegation" labels, stated data limits | Shorter Chagos sentences; fewer RL questions; plan pace from reading time |
| Visual | HP maps and credited archive; RL counted figures; LC credit lines and highlighted documents | No text-only scenes; captured page with highlight; more distinct pictures; kinetic type and camera titles are not built |
| Cadence | Slow maps where the content needs it | Cutaways and montage from licensed sources; target set by owner |
| Thumbnail | One subject, few words | Thirteen rules; one template per channel; accent colour decision; no accusation over a real face |
| Audio | -14 LUFS, no silences | A person listens; bed decision; LC to -14 LUFS |

## 5. How I measured cadence

**Videos.** Local MP4s under `output/recovery/`: `chagos-rec-fixed`, `run-47714730814` (Baikonur), `run-47714841163` (Svalbard), `rl-shots`, `rl-halftime`, `rl-fav`. Each was rendered on GitHub Actions and downloaded; the Hidden Past files match the uploaded durations (444.03, 340.2 and 285.36 s). The local Rival Lines Shots file is 199.49 s while `CHANNEL-STATE-2026-12-07.md` lists the uploaded video as 201.4 s, so the local file may not be identical to the uploaded one. No Last Clause file is local, and I did not run my detector on any Moon video.

**Method.** Each video was decoded to 64 by 36 grayscale frames at 4 frames per second. For each pair of consecutive frames I took the mean absolute difference as a fraction of the full grey range (0 to 1). A visible-change event is a pair whose difference is at least 0.03; events within 1 second of the previous event are merged. "Still" is the share of pairs below 0.002. I also counted events at a more sensitive threshold of 0.01. Separately, ffmpeg's `scene` filter was run at 0.30 and 0.15 and its scores read from stderr.

**Results.**

| Video | Length | Events (0.03) | Events per min | Median gap | Longest gap | Share of samples still | First event after the opening |
|---|---|---|---|---|---|---|---|
| HP Chagos | 444 s | 25 | 3.4 | 19.5 s | 45.3 s | 0.83 | about 11 s |
| HP Baikonur | 340 s | 26 | 4.6 | 14.3 s | 31.3 s | 0.82 | about 7 s |
| HP Svalbard | 285.3 s | 23 | 4.8 | 11 s | 33.8 s | 0.78 | about 8 s |
| RL Shots | 199.3 s | 6 | 1.8 | 19 s | 95 s | 0.86 | about 22 s |
| RL Half-time | 244.3 s | 7 | 1.7 | 35.3 s | 64.5 s | 0.85 | about 21 s |
| RL Favourites | 231.5 s | 10 | 2.6 | 15.5 s | 54.3 s | 0.83 | about 22 s |

At the 0.01 threshold, events per minute were 6.9, 7.8 and 8.4 for Hidden Past and 3.9, 3.7 and 3.6 for Rival Lines. The ffmpeg `scene` filter at 0.30 found 0 cuts on all six; at 0.15 it found 1 on RL Shots and 1 on RL Favourites and 0 elsewhere. The last column is the first event after the very first sample: an event at 0.25 to 1 second exists in every file and I read it as the opening fade-in, which is an inference, not something I checked on the frames.

**Why these numbers are not directly comparable with Moon's.**

- My detector, ffmpeg's `scene` filter and the Moon study's detector (threshold 0.30 at 320 px with a 1.5 second merge) are different tools with different sensitivities. No Moon video was run through mine.
- Our renders use ffmpeg crossfades between beats (`render-log.json`: "transitions are ffmpeg crossfades, not the storyboard's LF2Tx transitions"). A slow dissolve spreads the change over many samples, so each sample difference can fall below 0.03 and the event is missed. For Rival Lines the 0.01 count (3.6 to 3.9) is close to the beat count (3.7 to 3.9 per minute), which suggests the 0.03 count misses some beat boundaries there. For Hidden Past the 0.01 count (6.9 to 8.4) is well above the beat count (2.0 to 2.9), so it includes motion inside a scene (zooming pictures, map labels), not only picture changes. Neither threshold separates a new picture from slow animation; the truth is between them.
- Hard-cut counts (ffmpeg) for the Last Clause came from YouTube's AV1 re-encodes at 0.35 and for ours from the original renders at 0.30, so a few borderline cuts could differ by encoding. A lower threshold finds more, so it cannot explain the zero.
- These are six videos. No inference about the channels' other output is valid.

## 6. What this document does not establish

- It does not show that faster cutting, shorter sentences or Moon-like thumbnails would raise views on any channel. No impressions or click-through rate exist for any video, and the Last Clause has 3 subscribers.
- It does not show how any video sounds or looks in motion. I did not watch or listen to any video; the only frames I viewed were one Rival Lines contact sheet.
- The Hidden Past and Rival Lines pace figures use storyboard word counts, not an ASR transcript of the final audio.
- I did not read all of the Last Clause's planning documents, and I did not verify any of the Last Clause's claims or its footage licences.
- Moon's sample is ten videos from one channel, hand-chosen, and its figures are floors. A comparison with our 3 to 7 minute videos is a comparison across formats.
