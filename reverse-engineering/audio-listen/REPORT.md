# Audio listen report

Run 49224880872. Same analyser as the reference audio library (asr.py + analyze.py). Measured, not judged by ear.

Reference targets (data/rival-lines/audio-library/audio-design-analysis.md): Football Made Simple first word 0:00.0, speech ~84% of runtime, bed about -12 dB under the voice, impacts ~0.6/min, whooshes ~0.9/min. Paper Pitch bed about -14 dB.

| id | duration s | first speech s | speech % | bed vs voice dB (median) | music sections | impacts/min | whooshes/min | clicks/min | silences |
|---|---|---|---|---|---|---|---|---|---|
| rl-pitch-clasicos-v1 | 28.3 | 5.53 | 58 | n/a | 0 of 0 | 6.4 | 0.0 | 10.6 | 1 |
| rl-halftime-published | 244.5 | 0.37 | 81 | -29.2 | 4 of 4 | 8.6 | 1.7 | 6.9 | 4 |
