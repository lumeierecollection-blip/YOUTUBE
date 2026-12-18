# Rival Lines playbook (provisional)

Identity: football tactics explained from what actually happened in a match. Footage must be story-specific and rights-cleared with a per-asset provenance record. No unrelated match footage.

Footage priority:

1. Verified rights-cleared event footage.
2. Rights-cleared match photographs.
3. Relevant licensed football footage.
4. Original tactical-board animation of the actual situation, built from open event data (StatsBomb open data) with verified positions.
5. Original diagrams and reconstructions, labelled as such.

Never invent a movement. StatsBomb does not cover every match. If a match has no event data, the board route is not available for it.

## Shorts

References: Football Made Simple, 3 clips, 27 to 60 s, 5.4 to 10 s average shot, 4 to 8 cuts.

OBSERVED: layout is a presenter or interview picture over a tactics board, not match footage (one contact sheet viewed). Speech begins within 0.3 s.

INFERRED: the value is the tactical diagram plus a clear spoken claim. Our version is faceless, so the board carries the whole picture.

Evidence gaps: one contact sheet of three. Other football Shorts channels, especially faceless ones, are not yet studied.

## Long-form

Reference: one Barcelona video, first 120 s only (38 shots by rea-video, 31 by PySceneDetect, 3.2 s average, music present, no contact sheet viewed).

INFERRED: fast cutting between footage, graphics and text. This format needs the most footage, so it depends on the sourcing system and cleared material.

Evidence gaps: one 120 s window. More references needed.

## Original tactical-board route (built 2026-12-17)

- `tools/tactical-board/board.py` draws one 1080x1920 frame per beat with mplsoccer from a StatsBomb event file and a 360 freeze-frame file. Each beat in a spec names an event index. Narration text uses placeholders such as `{2507.player}` and `{2510.xg}` that are filled from the same event, so the script cannot state something the data does not.
- It writes `script-map.json`, linking each frame to its script text and event uuids.
- Players are drawn only where the 360 data places them in camera view. The frame says so.
- First spec: `data/rival-lines/RL-S1/spec.json`, Japan 2-1 Spain, FIFA World Cup 2022, the winning goal in the 51st minute.
- Facts outside the data (for example that VAR checked the ball on the line) need a cited public source before they are used in a script.
- StatsBomb Public Data User Agreement (LICENSE.pdf, 8 Sept 2023, read 2026-12-17):
  - 1.2.1: the user may not edit, distort, distribute, reproduce, sell or provide the data to any external or third party.
  - 1.2.2: the user may not commercially exploit the data or any analysis derived from it.
  - 1.4: any publication of analysis formed from the data must carry the StatsBomb logo.
  - 2.2: registration with name and email is requested.
  - Analysis may be shared publicly.
  - Consequence: private benchmarking is fine. Public or monetised publication conflicts with 1.2.2 and needs the logo (1.4). OWNER DECISION: get written consent from StatsBomb, or switch to a source whose licence allows monetised use. Until then no Rival Lines board video is published, and the logo asset is not copied into the repo.
