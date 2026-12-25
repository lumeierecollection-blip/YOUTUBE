# Sync report

Video `final-mix.mp4` at 30 fps. Overall: **PASS**. Largest audio-vs-plan offset 0.0 frames; largest audio-vs-picture offset 2.0 frames (1 frame = 33 ms). Picture timing not measurable for boots.drops #2 (other elements move through the same area); their audio is still checked against plan.

| Event | Sound role | Planned frame | Audio vs plan | Picture vs plan | Audio vs picture (frames) | Result |
|---|---|---|---|---|---|---|
| hook.193 | accent (onset) | 42.0 | 0.0 | 0.0 | 0.0 | pass |
| hook.band | impact (onset) | 142.0 | -0.0 | 0.0 | -0.0 | pass |
| goals.regroup | move (peak) | 198.0 | 0.0 | 1.0 | -1.0 | pass (measured at the fastest frame) |
| goals.ronaldo | enter (peak) | 251.0 | 0.0 | 2.0 | -2.0 | pass |
| boots.drops | tick (onset) | 325.0 | -0.0 | -1.0 | 1.0 | pass |
| boots.drops #2 | tick (onset) | 330 | 0.0 | None | None | pass (not measurable: other elements move through this box at the same time) |
| boots.drops #3 | tick (onset) | 334.0 | -0.0 | 0.0 | -0.0 | pass |
| boots.drops #4 | tick (onset) | 338.0 | 0.0 | 0.0 | 0.0 | pass |
| peak.regroup | move (peak) | 517.0 | -0.0 | 2.0 | -2.0 | pass (measured at the fastest frame) |
| peak.32 | accent (onset) | 613.0 | -0.0 | 0.0 | -0.0 | pass |
| peak.47 | reveal (peak) | 660 | 0.0 | 0.0 | 0.0 | pass |
| peak.record | impact (onset) | 777.0 | 0.0 | 0.0 | 0.0 | pass |
| giggs.162 | accent (onset) | 828.0 | 0.0 | 0.0 | 0.0 | pass |
| giggs.bars | draw (onset) | 905.0 | 0.0 | 0.0 | 0.0 | pass |
| verdict.giggs | click (onset) | 1037.0 | 0.0 | 0.0 | 0.0 | pass |
| verdict.ronaldo | click (onset) | 1088.0 | 0.0 | 1.0 | -1.0 | pass |
| verdict.salah | click (onset) | 1148.0 | 0.0 | 1.0 | -1.0 | pass |
| close.band | riser (peak) | 1209.0 | 0.0 | 0.0 | 0.0 | pass |

## Deliberate silences

- hook.salah: silent, on screen from frame 0, small settle under the first word: silent
- hook.left: silent, ordinary label
- boots.regroup: silent, the boot drops start straight after; one sound per moment
- boots.rank: silent, ordinary card; the boots carried this beat
- peak.31: silent, the comparison lands on 32
- giggs.regroup: dropped, within 0.35 s of giggs.162, which outranks it
- giggs.titles: silent, 13 small pips: a sound each would be noise
- verdict.regroup: silent, the three verdict cards carry this beat, one click each
