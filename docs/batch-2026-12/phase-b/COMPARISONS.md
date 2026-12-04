# Side-by-side comparisons: reference versus new preview (Phase B, 2026-12-04)

How to read this. For each video: the reference scene sequence, our preview scene sequence, what matched, what differs on purpose, and what is unresolved. Our contact sheets are in `previews/<ID>-contact.jpg`.

The composite images that put a reference contact sheet above ours were built locally and are **not committed**: the reference frames are third-party material. They are delivered to the owner outside the repo. Reference descriptions below come from `docs/batch-2026-12/REFERENCE-ANALYSIS.md` (ffmpeg measurements plus Gemini model analysis; nobody has listened to any reference audio).

Long-form previews are **stills** from the real episode composition (an "a" and a "b" frame per beat, from the episode-stills workflow), not rendered video. Short previews are real rendered videos from the real Short composition. No long has had a full video render in this phase.

Similarity scores are the package rubric (topic 10, hook 15, progression 15, pacing 10, visual sequence 15, evidence 10, motion 5, audio 5, payoff 5, packaging 10). **None of the ten reaches the 85 target.** Scores are my own judgement against the rubric, not a measurement.

| ID | Reference | Score now | Design-stage score |
|---|---|---|---|
| RL-L1 | `N8PZt_9_adI` | 73 | 73 |
| RL-L2 | `N8PZt_9_adI` | 74 | 74 |
| RL-S1 | `hobQPdmazx0` | 72 | 74 |
| RL-S2 | `fJNdfptwWho` | 72 | 74 |
| HP-L1 | `WiRLNEl-4bk` | 70 | 70 |
| HP-L2 | `WiRLNEl-4bk` | 70 | 70 |
| HP-S1 | `3wFAMwKi3O0` | 80 | 77 |
| HP-S2 | `3wFAMwKi3O0` | 78 | 77 |
| AT-L1 | `h5zkzon0gM4` | 69 | 69 |
| AT-S1 | `g3Mh8Hws-jo` | 66 | 75 |

Long scores are unchanged from design because a stills preview cannot test pacing, motion or audio, which carry much of the rubric.

## RL-L1 Argentina 1-2 Saudi Arabia (long) against Football Made Simple

- Reference scene: numeric hook with a counter, quick highlights, then a repeating unit of a dark tactical board (icons, pass paths, shaded zones) followed by matching broadcast footage with a ring on the player, a "coming up" board, a table, a results ending.
- Our preview scene: big "10 ARGENTINA PASSES ENDED OFFSIDE" hook; full-time card; a labelled squad photo; a 4-4-2 against 4-1-4-1 shape board; four event boards (24', 35', 48', 53') drawn from StatsBomb 360 frames with the offside line; a "34.5 units from own goal line" figure; half-time and full-time bar tables; minute-by-minute timeline; a labelled file photo of a 2022 final penalty.
- Matched: counted number first, dark board as the main language, one callout per scene, table ending, honest limits.
- Differs on purpose: ours tests one claim in one match with event data; the reference profiles a coach's system. No filler footage.
- Unresolved: **no exact-event footage exists, so the board-then-footage unit is half missing.** The reference alternates board and clip on an 8 to 20 s cycle; ours is board only. The 2022 final photo is labelled "not this match" and is a sponsor-board-heavy broadcast-style file photo; it should probably be dropped rather than kept as filler. Pace and bed untested.

## RL-L2 Germany 1-2 Japan (long) against Football Made Simple

- Reference scene: as above.
- Our preview scene: same board architecture; half-time shape change shown on the board with the numbers and both goals, plus a stadium photo (Khalifa International, 2009, labelled).
- Matched: board language, counted hook, results table, limits.
- Differs on purpose: the reference's subject (Flick) is our subject's opponent, so the audience link is the coach; the claim is tested rather than profiled.
- Unresolved: no footage; the ESPN 76' versus our 75' clock difference is handled in captions and must be kept; no analytics for the channel, so the topic choice is a stated hypothesis.

## RL-S1 Japan 2-1 Spain: 253 passes vs 1,093 (Short, 31.0 s, run 47289797867) against `hobQPdmazx0`

- Reference scene: 37 s, 2 hard cuts; split layout with clip or interview on top and an animated board below; word-synced captions; one-line restatement at the end.
- Our preview scene: five scenes, all graphic: pass-count bars, shape boards, captions, closing line.
- Matched: persistent board, word-synced lower-third captions, hard cuts, one claim per scene, length close to the reference.
- Differs: **no top-half clip and no split layout.** The split layout does not exist in the engine. The reference's top half is interview audio and video that we do not have.
- Unresolved: contact sheet shows the pass bars mid count-up at one frame (883); the 13.2 s frame shows 1,093 and 19%. That is a sampling artefact, not a data error. Job took 17.5 min against a 5 min target. Script not reviewed by the engine critic. Voice and bed not listened to; no bed or SFX built.

## RL-S2 Netherlands 2-2 Argentina: 1 shot in 82 minutes (Short, 31.3 s, run 47289791080) against `fJNdfptwWho` (alternate reference)

