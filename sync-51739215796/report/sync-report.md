# Sync report

Video `final-mix.mp4` at 30 fps. Overall: **FAIL**. Largest audio-vs-plan offset 9.0 frames; largest audio-vs-picture offset 8.74 frames (1 frame = 33 ms).

| Event | Sound role | Planned frame | Audio anchor | Picture moment | Audio vs picture (frames) | Result |
|---|---|---|---|---|---|---|
| hook.193 | accent (onset) | 31.0 | 31.0 | 31.83 | -0.83 | FAIL: sound before its graphic moves |
| hook.band | impact (onset) | 114.0 | 114.0 | 114.21 | -0.21 | pass |
| goals.regroup | move (peak) | 159.0 | 159.0 | 161.0 | -2.0 | pass |
| goals.ronaldo | enter (peak) | 201.0 | 201.0 | 204.0 | -3.0 | FAIL: audio more than 2 frames from the visual moment |
| boots.drops | tick (onset) | 260.0 | 269.0 | 260.26 | 8.74 | FAIL: audio not within 1 frame of plan; audio more than 2 frames from the visual moment |
| boots.drops #2 | tick (onset) | 264.0 | 269.0 | 264.26 | 4.74 | FAIL: audio not within 1 frame of plan; audio more than 2 frames from the visual moment |
| boots.drops #3 | tick (onset) | 269.0 | 269.0 | 269.26 | -0.26 | pass |
| boots.drops #4 | tick (onset) | 273.0 | 269.0 | 273.26 | -4.26 | FAIL: audio not within 1 frame of plan; audio more than 2 frames from the visual moment |
| peak.regroup | move (peak) | 415.0 | 415.0 | 416.0 | -1.0 | pass |
| peak.32 | accent (onset) | 494.0 | 494.0 | 494.46 | -0.46 | pass |
| peak.47 | reveal (peak) | 526.0 | 526.0 | 528.57 | -2.57 | FAIL: audio more than 2 frames from the visual moment |
| peak.record | impact (onset) | 619.0 | 619.0 | 620.24 | -1.24 | pass |
| giggs.162 | accent (onset) | 658.0 | 658.0 | 652.22 | 5.78 | FAIL: audio more than 2 frames from the visual moment |
| giggs.bars | draw (onset) | 720 | 720.0 | 721.52 | -1.52 | FAIL: sound before its graphic moves |
| verdict.giggs | click (onset) | 823.0 | 823.0 | 825.55 | -2.55 | FAIL: audio more than 2 frames from the visual moment |
| verdict.ronaldo | click (onset) | 866.0 | 866.0 | 869.49 | -3.49 | FAIL: audio more than 2 frames from the visual moment |
| verdict.salah | click (onset) | 913.0 | 913.0 | 915.58 | -2.58 | FAIL: audio more than 2 frames from the visual moment |
| close.band | riser (peak) | 967.0 | 967.0 | 969.16 | -2.16 | FAIL: audio more than 2 frames from the visual moment |

## Deliberate silences

- hook.salah: silent, on screen from frame 0, small settle under the first word: silent
- hook.left: silent, ordinary label
- boots.regroup: silent, the boot drops start straight after; one sound per moment
- boots.rank: silent, ordinary card; the boots carried this beat
- peak.31: silent, the comparison lands on 32
- giggs.regroup: merged into giggs.162, moves together with it: one coordinated sound
- giggs.titles: silent, 13 small pips: a sound each would be noise
- verdict.regroup: silent, the three verdict cards carry this beat, one click each
