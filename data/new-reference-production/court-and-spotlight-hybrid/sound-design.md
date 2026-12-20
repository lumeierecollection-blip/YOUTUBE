# Sound design: court-and-spotlight-hybrid

Cue sheet in reports/sfx-cue-sheet.json (fifteen cues, each with timecode, visual event, why, duration, relative level, source, creator and licence). Recordings are fetched from Openverse (CC0, CC BY, public domain only; `category=sound_effect` is not passed because it returns nothing). Seven cues are synthesised. Placement is on exact scene events from scene-events.json. Stems: stem-voice.wav, stem-music.wav, stem-sfx.wav, premix and mix-18lufs.wav. Mix: music x0.42 sidechain-ducked by the voice, SFX x0.8, two-pass loudnorm. Measured: -17.97 LUFS, true peak -4.71 dBTP, LRA 3.2. Timing: 13 of 15 onsets within 40 ms of their visual event; two early by 57 and 60 ms. Earshot not run. No human has reviewed the audio: a listening review is still owed.

Stems (mp3, 192 kbps, converted from the CI wav stems): audio-stems/stem-voice.mp3, stem-music.mp3, stem-sfx.mp3, final-mix.mp3. 15 SFX events are listed with times in audio-stems/sfx-events-placed.json; each is generated from an event the scene itself reports, so a sound exists only where something happens on screen.

Measured loudness of the final mix: -17.97 LUFS integrated, true peak -4.71 dBTP, LRA 3.2. Target was about -18 LUFS and at most -1 dBTP: passes. No human has listened to this mix; this is not audio approval.
