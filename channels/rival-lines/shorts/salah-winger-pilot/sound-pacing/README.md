# Rival Lines: sound design and voice pacing (Salah Short, version C)

Branch `claude/rl-sound-pacing` in the YOUTUBE repo. GitHub tasks: #28 Sonniss library, #29 sync, #30 sound design, #31 voice pacing, #32 audio QA. Nothing uploaded, scheduled or merged. Script, visuals and layout are unchanged.

## Voice pacing (independent of the effects)
- Cause found: the pilot read every sentence at +35% and joined beats with a fixed 0.12 s gap. The TTS left ~0.63 s pauses between sentences inside a beat but only ~0.32 s between beats, so pauses ran backwards (short where a new idea starts, long inside one).
- New: one TTS call per sentence, speed by role (quick lists faster, dense stats and conclusions slower and a little lower), pauses by meaning (`channels/rival-lines/audio/pacing-profile.json`, per-Short `sound-pacing/pacing.json`).
- Versions: existing 33.4 s, new "fits 35 s" 34.9 s, new natural 39.9 s (over the pilot's 35 s limit). ASR heard every scripted word; no sentence needed an edit.
- Outputs: sealed on branch rl-sound-pacing-data (narration-<run>).

## Effects locked to the animation
- One event table (`channels/rival-lines/render/src/short/events.mjs`) gives each animation its start and length; the composition reads it, and the sound plan reads the same entries, so a moved animation moves its sound.
- Sounds land on the first frame the moment is visible (wipes follow their reveal edge; impacts on landing; whooshes on the fastest frame). 18 effects on 15 moments; 8 moments silent by design.
- Mix: narration -16 LUFS, music 18 dB under and ducked under speech, effects at least 12 dB under the voice, master -14 LUFS / -1.9 dBTP.
- Sync check on the rendered video: every effect exactly on its planned frame; picture within 2 frames everywhere it can be measured.
- Outputs: sealed on branch rl-sound-pacing-data (sync-<run>).

## Sonniss
- Licence (sonniss.com/gdc-bundle-license v2.0): free for commercial videos, no credit; the files may not be shared as files, and no AI training. So they are never stored unsealed in the public repo.
- Sonniss's download server refused every request from GitHub's machines (HTTP 403), so the effects above are CC0 stand-ins already used in the repo. The Sonniss palette replaces them role for role once the files can be fetched.
