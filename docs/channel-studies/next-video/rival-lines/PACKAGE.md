# Next-video package — Rival Lines
**Status: PRE-PRODUCTION. Nothing rendered, nothing uploaded.** Every number below is computed by `compute_stats.py` from StatsBomb open data (`stats.json`).

## 1. Topic and rationale
"Two Clásicos, 11 goals from 5.04 xG": did Barcelona's 5–0 (29 Nov 2010) and 6–2 away win (2 May 2009) match the chances they created? Chosen because (a) both matches are in the open data, (b) the numbers come from stored events we compute ourselves, (c) there is no footage dependency, (d) it uses the data-led format already in `rival-lines-*.mjs` episodes. The topic was selected by the pipeline's own evidence; no user input needed.

## 2. Audience promise
"You will see, shot by shot, how far two famous scorelines were from what the chances alone would predict — and what that does and does not mean."

## 3. Research requirements
Re-run `compute_stats.py` on freshly fetched event files (pin the commit hash this time); verify the two scorelines, dates and venues against StatsBomb `matches/11/22.json` and `11/41.json` (done: 69299 = 2010-11-29 Barcelona 5–0 Real Madrid, La Liga 2010/2011, Spotify Camp Nou; 69249 = 2009-05-02 Real Madrid 2–6 Barcelona, La Liga 2008/2009, Bernabéu). Any context beyond the data (title race, managers, what the result meant) needs a fetched primary/secondary source before it is written — **none is in this package, so none is used**.

## 4. Verified source list
| ID | Source | Verified how |
|---|---|---|
| SB1 | StatsBomb open data, events file 69299 | fetched 2026-12-12 via raw.githubusercontent.com; computed |
| SB2 | StatsBomb open data, events file 69249 | same |
| SB3 | StatsBomb open data, StatsBomb `matches/11/22.json` and `matches/11/41.json` | read from a sparse clone (HEAD 4b73468…) |
| SB4 | StatsBomb Terms: "state the data source as StatsBomb and use our logo (Media Pack)" | read in the clone's README |
Not verified (do not use): any claim about why the results happened.

## 5. Strongest factual angle
Computed: 5–0 match — Barcelona 14 shots, 2.77 xG, 5 goals; Real Madrid 5 shots, 0.13 xG, 0 goals. 2–6 match — Barcelona 17 shots, 2.27 xG, 6 goals; Real Madrid 5 shots, 0.67 xG, 2 goals. Combined: Barcelona 11 goals from 5.04 xG (31 shots); Real Madrid 2 goals from 0.80 xG (10 shots). Given the shot-by-shot xG values, treating shots as independent, the chance of Barcelona scoring ≥ 5 in the first match is 7.7 % and ≥ 6 in the second 0.9 % (Poisson-binomial; assumes StatsBomb xG is calibrated and shots independent — stated on screen). So: dominant in chances **and** unusually clinical. Two matches cannot explain why.

## 6. Title options
1. "Barcelona Scored 11 Goals From 5 xG in Two Clásicos" (numeric, matches data)
2. "Did Barcelona Really Deserve 5–0 and 6–2? We Measured Every Shot"
3. "The Clásico Scorelines That Beat the Maths"
Title 1 preferred (claim = exact data). Avoid "deserve" if the video does not define it.

## 7. Thumbnail concept
Original pitch diagram, two dots-per-shot clusters sized by xG; big text "11 goals / 5.04 xG"; two team names as text. No faces, no crests, no footage. Colours from `channels.json` ch-04 only.

## 8. Opening hook (≤ 25 s, number first)
"Eleven goals. That's what Barcelona scored in two Clásicos. The shots they took were worth five, by StatsBomb's model. Real Madrid scored two from shots worth less than one. So were these scorelines earned, or lucky? We're going to count every shot."

## 9. Full outline
Cold open number → the question → what xG is and the two caveats → match 1 pitch shot map → match 1 the other numbers (passes, pressures) → match 2 shot map → match 2 numbers → how unlikely, honestly (7.7 %, 0.9 %, assumptions) → what two matches can't tell us → comment question.

