# HP-S1 owner fix: audio review package

Status: **audio_subjective = UNVERIFIED** until the owner listens and fills `human-audio-review.json`.

HP-S1 stays PARKED (final independent review 81.3/100). This owner fix does two things:
- It removes the dark caption band whose edge read as a black line.
- It remixes the audio to the new -18 LUFS rule.

The fix is not revision 3, and the video is not accepted.

## Files

Audio files stay out of Git. They live in the build run artifact (1-day retention), with local copies on the analysis PC.

| File | What | Where |
|---|---|---|
| `mix.mp3` | Final mixed audio, as uploaded | run artifact `work/mix/`, local `bench/HP-S1/owner-fix/` |
| `voice.mp3` | Voice stem only, levelled to -18.5 LUFS | same |
| `music.mp3` | Music bed only (original generated drone), levelled to -40 LUFS | same |
| `sfx.mp3` | Sound effects only (original generated), levelled to -30 LUFS | same |
| `HPS_*_0-15s.mp3` | First 15 s of 3 reference Shorts, private comparison only, never published | local `bench/HP-S1/refaudio/` |
| `levels.json` | Measured loudness, true peak and LRA per stem and for the final mix | this folder |

## Loudness and true peak

See `levels.json`. Reference measurements (full Short, ffmpeg ebur128):

| Reference | Integrated | LRA | True peak |
|---|---|---|---|
| HPS_-PoipcYTFxM | -17.7 LUFS | 2.2 LU | -2.5 dBFS |
| HPS_3wFAMwKi3O0 | -17.4 LUFS | 2.8 LU | -2.1 dBFS |
| HPS_kzrLRExlvkc | -18.7 LUFS | 3.0 LU | -2.2 dBFS |

## Listening route (no video download)

The owner gets `mix.mp3` (about 0.5 MB) and one reference excerpt in the Claude chat (SendUserFile) and plays them on a phone. Stems can be sent the same way on request. A 360p preview mp4 (about 1 MB) is sent for sync checks. This avoids downloading the high-quality video. The full-quality video is on YouTube as Private and plays in YouTube Studio.

## Notes for the listener

Fill `human-audio-review.json` (template beside this file). Listen for:

| Time | Check |
|---|---|
| 0.0-3.0 s | Voice starts at once. Is the voice natural or obviously synthetic? |
| whole video | Pace: 207 words per minute. Too fast or right compared with the reference excerpt? |
| each map event | SFX: do the whooshes and clicks help, or distract? Are they too loud? |
| whole video | Music bed: audible at all? The reference bed is quiet; ours sits 21.5 LU below the voice. |
| last 3 s | Ending: does the audio land the punchline, or trail off? |
| whole video | Overall level compared with the reference excerpt: same, louder or quieter? |
