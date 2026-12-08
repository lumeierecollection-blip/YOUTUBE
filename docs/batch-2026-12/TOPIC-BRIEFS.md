# Topic briefs, batch 2026-12 (selection state, 2026-12-04)

Checked against `data/topic-log.json` (channels 1, 2, 4 hold autopilot headline topics only; no World Cup match, Chagos, Baikonur, Hans Island or own-test topic appears) and against the existing episode modules in `platform/longform/v2/episodes/`. Facts below were read from the cited page on 2026-12-04 and are the starting point for the research record, not the research record itself: each is re-fetched into the episode's source file before it is scripted.

## Rival Lines (StatsBomb open data, data-only visuals plus credited Commons stills)

| Slot | Match | State |
|---|---|---|
| Long 1 | Argentina 1-2 Saudi Arabia, 2022-11-22 (3857300) | Episode, data and line-depth committed by the other process (e320560d). Scored 90.0 on `rl-long`. Not edited here. |
| Long 2 | Germany 1-2 Japan, 2022-11-23 (3857284) | `data/longform/rival/germany-japan.json` exists from the other process. Treated as theirs. |
| Short 1 | Japan 2-1 Spain, 2022-12-01 (3857255) | Events cached. Pass count over the match: Japan 253, Spain 1,093. Shots: Japan 6 (xG 1.16), Spain 12 (xG 0.86). Hook: the team with 253 of 1,346 passes (18.8 percent) won. No 360 file or lineups cached yet. |
| Short 2 | Netherlands 2-2 Argentina, 2022-12-09 (3869321) | Events, lineups and 360 cached. Over the match incl. extra time: Argentina 14 shots (xG 1.94), Netherlands 7 (xG 0.57). To check before scripting: minute of each Dutch goal and the shot type that produced it, and whether the shootout is counted in these totals (it is excluded here: period <= 4 only, shots period < 5). |

Held back: Morocco 0-0 Spain (Spain 1,068 passes, 12 shots, xG 0.49 over 120 min) and Morocco 1-0 Portugal. Both are near duplicates of the Japan-Spain hook (a possession side fails to score), so they stay in reserve.

Figures are counted from the events, not read from a summary. The Japan-Spain pass counts include both halves only (no extra time was played). The pass counts are attempted passes; completed counts are 177 and 993.

## Hidden Past

| Slot | Topic | Why it fits | Evidence read so far |
|---|---|---|---|
| Long 1 | Chagos Islands: the 1965 map change and the people removed | Dated documents, maps and an ICJ opinion; no current episode covers it (existing: Greenland, Hastings, Hormuz, Kaliningrad, MSH, Svalbard, Tilbury) | Wikipedia "Chagos Archipelago sovereignty dispute": British Indian Ocean Territory created 8 Nov 1965; 1,500 to 1,750 Chagossians removed 1967 to 1973; ICJ advisory opinion 25 Feb 2019 (13 to 1); UK-Mauritius agreement signed 22 May 2025. The page says the treaty is not yet in force as of Nov 2026 and ratification stalled. The script must date every status claim and must not state the treaty's outcome. |
| Long 2 | Baikonur: the Russian spaceport on rented Kazakh land | Dated lease, maps, archival launch photographs (public domain on Commons) | Wikipedia "Baikonur Cosmodrome": decree 12 Feb 1955; Sputnik 4 Oct 1957; Gagarin 12 Apr 1961; Russia rents it for $115 million a year through 2050; Kazakhstan seized the Baiterek launch complex in March 2023 over a $29.7 million debt. Lease year-of-signing and the 1994 and 2004 agreements still to be fetched from a primary or independent source. |
| Short 1 | Hans Island: the island Canada and Denmark split | A 1.3 km2 rock, one dated moment, a map | Wikipedia "Hans Island": left out of the 1973 treaty (in force 13 Mar 1974); 1984 flag and Danish schnapps / Canadian Club exchange; division agreed 14 Jun 2022, Denmark's parliament ratified 19 Dec 2023; new land border 1,280 m; Canada about 40 percent, Greenland about 60 percent. Overlaps the Greenland long-form's region only in geography. |
| Short 2 | Open. Candidates need one dated primary scan (Commons) and one measurable outcome. | | Chosen after the Chagos and Baikonur research, so the two longs do not use the same source set. |

Hidden Past rules carried into every spec: no Ken Burns or zoom on archival photographs, document treatment only for public-domain scans, PRIMARY SOURCE and LATER INTERPRETATION labelled apart, dated maps keep their date, no memes, no sound effects. Diagnosis says to put the named place and the outcome on frame 1.

## AI Tested (own tests only, not news)

| Slot | Topic | Method |
|---|---|---|
| Long 1 | One question set asked ten times to each of several free-tier models, counting how often a model agrees with itself | New questions not used in the 2026-11-29 run (that run used multiplication, 8.8 minus 8.11, which number is bigger, letter counting). New set: weekday of a fixed past date, word count of a fixed sentence, reverse a fixed word, alphabetical order of a fixed list, a unit conversion. Every question has a computable truth; the script that computes it ships with the data. Run in Actions with the same harness (`scripts/ai-consistency-test.mjs`, needs a new trigger because the existing workflow fires only on `render/short-26-rewrite` when `data/ai-tested/tests/request.txt` changes). Raw answers kept as an artifact and shown on screen. |
| Short 1 | One question from the same run, the one with the widest gap between models | Chosen from the data after the run, not before. Result shown in seconds 0 to 3 (diagnosis). |

Honest limit: model names, versions and free-tier availability change; the script states the run date and the exact model strings from the result file.

## Open before any scripting

- Confirm with the other process that it owns Germany-Japan as RL long 2. The rule is not to edit its files.
- Fetch the primary or independent sources for Chagos and Baikonur and list every URL in each episode's `SOURCES`.
- RL Shorts: pull lineups and 360 for 3857255, cache the Netherlands-Argentina goal events, and decide the length (see `SHORTS-FORMATS.md`).