## 10. Format recommendation
**Long-form, 6–7 min**, plus one 35-s Short ("11 goals from 5.04 xG", the shot-map animation). Not a Short only: the caveats need room.

## 11. Duration and word count
6:30 at 160 wpm ≈ 1,040 words; Short ≈ 85 words.

## 12. Beats and per-beat visual plan
| Beat | Narration intent | Visual (all original) | Data |
|---|---|---|---|
| B01 hook | the 11-vs-5.04 gap | two big numbers, the second ticking | stats.json totals |
| B02 question | earned or lucky | pitch outline, empty | — |
| B03 xG explained | xG = model probability of a shot scoring; StatsBomb's | one shot animated with its probability | SB4 for attribution; definition stated as "StatsBomb's model" |
| B04 match 1 map | 14 vs 5 shots | pitch with 19 shots sized by xG, goals filled | 69299 |
| B05 match 1 goals | Xavi 9', Pedro 17', Villa 54' and 57', Jeffrén 90' with xG 0.43, 0.90, 0.36, 0.16, 0.27 | timeline strip with xG chips | 69299 goal_list |
| B06 match 1 other numbers | passes 723 vs 371; pressures 95 vs 240 | two paired bars changing state | 69299 |
| B07 match 2 map | 17 vs 5 shots | same layout | 69249 |
| B08 match 2 goals | Barcelona: Henry 17', Puyol 19', Messi 35', Henry 57', Messi 74', Piqué 82'; Real Madrid: Higuaín 13', Ramos 55' | timeline strip | 69249 goal_list |
| B09 how unlikely | 7.7 % and 0.9 %, assumptions on screen | a bar of the full goal-count distribution with the actual marked | compute_stats.py |
| B10 limits + close | two matches, xG model, no cause; comment question | text card | — |

## 13. Required assets
All original, generated from data: pitch template (120×80 StatsBomb coordinates), shot dots, timeline strips, distribution bars, StatsBomb logo from the Media Pack (**not yet obtained — Media Pack not fetched; blocker for publishing**). No photos or footage needed.

## 14. Motion instructions
Charts change state (dots appear in match-minute order; bars morph between matches) [O: Paper Pitch]; no cuts between chart states; one ticking counter; ≤ 1 emphasis per beat; no bounce, no glow.

## 15. Narration and audio direction
150–165 wpm, neutral, number once per sentence; say "according to StatsBomb's model" for xG. Disclose synthetic TTS if used (owner decision pending).

## 16. Music and SFX
Low rhythmic bed from the licensed library (`rival-lines-audio` skill) with licence recorded; a soft tick per goal marker. No track is claimed as listened to; licence of each sound must be checked before render.

## 17. On-screen text
Match label with date and venue; "xG: StatsBomb model"; "Source: StatsBomb open data" with logo; assumptions line on B09: "assumes shots are independent and xG is calibrated".

## 18. Source and rights register
| Asset | Origin | Licence/basis | Status |
|---|---|---|---|
| Event data | StatsBomb open data | free for publication with attribution + logo (README T&C); **commercial/monetised use needs owner confirmation** (`docs/longform/MEDIA-ACQUISITION.md`) | OK to prepare; owner confirm before monetised upload |
| StatsBomb logo | StatsBomb Media Pack | per its pack terms | **not obtained** |
| Diagrams | original, generated here | ours | n/a |
| Music/SFX | licensed library | record per track | **to verify** |
| Footage/photos | none used | — | n/a |
Explicitly excluded: `channels/rival-lines/episodes/realm-*/footage/` (rights unestablished).

## 19. QA checklist
- [ ] `compute_stats.py` re-run on commit-pinned files; stats.json unchanged or updated everywhere
- [ ] every number on screen = a stats.json field
- [ ] xG labelled "StatsBomb model"; assumptions line on B09
- [ ] attribution + logo present; owner confirmation of commercial terms recorded
- [ ] no footage/photo asset in the manifest
- [ ] each diagram type inspected as a rendered frame before sign-off
- [ ] config `b_roll_sources` "budget apps" not relied on
- [ ] no claim about cause, tactics or manager intent without a fetched source
