# Audio listen report

Run 49227245146. Same analyser as the reference audio library (asr.py + analyze.py). Measured, not judged by ear.

Reference targets (data/rival-lines/audio-library/audio-design-analysis.md): Football Made Simple first word 0:00.0, speech ~84% of runtime, bed about -12 dB under the voice, impacts ~0.6/min, whooshes ~0.9/min. Paper Pitch bed about -14 dB.

| id | duration s | first speech s | speech % | bed vs voice dB (median) | music sections | impacts/min | whooshes/min | clicks/min | silences |
|---|---|---|---|---|---|---|---|---|---|
| rl-pitch-clasicos-v3 | 25.6 | 0.21 | 73 | -12.7 | 1 of 1 | 11.7 | 0.0 | 21.1 | 0 |
| rl-pitch-clasicos-v1 | 28.3 | 5.53 | 65 | -5.0 | 1 of 1 | 6.4 | 0.0 | 4.2 | 1 |
