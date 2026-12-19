# Sound design: world-view

Palette `world-view` in lib/sfx.py: numpy synthesis, no samples. A lower impact (48 Hz) and riser (60 to 240 Hz), higher sonar-like ticks (2.6 kHz), ink draws on every arrow, a stamp on each year and on the final verdict, a whoosh on each camera move. Music from platform/production/music.py in the `suspense` mood with hits at scene starts. Voice is Kokoro bm_george with years as words. Mix: voice, music ducked by the voice, SFX, then loudnorm to -18 LUFS.

Stems (mp3, 192 kbps, converted from the CI wav stems): audio-stems/stem-voice.mp3, stem-music.mp3, stem-sfx.mp3, final-mix.mp3. 39 SFX events are listed with times in audio-stems/sfx-events-placed.json; each is generated from an event the scene itself reports, so a sound exists only where something happens on screen.

Measured loudness of the final mix: -18.09 LUFS integrated, true peak -3.5 dBTP, LRA 4.6. Target was about -18 LUFS and at most -1 dBTP: passes. No human has listened to this mix; this is not audio approval.
