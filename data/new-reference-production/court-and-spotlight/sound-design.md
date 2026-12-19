# Sound design: court-and-spotlight

Palette `court-and-spotlight` in lib/sfx.py: numpy synthesis, no samples. Paper slaps on cards, a stamp on the year and verdict stamps, ink draws on every marker swipe, ticks as the nine seats appear, a whoosh on each sheet-wipe, a riser into the bars. Music from platform/production/music.py in the `editorial` mood with hits at scene starts. Voice is Kokoro bm_george with years as words. Mix: voice, music ducked by the voice, SFX, then loudnorm to -18 LUFS.

Stems (mp3, 192 kbps, converted from the CI wav stems): audio-stems/stem-voice.mp3, stem-music.mp3, stem-sfx.mp3, final-mix.mp3. 44 SFX events are listed with times in audio-stems/sfx-events-placed.json; each is generated from an event the scene itself reports, so a sound exists only where something happens on screen.

Measured loudness of the final mix: -18 LUFS integrated, true peak -4.59 dBTP, LRA 6.5. Target was about -18 LUFS and at most -1 dBTP: passes. No human has listened to this mix; this is not audio approval.