- Reference scene: 55 s, about 8 s per shot; board with a hip-hop bed and a pop or whoosh on the score reveal (model analysis, uncertain).
- Our preview scene: four scenes, all graphic.
- Matched: single-claim structure, board, captions, reveal on the key number.
- Differs: no clip, no bed, no SFX; shorter than the reference.
- Unresolved: same as RL-S1; the job took 11.5 min.

## HP-L1 Chagos and HP-L2 Baikonur (long) against RealLifeLore Nepal flood

- Reference scene: 30 min; opens on 15 to 30 s of uncut source footage with Source and Location/Date tags; maps only where needed; archival photos for history; captions on a semi-transparent bar; somber voice, ambient bed, no SFX.
- Our preview scene: satellite map base (Sentinel-2) with map overlays, archival file photos, quoted-source evidence cards, figures cards. Both episodes include file photos that are labelled "not this event".
- Matched: ground the story in imagery of the place; maps used where distance or border is the point; sources credited on screen; the old cream-paper look is not the lead.
- Differs on purpose: the reference opens on real footage of the event; we have none, so the opening is satellite imagery. Our long is about 5 min against the reference's 30.
- Unresolved: the ESTABLISHED / DISPUTED tag layer is not built, which the directive asks for; primary sources (UN resolution, ICJ opinion, the lease) are not read, only quoted as "as quoted in Wikipedia"; a previous Chagos long render timed out at the finish step and was never diagnosed, so the render time is unproven; the Baikonur line "crewed space flight" was heard by ASR as "crude space flight" in an earlier check and must be re-read in the voice.

## HP-S1 Northwest Angle (Short, 33.2 s, run 47301118680) against `3wFAMwKi3O0`

- Reference scene: one continuous satellite map, 0 hard cuts; red fills and border lines drawn as the sentence names them; bold word-synced captions; comparison map in the middle; spoken call to action.
- Our preview scene: one continuous Sentinel-2 camera across eight beats: Angle in red with the 49th parallel, the 1783 treaty line, a labelled schematic oval for the Mitchell Map, the route to Lake Itasca, the 1818 correction, the 1842 confirmation, a stat panel (149 people, 70% trust land), a closing question.
- Matched: continuous satellite base, overlays drawn with the narration, word-synced captions, hook that challenges an assumption, source line on screen.
- Differs: ours stays regional where the reference zooms from a continent to a city; ours ends on a question rather than a spoken CTA.
- Unresolved: the oval is a schematic, not the Mitchell Map (not located); the stat panel overlaps the polygon in the last-but-one scene; the Itasca route is OSRM's 26.0 mi against the article's 25 mi; boundaries are OSM-derived, not survey lines; overlay colours are code constants (SCR-13 gap); captions can cross a sentence boundary ("149 people live there The"); job took 16.4 min.

## HP-S2 Point Roberts (Short, 30.2 s, run 47301118845) against `3wFAMwKi3O0`

- Reference scene: as above.
- Our preview scene: six beats on one satellite camera, peninsula and the land route through Canada drawn as narrated.
- Matched: as HP-S1.
- Differs: the store-grant and border-closure beats did not fit the window and were dropped, so the Short tells less than the package plans.
- Unresolved: Sentinel-2 mosaic seams visible over the water; school detail dates from the article and needs a re-check; job took 18.4 min.

## AT-L1 Consistency (long) against AI Search `h5zkzon0gM4`

- Reference scene: fast montage opening (1 to 3 s cuts), then real website and benchmark captures with cursor movement, custom flat diagrams, small black label boxes.
- Our preview scene: stored replies drawn as chat and grid panels from our own run 47221594144; bar panels (some blank in the stills); a limits card; a text-heavy verdict scene.
- Matched: white editorial layout, counted evidence, labels naming the item.
- Differs: **no real browser or software capture.** The reference is mostly real captures.
- Unresolved: blank bar panels and the text-heavy verdict scene need fixing; the draft is 440 words, about 2.3 min, against the 5 min target and the reference's 14 min; the earlier "AI long re-render" run 47240205476 was never inspected; a failing `tests` workflow on `lfr/ai-tested-consistency` is undiagnosed.

## AT-S1 Same question, 10 times (Short, 36.05 s, run 47304503690) against `g3Mh8Hws-jo`

- Reference scene: person on camera with text for 6 s, then rapid real captures with bounce-in labels every 2 to 4 s, driving bed, whoosh and pop SFX, spoken ending.
- Our preview scene: six scenes: the prompt and model cards, four score bars (10, 8, 2, 0), Qwen's ten stored replies as chips, Allam's ten replies, seven-question totals, a limits card with the closing question. Every figure is asserted against the stored file at module load.
- Matched: hook states the premise at once, counted evidence, elements entering on the beat, a spoken closing question.
- Differs on purpose: no on-camera person; 36 s instead of 106 s (Phase B Short rule 25 to 40 s).
- Unresolved: **no real capture**; hook and score scenes leave the lower third of the frame empty; the spread (10 versus 0) arrives in scene 2, not frame one; no bed or SFX; `max_shorts_seconds` is 30 in `config/channel-registry.json` and must be raised; script not reviewed by the engine critic. The first render's title overlap (run 47302236333) is fixed in this render.
