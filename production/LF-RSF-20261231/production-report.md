# Production report: The Galaxy Crash That May Never Happen (LF-RSF-20261231)

Red Space Facts long-form. Branch `longform/red-space`, workflow `.github/workflows/lf-red-space.yml`. Nothing was uploaded to YouTube.

## Topic
Will the Milky Way collide with Andromeda? Ends on the newest evidence: Gaia DR4 (2 December 2026) and the
preprint of 4 December 2026. Not found in the channel's earlier topics (ice giants, Uranus, Saturn-as-Moon, Apophis,
perihelion, Jupiter fall, sunlight age, Venus day, Wow! signal).

## Method
- Narration: Gemini TTS "Charon", one request per paragraph, cached. Word times from faster-whisper alignment.
- Picture: own CPU 3D engine (numpy, OpenCV, Pillow): perspective camera, particle galaxies, a test-particle
  encounter model (`sim.py`), lit textured spheres, licensed pictures placed as planes in space. 54 shots, 1920x1080, 30 fps.
  The shared pipeline `longform/shared` was not used for rendering: this engine, its cached narration and workflow existed
  first; switching would have re-requested the narration from the shared free quota. Its static/slideshow measure is applied in `qa.py`.
- Sound: Kevin MacLeod beds about 9 dB under the voice, one CC0 impact on "it may never happen", all other effects synthesised
  and tied to picture events (`audio-levels.json` lists each cue).
- Thumbnail: the repo's niche research (docs/longform/research/COMPETITORS.md) shows space winners use one full-bleed object,
  one to four words and one symbol. Here: the two model galaxies, "IT MIGHT MISS", a red pass-by arrow.

## Honesty notes
- The simulations are a simplified illustration tuned to resemble published cases; they are not the studies' simulations or a forecast.
- Galaxies are drawn enlarged in the widest model shots; present-day separations are compressed for framing.
- The DR4 result rests on a preprint and is presented as conditional.
- Kahn and Woltjer, Slipher and Toomre are cited from secondary reads (see source-register.md).

## Human gates still open
1. Listen to the whole film (voice, pronunciation, music choice, mix). Audio is UNVERIFIED. "Echoes of Time" and "Long Note Two" have not been approved by the owner.
2. Independent creative review.
3. Fact check by a person, especially paragraphs 15-17.
4. Any upload or publishing decision.
