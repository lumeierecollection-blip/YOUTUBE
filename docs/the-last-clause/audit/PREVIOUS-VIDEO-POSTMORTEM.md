# The Last Clause: postmortem of the four existing videos

Date 2026-12-04. Method: I downloaded the four public videos (720p) to a local scratch folder, which is not in the repository. I transcribed them with faster-whisper `base.en`, measured loudness with ffmpeg `ebur128`, built a frame contact sheet per video (one frame every 10 s) and looked at the sheets and at the four thumbnails. I **did not listen** to any audio; everything below about sound is a measurement. Channel facts are in `CHANNEL-IDENTITY.md`.

## What the data can and cannot say

The channel has 3 subscribers. The four videos have 3 to 17 views each, all published the same day (2026-11-29). Only one has a retention curve, built from about 12 viewers (each 10% step is one viewer). **No retention, CTR or topic ranking is statistically valid here.** Impressions, click-through rate and traffic sources were never collected. The honest verdict is: the channel failed to get an audience, and the data cannot tell whether packaging, distribution or content caused it. What I can do is list defects that are visible in the files and rank them by how likely they are to matter.

| Video | Length | Views | Avg viewed | Narration pace | Loudness |
|---|---|---|---|---|---|
| Was Social Media Designed to Hook You? | 3:22 | 11 to 17 | 0% | 149 wpm | -17.0 LUFS, LRA 4.8 |
| Who Are You Really Talking To? | 5:34 | 14 | 8.4% (28 s) | 162 wpm | -17.2 LUFS, LRA 4.0 |
| Is the Music Industry Faking It? | 4:10 | 5 to 6 | 38.4% (96 s) | 149 wpm | -17.0 LUFS, LRA 3.8 |
| Can You Still Trust What You're Watching? | 7:02 | 3 | 99.9% on 1 analytics view | 152 wpm | -16.9 LUFS, LRA 4.1 |

The 99.9% figure is one viewer, very likely the owner checking the upload. It is not evidence of quality.

## Findings, most likely cause first

### 1. No audience promise and no repeatable series (high likelihood)

- The four videos cover four unrelated subjects: social-media addiction law, OnlyFans chatters, music-streaming fraud and ticketing, sports-betting prosecutions. The channel promise is "the fine print behind the things you use every day". A viewer who liked one video has no reason to expect the next.
- All four published on one day, four long videos, no Shorts, no playlist, no recurring title pattern. YouTube had no signal about who to show them to.
- Titles are vague questions with no name, number or stake: "Can You Still Trust What You're Watching?", "Who Are You Really Talking To?". None carries a search term a person would type (a case name, a company, a verdict). Compare the reference channels in `REFERENCE-STUDY.md`, whose top videos carry a name or a number.

### 2. Packaging is inconsistent, and one thumbnail is risky (high likelihood for CTR, unmeasured)

I looked at the four thumbnails side by side. They are in three different styles: dark with a slot-machine phone (Hook), white with a hooded figure (Who), a Spotify logo with a red arrow (Fake), and four real athletes' faces with the word "FIXED?" (Trust). No shared template, so nothing says "same channel".

The fourth thumbnail puts a single accusation word next to four named people's faces. The video itself says some of them deny the charges and that others are only charged. A thumbnail that reads "FIXED?" over their faces implies more than the video's own record supports, and it uses real people's photographs with an accusation. This contradicts the channel's own stated rule (allegations are labelled). It is a reputational and policy risk as well as a packaging flaw.

### 3. The first seconds are good, the next 90 seconds are not tested (medium)

- Hooks are concrete: "You open it for one minute. You look up. It's been an hour." / "It's 2am. Your phone lights up." / "April 2023. On YouTube Music's family plan, Taylor Swift's entire catalogue pulls 9.3 million streams. That same month, one man's bots play his AI music 80.9 million times." / "I knew these games were rigged" (a quoted guilty plea). These meet the first-3-seconds rule in `yt-hook-scripter`.
- The one curve (Who Are You Really Talking To?) shows a drop to 10% before 25% of the video and a steepest drop of 20 points at 20.1 s. The "bridge" segment (3 to 100.5 s) accounts for the loss. In that window the narration reads a trade-press report aloud for about 45 s (11 chatters, 200 fans, 50 creators, Philippines, Kenya), then plays a roughly 25 s clip of an agency owner training staff on his own YouTube channel, then says "we don't know of any link". That is the longest stretch with no claim about the case in the title. With one viewer per step I cannot call this a cause; I call it the most plausible place to test first.
- The video that reaches the case itself ("On October 20th, 2026, a federal court let a good part of their lawsuit keep going") does so at 107.8 s of 334 s.

