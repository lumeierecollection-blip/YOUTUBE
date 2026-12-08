# RL-S1-japan-spain: Japan 2-1 Spain: 253 passes vs 1,093

Channel: rival-lines · Format: Short (31.0 s, measured from the preview) · Status: **PREPARATION ONLY. Nothing rendered for production, uploaded, scheduled or published.**

## 1. Working title and topic
- Working title: Japan 2-1 Spain: 253 passes vs 1,093
- Topic: Japan 2-1 Spain, 2022 World Cup: 253 passes against 1,093, and two goals in under three minutes
- Central question: What does a match look like when one side has 81 percent of the passes and still loses?
- Target viewer: Fans who share match-stat Shorts and the reference's tactical explainers.
- Viewer promise: Result and the two numbers that look impossible together in the first 3 seconds.
- Duplicate / reservation check: Not in topic log or uploads. Story module exists (tactic-stories.mjs, built from StatsBomb 3857255, asserts every number).

## 2. Reference and formula
- Reference: Pep Breaks Down Tuchel in 38s (alt fJNdfptwWho) (`hobQPdmazx0`)
- 0:00 to 0:05: fast hook: footage then score card
- 0:08 to 0:16: full-screen board
- 0:16 to 0:36: split: clip on top, board below
- 0:36 to 0:37: closing cutout card
- Formula carried over: Result card in the first 3 s, board in the lower half, clip on top, word-synced captions, close on one restating card.
- Intentional differences: Reference uses a manager's interview audio; ours uses our own narration. No spoken CTA in the reference, so none here either.

## 3. Why this topic (analytics-driven, nothing invented)
- No Rival Lines analytics; a number that contradicts the result (253 vs 1,093 passes, Japan won) is the strongest first-3-second claim and every figure is asserted from the data.
- Shorts swipe-away data is unavailable from the YouTube API; the choice is a hypothesis.

## 4. Evidence and sources
| ID | Source | URL | Status | Used for |
|---|---|---|---|---|
| SB | StatsBomb Open Data (events, lineups, 360 freeze-frames) | https://github.com/statsbomb/open-data | fetched and cached under data/longform/rival/; free for public use with attribution to StatsBomb | every count, minute, xG value and position |
| SB-J | StatsBomb Open Data events, match 3857255 | https://github.com/statsbomb/open-data/blob/master/data/events/3857255.json | fetched in build(); numbers asserted | passes, shots, goals, minutes |

Known limits stated on screen or in the script: Attempted passes are a possession proxy, not possession; expected goals is a model; clock shown is the event minute plus one.

## 5. Opening hook
Japan against Spain, 2022: Japan attempted two hundred and fifty-three passes, and Spain one thousand and ninety-three.

## 6. Complete narration (77 words, about 0:26 at 3 words per second; final timing comes from the voice track)
**hook** Japan against Spain, 2022: Japan attempted two hundred and fifty-three passes, and Spain one thousand and ninety-three.

**result** Japan won, two-one.

**share** That is about nineteen percent of the passes in the match.

**shots** Spain also took twelve shots to Japan's six.

**g1** Spain scored in the twelfth minute.

**g2** Japan scored in the forty-eighth and the fifty-first.

**next** Spain's next shot came in the seventy-fourth minute.

**none** None of Spain's last seven shots went in.

**c1** Spain had the passes.

**c2** Japan won the match.

## 7. Beat-by-beat structure, scene durations, visuals and footage/image requirements
Durations are estimates from word count; the voice track sets the real ones.

| Beat | Part | Start | Dur | Words | Visual | Footage / image requirement |
|---|---|---|---|---|---|---|
| hook | hook | 0:00 | 5.7 s | 17 | Show the result and the pass attempts of each team as two counted numbers | none: data board only |
| result | hook | 0:06 | 2.0 s | 3 | Show the result and the pass attempts of each team as two counted numbers | none: data board only |
| share | bars | 0:08 | 3.7 s | 11 | Compare attempted passes as two bars and state Japan's share | none: data board only |
| shots | shotmap | 0:11 | 2.7 s | 8 | Place every shot of both teams on one half pitch, sized by expected goals, with the goals marked by minute | none: data board only |
| g1 | timeline | 0:14 | 2.0 s | 6 | Place the three goals and Spain's shots on a minute axis and mark the two-goal window | none: data board only |
| g2 | timeline | 0:16 | 2.7 s | 8 | Place the three goals and Spain's shots on a minute axis and mark the two-goal window | CLIP (exact event only): Japan's two goals in the 48th and 51st minutes (2 min 26 s apart), 2 s each. Candidate: FIFA official highlights 91eoGiLSCgY (128 s). Timestamp not yet located. Fallback: the labelled recreation on the board |
| next | timeline | 0:19 | 2.7 s | 8 | Place the three goals and Spain's shots on a minute axis and mark the two-goal window | none: data board only |
| none | timeline | 0:21 | 2.7 s | 8 | Place the three goals and Spain's shots on a minute axis and mark the two-goal window | none: data board only |
| c1 | close | 0:24 | 2.0 s | 4 | Close on who had the passes and who won | none: data board only |
| c2 | close | 0:26 | 2.0 s | 4 | Close on who had the passes and who won | none: data board only |

