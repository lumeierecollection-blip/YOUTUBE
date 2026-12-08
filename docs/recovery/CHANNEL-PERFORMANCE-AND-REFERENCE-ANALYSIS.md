# Channel performance and reference analysis

Written 2026-12-06. This document reuses the measured work in `reports/youtube-director/` (pull of 2026-12-02, retention-report run 46931507200) and `docs/longform/analysis/`. I did not repeat that research. I re-read public view counts on 2026-12-06 with yt-dlp. I can extract frames and measure audio and transcripts, but I cannot watch or listen to video, so judgments about pronunciation, voice quality and "feel" need a human listening pass.

Every statement carries one of three labels: **Measured** (a number from a tool or the YouTube API), **Observed** (seen in frames or transcripts), **Hypothesis** (an inference about cause or effect that the next production should test).

## Data limits that apply to every section

- No impressions, click-through rate, traffic sources or swipe-away data exist for any channel. Whether reach, packaging or topic is the main problem is unresolved. The owner decided on 2026-12-02 not to call reach the confirmed primary problem until `scripts/analytics/reach.mjs` data is collected.
- Slots 03 (The Last Clause) and 04 (Rival Lines) returned `invalid_grant` on the 2026-11-12 token check. The 2026-12-02 director report nonetheless quotes a retention curve for `2fpY-wOByro`; I did not trace which token produced it. The Last Clause has public counts only.
- Public counts on 2026-12-06 (Measured): `5Lq95IVXXnQ` 211 views, 5 likes, 1 comment; `P_CYP9kbEBY` 23 views, 3 likes; `2fpY-wOByro` 770 views, 1 like. The 2026-12-02 pull recorded 195, 23 and 769.
- The sample is small: three long-forms across three channels. Nothing below is a statistical finding.

## What the three uploaded long-forms have in common (Measured)

| Video | Length | Views | Avg view % | Audience gone | Curve after the opening |
|---|---|---|---|---|---|
| Hidden Past, Kaliningrad `5Lq95IVXXnQ` | 589 s | 211 | 45.8 | 25% by 29 s, 37% by 47 s | Flat from about 20% of runtime |
| Hidden Past, Mount St. Helens `P_CYP9kbEBY` | 257 s | 23 | not read | 37% by 13 s | Not read |
| Rival Lines, home advantage `2fpY-wOByro` | 457 s | 770 | 31.2 | 45% by 23 s, 56% by 37 s | 0.36 at 25% of runtime, 0.25 at 90% |

The pattern across the set: viewers who pass the first 40 to 50 seconds mostly stay. The opening is where the audience is lost. That is the common problem, and it is where the improvements below are aimed.

## Hidden Past

**What works**
- Source discipline and a dated, concrete opening sentence form ("At 8.32 on the morning of 18 May 1980, Mount St. Helens in Washington State exploded."). Observed.
- The Kaliningrad body: the retention curve is flat after about 20% of runtime. Measured.
- The Kaliningrad map treatment (flat Natural Earth maps, labelled chapters) is the uploaded identity and the baseline.

**What the reference does better** (RealLifeLore `WiRLNEl-4bk`; `docs/longform/analysis/WiRLNEl-4bk.md`)
- Sentence one is a dated event whose subject is the title promise. Ours (Kaliningrad) spends about 48 s on the Suwalki Gap before naming Kaliningrad or Germany. Observed (transcript, `hidden-past-kaliningrad.mjs` lines 30 to 40).
- Real footage with a source credit, then a cut every few seconds. Ours: a slowly zooming coloured map for 52 s, first hard cut at 52.0 s; Mount St. Helens has 0 hard cuts in 257 s. Measured.
- Pace 161 wpm against our 149 and 136. Measured.

**What the analytics show**
- Kaliningrad: 211 views, 45.8% average viewed. The loss is front-loaded. Measured.
- Mount St. Helens did open on a dated event and still lost 37% by 13 s. So the opening sentence alone does not hold viewers; the first picture matters too. Hypothesis (its first frame was not compared against a reference frame).
- Reach is low across the channel (best Short 274 views, 6 subscribers). Why is unknown without impressions and CTR.

**Script problems**
- Promise arrives late (Kaliningrad). Setup before promise.
- Pace below the reference.
- Impersonal narration with no direct stake. Low priority, hypothesis.

**Thumbnail problems**
- Not assessed from data: no CTR exists. I have not seen the published thumbnails side by side with reference thumbnails in this pass, so I make no claim about them. New thumbnails follow the packaging rules in the Phase 4 brief.

**Where retention is lost**
- Kaliningrad: 0 to 47 s. Mount St. Helens: 0 to 13 s. Measured.

