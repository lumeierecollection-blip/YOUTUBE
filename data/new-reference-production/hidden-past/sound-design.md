# Sound design: hidden-past

Palette `hidden-past` in lib/sfx.py: synthesised with numpy, no samples. Ink drawing, stamp and paper sounds are tied to the exact moments the project draws an arrow, lands a year or reveals a label; whoosh and riser tied to each camera move. Music from platform/production/music.py in the `suspense` mood with hits at scene starts. Voice is Kokoro bm_george with years spoken as words. Mix: voice, music ducked by the voice (sidechain), SFX, then loudnorm to -18 LUFS.

Stems (mp3, 192 kbps, converted from the CI wav stems): audio-stems/stem-voice.mp3, stem-music.mp3, stem-sfx.mp3, final-mix.mp3. 41 SFX events are listed with times in audio-stems/sfx-events-placed.json; each is generated from an event the scene itself reports, so a sound exists only where something happens on screen.

Measured loudness of the final mix: -17.98 LUFS integrated, true peak -3.35 dBTP, LRA 6.5. Target was about -18 LUFS and at most -1 dBTP: passes. No human has listened to this mix; this is not audio approval.