## 8. Motion and transitions
- Persistent dark board in the lower half, evidence clip or number in the upper half (reference split-screen); hard cuts only.
- Word-synced uppercase captions in the lower third.
- Pieces slide and lines draw on the board in step with the sentence.

## 9. Music and SFX direction
- Voice: fast clear male delivery at about 3.5 words per second (reference model analysis).
- Bed: driving electronic beat under the voice; edit points land on the beat; about -16 to -22 LUFS (references measured -21.7 and -15.0).
- SFX: one pop on the score reveal, optional; none otherwise (references disagree).
- Nothing has been listened to; no listening QA claimed.

## 10. Re-hooks and progression
- Second 8: 'Spain also took twelve shots to Japan's six' deepens the contradiction.
- Second 20: the 2 min 26 s window between the two goals.

## 11. Payoff and ending
Two closing lines: 'Spain had the passes. Japan won the match.'

## 12. Call to action
On-screen question only: 'Passes or chances: which wins matches?'

## 13. SEO
- Title: Japan 2-1 Spain: 253 passes vs 1,093
- Description:

```
Japan made 253 passes to Spain's 1,093 at the 2022 World Cup and still won 2-1. StatsBomb's event data: Spain scored in the 12th minute, Japan scored in the 48th and the 51st, and Spain's next shot came in the 74th. Attempted passes are a possession proxy and expected goals is a model; both are computed from recorded events, not tracking data.

#Shorts #Football #WorldCup #Japan #Spain #RivalLines

Data: StatsBomb Open Data (https://github.com/statsbomb/open-data). StatsBomb logo shown as required by their terms.

Data: StatsBomb Open Data (https://github.com/statsbomb/open-data).

#Shorts #WorldCup #football #RivalLines
```
- Hashtags: #Shorts #WorldCup #football #RivalLines
- Tags: Japan vs Spain, World Cup 2022, football tactics, shot map, StatsBomb, Japan, Spain, pass count

## 14. Thumbnail concept
Shorts frame one is the thumbnail: 'JAPAN 2-1 SPAIN' with 253 and 1,093 as the two counted numbers.

## 15. Asset and rights ledger
| Asset | Needed for | Source / candidate | Rights status | Fallback if unavailable |
|---|---|---|---|---|
| StatsBomb events | all boards | https://github.com/statsbomb/open-data | attribution required | n/a |
| Goal clips (two) | g2 | FIFA official 91eoGiLSCgY (candidate) | Footage status for every Rival Lines clip: owner-approved use of third-party broadcast footage, NOT rights-cleared. No clip is stored in this repo. Clips would be fetched in CI into encrypted storage (CLIP_KEY secret, not yet set by the owner) and each use logged with source, timestamp and attribution. Nothing here assumes transformative use clears copyright. | board only |

## 16. Similarity to the reference formula (rubric total 74 / 100)
| Component | Weight | Score | Why |
|---|---|---|---|
| Topic angle and promise | 10 | 8 | Single counted contradiction as the promise, like the reference's one-claim topic. |
| Hook architecture | 15 | 12 | Result and counted numbers on frame one; the reference opens on footage. |
| Narrative progression | 15 | 11 | One claim, three supports, a close; the reference is a single argument. |
| Scene pacing | 10 | 7 | Cuts every 5 to 8 s; reference Short is 3 long segments. |
| Visual sequence and assets | 15 | 8 | Board built; no top-half clip yet. |
| Evidence placement | 10 | 9 | Each number on its own card. |
| Motion and composition | 5 | 4 | Board motion good; split layout not built for this story. |
| Audio and transitions | 5 | 3 | Audio plan only. |
| Payoff and ending | 5 | 4 | Closing card restates. |
| Packaging | 10 | 8 | Counted-number title. |

As prepared: 74 of 100, below 85. Reaching 85 needs the split layout with a top-half clip (+8) and a chosen beat bed (+2).

## 17. Open blockers
- Split-screen (clip over board) layout does not exist for RivalTactic; only the full-board layout exists.
- Exact goal clips not acquired.
- No bed or SFX in the preview; the voice has not been listened to.
- Script 'not reviewed by the engine critic'.

## 18. Expected full-render time
MISSES the under-5-minute Short target: the preview job ran 17.5 minutes in Actions (07:30:51 to 07:48:17 UTC, run 47289797867). Not split into stages; cause undiagnosed.

## 19. Preview result (measured from the preview run's own files)
- Run: https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47289797867 (branch preview/rival-lines-japan-spain)
- Duration 30.96 s (limit 25 to 40 s); 1080x1920, 30 fps; 0 black segments, 0 frozen segments; engine QA pass.
- Narration gemini Rasalgethi, 30.4 s, 139.9 wpm, never sped up. Five scenes: result and pass counters, pass bars, shot map sized by xG, minute-by-minute timeline, two-line thesis.
- ALL GRAPHIC: no match footage and no split-screen layout; the reference Short is split-screen clip over board.
- Stills check: the contact sheet caught the pass bars mid count-up (Spain 883); frames at 13.2 s show 1,093 and '19% of the passes', matching the narration and the stored data.
- Attribution to StatsBomb Open Data is on screen in every scene.

Similarity after the preview: **72 / 100**. The design-stage score before the preview was 74; audio is voice only (3 down to 2) and no footage layer exists, so the score does not rise.
