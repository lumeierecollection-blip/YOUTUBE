# Rival Lines: full-frame tactical Short plan

Written 2026-12-18. It replaces the RL-S1 layout, which was parked at 71: the pitch filled about a third of the frame and each beat was two stills.

## Requirements (owner, 2026-12-18)

1. The pitch fills **at least 70 % of the 1080x1920 frame area** in every board shot. A repo tool measures this (`tools/visual-qc/pitch_fill.py`). Fill is the share of pixels inside the drawn pitch boundary. Claude's eye is not the measure.
2. Movement is **animated along logged coordinates only**: StatsBomb event `location`, `pass.end_location`, `carry.end_location`, `shot.end_location`, and 360 freeze-frame player positions. Nothing between logged points is invented. Between two logged points the ball moves in a straight line, at a speed set by the event timestamps. The frame shows "Positions: StatsBomb event and 360 data".
3. Players appear only where a 360 frame places them, and only while that frame is current. Players outside the camera view are not drawn, and the frame says so.
4. The structure follows the Rival Lines Shorts formula (`FORMULA.md`):
   - speech from 0.1 s;
   - a claim hook;
   - 3 to 6 beats, the last starting at 78 to 95 % of runtime;
   - a board phase change every 2.7 to 6 s;
   - no question, 0 to 1 spoken numbers.
   - Length at most 35 s.
5. Audio follows the owner's rule: stem mix to -18 LUFS, TP <= -1. The references measure -20.9 to -21.8 LUFS. Human listening review is mandatory.

## Layout

- **Vertical half pitch, zoomed to the action.** An SVG pitch is drawn from StatsBomb 120x80 coordinates in an OpenFilm page (the same pattern as `tools/hp-assemble/map.html`).
  - The camera is a viewBox that frames the region of the current beat's events plus a 6-unit margin.
  - The box is padded to 9:16, so the pitch spans the full frame width.
  - Camera moves between beats are eased pans and zooms of the viewBox, never cuts to a different picture.
- **Fill check:** the viewBox must stay inside the pitch, so every pixel is pitch, apart from the caption and the top strip.
  - The top strip is 140 px with the channel mark and the match label.
  - Captions are text over the pitch, with no band, in the bottom 25 % but inside the 54 px margin.
  - Target fill is about 92 %, against a floor of 70 %.
- **Colours:**
  - Pitch: dark green #0f3d2e with white lines at 60 % opacity.
  - Teams: one colour each, from the team kit, labelled with the team name.
  - Ball: white with a short trail.
  - Action arrow: gold, drawn progressively along the logged path.
- **Labels:** player surnames from StatsBomb `player.name`, placed next to the dot, 30-34 px bold with an outline.

## Animation grammar (mapped to reference phases)

| Reference phase type | Our equivalent |
|---|---|
| Board with presenter arrows | Gold arrow drawn along `pass.end_location`, in time with the narration word for that pass |
| Zoom to key area | viewBox ease to the event region over 0.6 s |
| Highlight of a player | Ring pulse on the actor dot (scale 1 to 1.4, 0.4 s) |
| Text callout | Pill label: event type and minute, from the data |
| Final frame | The goal or shot end location, with net ripple lines (illustrative, labelled) |

## Match and story (first build)

- Match: Japan 2-1 Spain, FIFA World Cup 2022 (StatsBomb open data, match 3857264, as in RL-S1).
- Story: the winning goal in the 51st minute, through the events already resolved in `data/rival-lines/RL-S1/spec.json`.
- The script is new and follows the formula beat plan. The RL-S1 review findings are carried forward: no clipped footer, punctuation in the captions, every fact from the data.

## Rights

StatsBomb open-data terms (see `../../playbooks/RIVAL-LINES.md`): private benchmarking is allowed. A Private upload is not publication. Any public or monetised release needs written consent from StatsBomb or another licensed data source, plus the StatsBomb logo. Until then the video stays Private.

## Pipeline

`pipeline/run.py rival-lines shorts RL-S2` does the following:
- the blueprint check;
- the script step (Claude);
- evidence, which is the data itself;
- `tools/rl-fullframe/` building the page and timings;
- OpenFilm render;
- `tools/audio-mix/mix_stems.sh`;
- `tools/visual-qc/visual_clean.py` and `pitch_fill.py`;
- the audio review package;
- the independent review;
- `upload-private` (slot to be confirmed: Rival Lines' channel secret must be verified before upload).
