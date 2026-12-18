# Rival Lines: footage sourcing strategy

Status: strategy and rules, 2026-12-17. No Rival Lines video has been produced under it yet. Nothing here is a completion claim.

## Rule

Every shot in a Rival Lines video must be about the specific match or event the video covers. Unrelated match footage is never a substitute. Every asset has a provenance record (`schemas/shot-provenance.schema.json`) before it is used.

## Priority order (use the highest level that is available for the story)

| Level | Source | Rights status needed | Notes |
|---|---|---|---|
| 1 | Verified rights-cleared footage of the specific event | Licence evidence on file: public domain, CC0, CC BY or CC BY-SA, or a written licence from the owner | For the 2022 World Cup matches, `Mehr News` clips on Wikimedia Commons under CC BY 4.0 were noted in the batch's `RL-COVERAGE.md`. Check each file page for the licence and the author. |
| 2 | Verified rights-cleared match-specific photographs | Same | Commons photos of the match, players or stadium. Attribution is recorded per photo. |
| 3 | Relevant licensed football footage | Written licence covering our use | Only if the owner buys or already holds a licence. Not assumed. Not purchased by me. |
| 4 | Original tactical-board animation that shows the real tactical situation | Original work. Data licence must allow use | Real players, real positions and real movements, drawn from event and tracking data (see below). The board states the data source. |
| 5 | Original diagrams, timelines and reconstructions | Original work | A reconstruction is labelled as a reconstruction. It is never presented as footage. |

## What is not allowed

- Club, league or broadcaster YouTube footage, even if trimmed or muted. This is exactly what the 98 clips under `channels/rival-lines/episodes/*/footage` were (see `RIGHTS-CLEANUP-PLAN.md`).
- Archive-era football footage assumed to be public domain. Age does not decide it. Each item needs a verified status (publication date, country, rights holder, or a licence). Broadcast footage from old World Cups is usually still owned.
- The FIFA audiovisual archive. It is a commercial licensing archive, not a free source.
- Match footage from a different game used as "illustration".
- AI-generated imagery presented as footage or as a photo.

## Level 4 data: StatsBomb open data and 360 frames

- Verified 2026-12-17 against `statsbomb/open-data` on GitHub: competition 43, season 106 (2022 World Cup) lists 64 matches. Event files and 360 files both return HTTP 200 for all four batch matches:

| Match | StatsBomb match id |
|---|---|
| Argentina 1-2 Saudi Arabia (2022-11-22) | 3857300 |
| Germany 1-2 Japan (2022-11-23) | 3857284 |
| Japan 2-1 Spain (2022-12-01) | 3857255 |
| Netherlands 2-2 Argentina (2022-12-09, quarter-final) | 3869321 |

- The tactic board for a moment uses the 360 freeze frame at the event (shot, goal, pass), so positions are real, not invented. Movement between events is interpolated and labelled as such.
- Licence: the README asks that anything published from the data states StatsBomb as the source and uses their logo from their media pack. The board carries that credit. The full user agreement (`LICENSE.pdf`) was not read in this session; read it before publishing.

## Provenance record per asset

Fields (see the schema): asset id, story beat, source URL, source type, author, licence, licence evidence (URL and retrieval date), permitted use, attribution text, class (A cleared, B internal reference only, C unavailable), transformation (trim, crop, speed), and approver. An asset without licence evidence is class C and cannot be rendered into a video.

## Tooling

- `scripts/footage/footage.mjs`: searches Commons, the Internet Archive, YouTube metadata and Pixabay, classifies candidates A, B or C, and writes `data/rival-lines/footage-register.json`. YouTube results are metadata only and are class B at best. The tool is ported but its real hit rate is unmeasured: the Commons API returned "search too busy" during the first tests.
- `qc/creative_review.py` treats unrelated footage, missing provenance and unverified rights as critical failures. A critical failure overrides the score.

## Per-video plan for the four Rival Lines videos in the batch

| Video | Level reachable now | Action |
|---|---|---|
| RL-S1 Japan 2-1 Spain | 4 (board from 360 data), 1 and 2 if Commons has cleared clips or photos | Search Commons for the match; otherwise tactic board only |
| RL-S2 Netherlands 2-2 Argentina | 4 | Board of the late equaliser set piece from freeze frames |
| RL-L1 Argentina 1-2 Saudi Arabia | 1 or 2 for crowd and stadium; 4 for the offside trap | Offside-line animation from freeze frames is the core evidence |
| RL-L2 Germany 1-2 Japan | 4 and 5 | Substitutions and shape changes as a timeline plus boards |

These levels are my estimate. They are confirmed per beat only when a register entry exists.
