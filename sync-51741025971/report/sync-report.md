# Sync report

Video `final-mix.mp4` at 30 fps. Overall: **FAIL**. Largest audio-vs-plan offset 0.0 frames; largest audio-vs-picture offset 4.0 frames (1 frame = 33 ms).

| Event | Sound role | Planned frame | Audio vs plan | Picture vs plan | Audio vs picture (frames) | Result |
|---|---|---|---|---|---|---|
| hook.193 | accent (onset) | 32.0 | 0.0 | 0.0 | 0.0 | pass |
| hook.band | impact (onset) | 115.0 | -0.0 | 0.0 | -0.0 | pass |
| goals.regroup | move (peak) | 160.0 | -0.0 | -2.0 | 2.0 | pass |
| goals.ronaldo | enter (peak) | 202.0 | -0.0 | 2.0 | -2.0 | pass |
| boots.drops | tick (onset) | 261.0 | 0.0 | -1.0 | 1.0 | pass |
| boots.drops #2 | tick (onset) | 265.0 | -0.0 | -3.0 | 3.0 | FAIL: audio more than 2 frames from the picture |
| boots.drops #3 | tick (onset) | 269.0 | 0.0 | -4.0 | 4.0 | FAIL: audio more than 2 frames from the picture (box was not quiet before the event (other elements moving)) |
| boots.drops #4 | tick (onset) | 273.0 | 0.0 | None | None | FAIL: audio more than 2 frames from the picture (box was not quiet before the event (other elements moving)) |
| peak.regroup | move (peak) | 415.0 | -0.0 | -3.0 | 3.0 | FAIL: audio more than 2 frames from the picture |
| peak.32 | accent (onset) | 494.0 | 0.0 | 0.0 | 0.0 | pass |
| peak.47 | reveal (peak) | 527.0 | 0.0 | 0.0 | 0.0 | pass |
| peak.record | impact (onset) | 619.0 | -0.0 | 0.0 | -0.0 | pass |
| giggs.162 | accent (onset) | 658.0 | -0.0 | None | None | FAIL: audio more than 2 frames from the picture (box was not quiet before the event (other elements moving)) |
| giggs.bars | draw (onset) | 722.0 | 0.0 | 0.0 | 0.0 | pass |
| verdict.giggs | click (onset) | 824.0 | 0.0 | 0.0 | 0.0 | pass |
| verdict.ronaldo | click (onset) | 866.0 | 0.0 | 0.0 | 0.0 | pass |
| verdict.salah | click (onset) | 914.0 | 0.0 | 0.0 | 0.0 | pass |
| close.band | riser (peak) | 963.0 | 0.0 | 0.0 | 0.0 | pass |

## Deliberate silences

- hook.salah: silent, on screen from frame 0, small settle under the first word: silent
- hook.left: silent, ordinary label
- boots.regroup: silent, the boot drops start straight after; one sound per moment
- boots.rank: silent, ordinary card; the boots carried this beat
- peak.31: silent, the comparison lands on 32
- giggs.regroup: merged into giggs.162, moves together with it: one coordinated sound
- giggs.titles: silent, 13 small pips: a sound each would be noise
- verdict.regroup: silent, the three verdict cards carry this beat, one click each
