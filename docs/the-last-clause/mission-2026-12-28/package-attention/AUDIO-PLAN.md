# Audio plan: emotional progression, music, SFX, mix

## Emotional progression map
| Section | Time | Emotion | Music role | Silence |
|---|---|---|---|---|
| 1 Opening | 0:00-0:40 | curiosity → unease | restrained electronic pulse enters under the first line, low | 0.4 s before "$160 billion" counter |
| 2 Context | 0:40-1:40 | calm investigation | pulse thins to pad; soft piano allowed | none |
| 3 Mechanism | 1:40-3:30 | discovery → recognition | pulse returns, steady tempo; one build into "the loop starts again" | 0.5 s after the loop closes |
| 4 Evidence | 3:30-5:00 | suspicion | low cinematic tones, sparse percussion | 0.3 s before each quote card |
| 5 Escalation | 5:00-6:30 | tension → discomfort | darker texture, slight rise | music out entirely under "they did not prefer" |
| 6 Counterweight | 6:30-7:40 | reflection | stripped back to a single pad | |
| 7 Verdict | 7:40-8:10 | reflection → resolve | pad with the opening pulse motif, fade to silence on last word | 1.0 s tail of silence |

## Music shortlist (owner approves; nothing downloaded)
The YouTube Audio Library (https://www.youtube.com/audiolibrary) requires a signed-in YouTube Studio session; it could not be opened
from the planning environment (redirected to Google sign-in, 2026-12-28). **No track is named here, because none could be verified.**
Shortlisting procedure for the owner, in Studio > Audio Library, filter "Attribution not required" first:
| Need | Library filters | Listen for |
|---|---|---|
| Opening/mechanism pulse (curiosity, unease) | Genre: Ambient or Cinematic; Mood: Dark or Calm; Duration 3-8 min | steady pulse, no melody hook, no vocals, space under 150-4,000 Hz for the voice |
| Evidence/escalation (suspicion, tension) | Genre: Cinematic; Mood: Dark; Instrument: Synthesizer | low drones, sparse hits, no big crescendos |
| Counterweight/verdict (reflection) | Genre: Ambient; Mood: Calm or Sad; Instrument: Piano | sparse piano or pad, slow |
Record for each pick in the shared catalogue (issue "YouTube Audio Library catalogue"): exact title, artist, genre, mood, duration,
attribution text if required, licence line as shown in Studio, emotional categories, narration suitability, intended scenes, verified
by (owner), date. Until a track is approved, renders use the generated placeholder pulse (as in the benchmark) and say so.

## SFX plan (generated or CC0/Kenney already licensed in the repo; each tied to a visible event)
| Event | Sound | Level |
|---|---|---|
| Iris/match transitions | soft whoosh 0.5-0.7 s | -30 LUFS stem target |
| Node lights / highlight start | short tick (1.6 kHz, 50 ms) | low |
| Counter lands on a sourced number | low thud | slightly louder, once per number |
| Filing page rises / turns | paper slide (CC0 file in public/sfx/cc0, licence row required) | low |
| Stamp | thud + tear | once |
| Chapter card | none (silence beat) | |
No whoosh on ordinary cuts. Max one SFX per 1.5 s.

## Mix
Stems kept separate: voice, music, SFX (ambient only where a scene's location is real and shown). Shared mixer
`tools/audio-mix/mix_stems.sh`: voice -18.5, music -40, SFX -30 LUFS each, final -18 LUFS, TP ≤ -1.5 dBTP (project standard
-17..-20 LUFS, TP ≤ -1). Music ducks under speech by stem levelling; for long-form add sidechain ducking (issue "Script-to-scene audio").
Audio counts as unverified until the owner listens.