**Justified SEO and packaging changes**
- Title and sentence one must name the same subject. Titles stay curiosity-with-a-concrete-noun, as the existing two do ("How Russia Ended Up Owning a Piece of Germany" is a good shape). Keep it.
- Chapters stay: the Kaliningrad upload had 12 and they match the render.
- Add description source lines for every map and photo (already required by the repo's source rule).

**What must stay unchanged in the visual identity**
- Documentary visuals: maps, archive material, satellite imagery, no cartoonish graphics.
- The unresolved conflict: `config/channels.json` says cinematic, black and sepia; the registry (owner decision 2026-12-02) says RealLifeLore-style editorial on warm archival paper; the uploaded Kaliningrad video is a third thing, flat maps with labels. The directive says to match what was uploaded. I treat the Kaliningrad render (`edc568b4e`) as the identity baseline and record this as an owner-confirmable choice. I do not edit either config.

## Rival Lines

**What works**
- A real, repo-held dataset (12,704 Premier League matches) and a clean number-driven topic. Observed.
- -13.8 LUFS mix, in range. Measured.
- It reached more people than either Hidden Past long-form (770 views). Measured.

**What the references do better** (Football Made Simple `N8PZt_9_adI`, `KC2Vgjw282s`; Realm `YN31DA3o2Qs`; Paper Pitch `B264MXP1nDc`)
- Figure and subject in sentence one ("168 goals. That's what Flick's tactics have Barcelona on track to score…"). Ours recited four figures about a league with no person or team as subject. Observed.
- A real clip, scoreboard or photo inside 2 to 5 s. Ours: an empty green frame, then a cutout photo and a counting figure. Observed.
- First hard cut at 2 to 8 s. Ours: 97.1 s, three cuts in 457 s. Measured.
- 175 to 216 wpm. Ours 129. Measured.
- Footage share: Realm about 60% full-bleed source-labelled footage; ours about 5 of 24 sampled frames. Observed.

**What the analytics show**
- 31.2% average viewed, 142 s average view duration, 45% gone by 23 s. The steepest single drop is at 4.6 s (31 points). Measured.
- The opening words are missing from the published audio. The script's first words, "Forty-five point six percent", do not appear; the first audible word is "That". Measured (RMS and ASR); cause unknown. The fix `154578d55` on the post-baseline history addresses the voice stage, and the spoken-versus-script check (`asr_opening.py`) now exists to catch it.

**Script problems**
- The first sentence has no subject a viewer can care about, and the lost words made it start mid-thought.
- No stake by 15 s.
- One-source reference: the episode header cites intrcptProductions `gp4cftwGLcQ`, which is not a designated reference.

**Thumbnail problems**
- Not assessable from data (no CTR). Rule for new work: original image per video, a named person or club as subject, and only a promise the video delivers.

**Where retention is lost**
- The first 40 s, with a cliff at 4.6 s. Afterwards loss is slow. Measured.

**Justified SEO and packaging changes**
- Questions with a named subject ("Why Do Home Teams Win So Much?" works as a question title; the opener behind it did not deliver the first answer).
- Description: dataset named and linked, plus match clip credits.

**What must stay unchanged in the visual identity**
- The uploaded look: the `ix*` scene system read from the baseline episode spec (`ixstat`, `ixbars`, `ixquote`, `ixclip` on paper, teal and plum backgrounds, a cutout photo, number-led data graphics), real match clips where the licence basis is documented. The directive's rule about real footage with a documented licence basis stands. The December 4 rebuild (`RivalSplit`, clip compositor) is not the uploaded look; see `POST-BASELINE-CHANGE-AUDIT.md`.
- Footage: the baseline spec (`rival-lines-home-advantage.mjs` lines 50 to 53) says the match clips (`mc-fu*`, `mc-bo*`, `mc-em*`, `mc-rf*`) were "owner-chosen", credited on screen as Fulham FC highlights, a 2009 Bolivia v Argentina match, a 2020 LASK v Manchester United match, and "Premier League match footage". No licence record for them exists in the spec. The clips were supplied on the render-only branch and are in git history at `9eb557c5e`. Re-using them in new videos would repeat an undocumented licence basis, so I will not. New Rival Lines clips come only from `data/rival-lines/footage-register.json` entries marked class A (CC BY, CC BY-SA, CC0 or public domain, credited on screen); otherwise the scene is a labelled graphic. This is a hard block, not a style note.

## AI Tested (Shorts only, no public long-form)

- Measured: 18 public Shorts; the best tests reach about 1,200 views; Short 43 (`NWwXXKaSyFc`) has 8 views and 4 s average view duration on a 34 s video.
- Observed: the reference (InsiderForce `irXFtcohTco`, `0JZtdAtJiyk`) states the promise with its subject in sentence one. Short 43 splits number and subject, subject at about 5 s.
- Retention does not predict reach on this channel (Measured: `5isUhjwsAUU` retained 121.9% and got 1,264 views; `Pul7bMS2zpY` retained 117.9% and got 44).
- Scope question: it has no public long-form. Three long-forms for this channel would be a new format for it, with only a private `JYST2WRvpmw` as precedent. This stays an owner decision (see Phase 5).
- Unchanged: the locked InsiderForce-style template.

## The Last Clause (long-form only)

- Four public videos; no private analytics; no recoverable renderer (see `LAST-KNOWN-GOOD-PRODUCTION.md`).
- Because the posted look cannot be restored from Git, I make no performance claims and do not produce a new Last Clause render. A rebuild from frames would be presented as a restore, which the directive forbids.

## Ranked corrections for Phase 4 (all targeted)

1. Sentence one carries the title promise with its subject. Setup comes after. (Hidden Past, Rival Lines.)
2. A figure in a hook is spoken short, tied to its subject. One stake sentence by 15 s.
3. A real photograph, footage frame or labelled archive image in the first 5 s; first visible change inside 8 s; then a visible change every 6 to 10 s (measured by frame difference, not cut count).
4. Narration 155 to 175 wpm; verify by ASR on the rendered audio, not by speeding up TTS blindly.
5. Spoken-versus-script check on the first sentence before any render is accepted.
6. Credits readable at phone width.
7. Keep the Kaliningrad and home-advantage visual and audio identity (maps and labels; green data board; -14 LUFS).

## What I did not verify

- Frame-level or audio-fingerprint equality between the Actions artifacts and the public uploads.
- Published thumbnails against references.
- Any reference video watched in full. The measured reports covered openings and sampled frames.
- Pronunciation and voice quality. Needs a human.
