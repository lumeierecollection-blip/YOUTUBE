# Channel diagnosis, 2026-12-13

Per channel: what is measured, what is wrong, ranked, and the correction. Every number has a source. Evidence classes follow `EVIDENCE-REGISTER.md`.

Sources used here:
- **Analytics**: `analytics/retention-2026-12-13.json` (retention-report run 49134248237, all four slots answered; traffic sources added this run). Impressions and click-through rate are **not served by the YouTube Analytics API** (HTTP 400 "query not supported"); they need YouTube Studio. Shorts swipe-away likewise.
- **Gemini video analysis** (AI description of frames and audio, not a person): `gemini-analysis/report/*.json`, aggregated by `reverse-engineering/gemini/compare.py`. Our 16 published videos were analysed in run 49134216951; references were analysed in run 49150308687. The-Last-Clause has 2 references, Rival Lines has 2, Hidden-Past has 1, AI-Tested has 1.
- **Audio truth** (measured): `reverse-engineering/audio-truth/results.md`, run 49150518891.

## Finding that changes how the Gemini reports may be used

Gemini described "a continuous subtle synth score" and whooshes on the Llívia and Point Roberts Shorts. The uploaded Llívia file has **14 silent gaps (16 % of its runtime under −45 dB)** and Büsingen has 10; their render records hold no music or sfx manifest. Both Rival Lines long-forms measured have 41 to 45 silent gaps although Gemini reported music throughout. **Gemini's music and SFX claims are not evidence.** They are kept in `compare.py` output only as `*_claimed_pct`. Visual claims checked against what we know of our own renders (the satellite Shorts are 100 % map, the AI Tested Shorts are cards and charts) hold up; they are still AI descriptions sampled at about one frame per second, so cut counts are a floor.

## Hidden Past (slot 01)

Measured:
- Two formats with very different reach. The satellite-map Shorts about exclaves (Llívia `1by9irvCdu0` 1,244 views, Point Roberts `5ygk42Oso1U` 1,175) get Shorts-feed distribution (97 % of their views are `SHORTS`). Every other Hidden Past Short has 49 to 276 views.
- But viewers leave the satellite Shorts early: still watching at 10 s 0.65 and 0.50, at 30 s 0.31 and 0.18. The better-held Shorts (Escobar 0.98 at 10 s, St Helena teeth 1.00) get far fewer views. Reach comes from the topic and first frame; the hold is lost in seconds 3 to 10.
- Long-form: Kaliningrad `5Lq95IVXXnQ` holds 0.79 at 30 s and 0.66 at 60 s, and its traffic is mostly suggested videos (149 of 283 views). Baikonur `pSwCdO8ob7A` holds 0.52 at 30 s and 0.35 at 60 s. Mount St. Helens: 23 views.
- Visual pace (Gemini): Baikonur 3.0 visual changes per minute, median shot 24 s, 28 % static, 0 % footage, 14 % text cards. Kaliningrad 6.7 per minute, 51 % map. Hidden Past references (n = 1): 6.9 per minute, **60 % footage**, 1 % text cards, 12 % static. The slowest, most static long-form is the one that loses viewers fastest.
- Audio (measured): satellite Shorts were narration only (no bed, no effects) in the render code until today.

Ranked problems and corrections:
1. **Critical: long-form visuals too static and footage-free** (Baikonur 24 s median shot, 0 % footage against 60 %). Correction: a footage layer for long-forms (archival, public-domain or CC footage via the existing `fetch-commons-footage.mjs`), and a 12 s maximum hold per visual. Status: not done.
2. **High: Shorts lose half the audience between 3 and 10 s.** Correction: keep the satellite format (it earns reach) and test the second line as escalation instead of explanation. Status: applied in the four new Shorts (line 2 shows the consequence on the map). Untested until published.
3. **High: no sound design in the satellite Shorts.** Correction: original bed (`music.py`, ducked) plus CC0 whoosh on camera moves and pop on figures. Status: done in `sat-short-preview.mjs`; rendered in Jungholz run 49140236768; **not listened to by a person**.
4. **Secondary: captions ran across sentence breaks.** Correction: `buildTimeline` breaks at each sentence change; test added. Status: done.

## AI Tested (slot 02)