### 4. Visual system: strong sourcing, weak variety, and a rights question (medium)

Positives, seen on the contact sheets: on-screen credit lines under each real image (for example "PBS NewsHour", "AP", "Photo: Wikimedia Commons, CC BY 2.0"); named-person lower thirds; "ALLEGATIONS ONLY" labels; dated cards for court dates; real hearing footage. This is closer to the documentary standard than most small channels.

Negatives:

- **One look for every topic:** near-black background, white or red heavy sans type, a faint "CLAUSE" mark at top right, red glowing text on the payoff word ("NO ONE WATCHED?", "NOT AT THIS STAGE", "NO VERDICT"). Sheets for all four videos show the same card shapes repeatedly: a number alone, a row of 12 person icons, a calendar page, a paper card. A viewer sees a template within 30 seconds.
- **Many frames hold only text on a darkened stock clip** (for example "SECOND:", "THIRD: A NOTES BOX", "BEFORE WE GO FURTHER"). The repository's own rule ("no text-only screens") applies to this team's other channels; this channel's videos break it on a visible share of the sampled frames. I counted frames by eye on the contact sheets, not by script, so I give no exact percentage.
- **Few real documents:** the strongest frames in all four are the ones showing a real filing, article, person or hearing. There are fewer of them than cards and icons.
- **Rights risk, not a finding of infringement.** The videos use PBS NewsHour clips of a Senate hearing, press-conference footage credited to FOX News and CBS Philadelphia, Associated Press and ABC7 images, and a long clip of a creator's own YouTube video. The hearing itself is a public proceeding, but a news organisation's recording of it is that organisation's work. Whether each use is licensed or fair use is not established by anything in the repository. The new package will use only Class A assets (public domain, Creative Commons with attribution, or licensed) and will record each one in `ASSET-LICENCE-REGISTER.md`. Any clip from the old videos that is reused must be re-cleared first.

### 5. Audio is within normal range, listening still needed (low likelihood of being the cause)

Integrated loudness is -17.2 to -16.9 LUFS with a loudness range of about 4 LU. That is within about 3 LU of YouTube's -14 LUFS reference, steady across each video, and not clipping on the measured data (true-peak was not captured here). Narration is 149 to 162 words per minute; that is fast enough for text-heavy screens to lag behind the voice, which I cannot confirm without listening. Whether the voice sounds synthetic is not verified; `CHANNEL-IDENTITY.md` records no TTS setting for this channel because the channel has no config.

### 6. Content mix is mismatched with the channel's own caution (low to medium)

The niche rules for the old slot 03 owner (`config/channels.json`, "attribute every claim, label allegations") are reflected in the videos' descriptions and on-screen labels, and I give credit for that. But a 7-minute video on prosecutions of named athletes and a 5-minute video on a civil suit against named agencies need careful labelling to stay accurate. Several lines in the uploaded scripts present quoted summaries ("The account of the October order comes from a published summary of it"). That is honest, and it is also a signal that the research behind each video rested on one secondary source. The new videos will need two independent sources per claim and the primary document where it exists.

## What I would keep, change and test

Keep: the question-first hook, source credit lines, "allegation" and "not decided" labels, dated cards for legal milestones, real hearing and press imagery (once cleared).

Change (stated as hypotheses; none is proven):

1. One recurring format per video type, named in the title (for example case name or company plus the question), so a viewer can predict the next one.
2. A fixed thumbnail template with one claim, one source image and a visible "ALLEGED" or "RULED" tag, and no accusation over a real person's face.
3. Pull the case into the first 20 seconds; move background reading after it.
4. Replace repeated number and icon cards with the document itself (page, highlighted clause) whenever one exists.
5. Add Shorts: 25 to 40 s, one clause, one source on screen. The channel has none.
6. Collect impressions, CTR and traffic sources (YouTube Analytics `yt-analytics.readonly`) before drawing any conclusion about reach.

Test, one variable at a time, once more than about 100 views per video exist: title with a name versus a question; case in the first 20 s versus after 100 s.

## Limits of this review

- I did not listen to any audio.
- Retention data covers one video and about 12 viewers.
- I have no impressions or CTR.
- Frame observations come from one frame per 10 s (about 20 to 42 frames per video), not every frame.
- I could not read the original production files; they are not in the repository.