Measured:
- 18 public Shorts. Best: "We Told AI It Was Wrong" `AvWOfh9KGq8` 1,628 views, 0.92 at 10 s; "Will AI Say I Don't Know" `5isUhjwsAUU` 1,264 views, 23 s long, 1.24 at 10 s (replays). The three best all published on 10 November; recent Shorts sit at 8 to 299 views.
- "This AI got a simple subtraction wrong 9 times out of 10" `NWwXXKaSyFc` (the 8.8 − 8.11 test): **8 views, 14 % viewed**. The pre-production package `next-video/ai-tested/PACKAGE.md` proposes this topic again; the data says do not.
- Visual (Gemini): our Shorts are 28 to 62 % charts and 22 to 47 % text cards, 0 to 13 % footage. AI Tested references (n = 1): 7.7 changes per minute, 6.8 s median shot, 71 % footage or screen recording, 2 % text cards, 24 % static.

Ranked problems and corrections:
1. **Critical: topic choice.** The tests that worked put the viewer's own behaviour against the AI ("we told it it was wrong"); single-number arithmetic did not. Correction: next topics from that lane (pushback, admitting ignorance, invented sources), not 8.8 − 8.11. Status: not produced yet.
2. **High: text cards** (up to 47 % of screen time). Owner rule: no text-only screens. Correction: real screen recordings of the model answering (the AI Search reference is 71 % screen recording). Status: not done.
3. **Secondary: length.** The 23 s Short held best. Correction: aim for 25 to 30 s.

## The Last Clause (slot 03)

Measured:
- Four public videos, **4 to 15 views each**. "Who Are You Really Talking To?" holds 0.62 at 10 s and **0.23 at 30 s**. Traffic: a handful of views from every source; YouTube has not distributed them.
- Visual (Gemini): our four are 8.6 to 15.6 visual changes per minute, 26 to 57 % footage. Last Clause references (n = 2): 13.9 per minute median, 3.5 s median shot, 58 % footage, 2 % text cards, 7 % static. On these measures **the published videos are already close to the reference**. (They came from a renderer that is not in Git; see the handover.)
- Openings: ours open on second-person scenarios ("It's 2 AM. Your phone lights up.", "You open it for 1 minute.") and broad question titles ("Was Social Media Designed to Hook You?"). Moon opens on a named target and a superlative claim ("This is a company most people have never heard of, and this company quite literally owns the world.").

Ranked problems and corrections:
1. **Critical: packaging and topic, not editing.** Broad questions about everyone versus a named subject with a strong claim. Correction: name the company or case in title, thumbnail and first line. Status: not produced. The Last Clause hold (owner, 2026-12-07) still applies to uploads.
2. **High: 77 % of viewers gone by 30 s** on the one video with a curve. Correction: no second-person scene-setting before the subject is named.

## Rival Lines (slot 04)

Measured:
- "Why Do Home Teams Win So Much?" `2fpY-wOByro`: 774 views, 706 of them from browse features (`SUBSCRIBER` traffic type, which the API uses for the home page and feeds), 32 % average viewed, 0.57 at 30 s. "Can a Team Win After Trailing 3-0" `XNVln9_QXZA`: 2 views.
- Both long-forms **open on the same Fulham cut-out photo** on green (Gemini, first visual). The owner had already objected to that photo in thumbnails.
- Visual (Gemini): 3.9 changes per minute, median shot 15.5 to 17.5 s, text cards 19 % and 46 %, static 12 % and 33 %. Rival Lines references (n = 2): 5.7 per minute median, 8.0 s median shot, 34 % footage, 1 % text cards, 2 % static.
- Audio (measured): 41 to 45 silent gaps in each long-form, so no continuous bed.

Ranked problems and corrections:
1. **Critical: text cards and a reused photo instead of football.** Correction: animated pitch built from StatsBomb open event data (real positions of real events, our own drawing, no footage rights issue) as the main visual. Status: a Short in that form exists on `claude/ai-tested-short-88` (rendered 2026-12-12, not reviewed here yet).
2. **High: no continuous bed.** Correction: the `rival-lines-audio` skill already has beds and gates; make it mandatory in the render. Status: not done.
3. **High: openings are a statistic over a stock photo.** Correction: open on the named match or player event, drawn on the pitch.

## What this document does not establish

- No reference was watched or heard by a person. Reference figures are n = 1 to 2 per channel (The-Last-Clause and Rival Lines have 2 references; Hidden-Past and AI-Tested have 1 each).
- Impressions and click-through rate are unknown for every video (Studio only).
- Nothing here proves that a correction will raise views. Each correction is a hypothesis to test after publishing, one change at a time.
