# Moon: sound design analysis

**I did not listen to Moon's audio.** This file therefore contains only what can be measured or read, and it says "UNKNOWN" where a listener would normally describe the mix. It does not describe music style, sound-effect taste, narrator tone or the quality of the mix.

## What was measured

Integrated loudness and loudness range from ffmpeg's `ebur128` filter on the downloaded audio streams (MEASURED). These are properties of the downloaded file; YouTube normalises on playback, so they say how loud the file was mastered, not how it sounds.

| Video | Year | Integrated loudness | LRA |
|---|---|---|---|
| TikTok `t7STD2ESmWg` | 2021 | -10.0 LUFS | 4.4 LU |
| Truman `cHdp4iGjVUs` | 2022 | -14.3 LUFS | within 2.7 to 4.6 LU |
| Dubai `qJqqw1S8nHI` | 2023 | -14.6 LUFS | within 2.7 to 4.6 LU |
| BlackRock `GAIcet1mQwg` | 2022 | -12.9 LUFS | within 2.7 to 4.6 LU |
| Degeneracy `0fC1uf1vYuA` | 2026 | -17.4 LUFS | within 2.7 to 4.6 LU |
| Conspiracy `v231U-YxDG8` | 2026 | -20.1 LUFS | within 2.7 to 4.6 LU |
| Short `cX2JONW77hE` | 2026 | -19.6 LUFS | within 2.7 to 4.6 LU |

Reading (INFERRED): masters got quieter from 2021 (-10) to 2026 (-17 to -20). The narrow loudness range (about 3 to 5 LU) means level changes inside a video are small: a steady bed, not large dynamic swings. Platform loudness is about -14 LUFS, so the 2026 files would be turned up slightly by YouTube rather than down. I did not measure true peak.

## What the captions show

- `[Music]` and `[Applause]`/`[Laughter]` tags appear in auto-captions mostly at the start and end of videos (TikTok ends with `[Music]`) and in the clips of third-party shows. This implies music at the ends. Whether music runs under narration is UNKNOWN.
- Narration pace, from captions (includes clip speech, so only approximate): TikTok 181 words per minute, Truman 225, BlackRock 205, Degeneracy 181, the best Short 197. MEASURED, with the contamination caveat.
- Narrator: one voice, first-person. Recorded or synthetic is UNKNOWN to me; no claim made.

## UNKNOWN (cannot be established)

Music genre and licence, sound-effect use on transitions, mix between narration and music, narrator microphone and processing, silence use, whether sound hits sync with the glitch and type-on cards.

## Mixing spec for The Last Clause (our design, not a Moon finding)

| Element | Target |
|---|---|
| Integrated loudness, long-form | -16 LUFS (ebur128), true peak at most -1.5 dBTP |
| Integrated loudness, Shorts | -14 LUFS, true peak at most -1.5 dBTP |
| Narration | Always the loudest element; music bed 18 to 22 dB under it while speech plays |
| Music | CC BY 3.0 track already cleared in `ASSET-LICENCE-REGISTER.md`, credit in the description; ducks 3 dB further on key reveals |
| SFX | Few, tied to a visible event (highlight swipe, counter, card in); each with a licence entry |
| Silence | Beat of 0.3 to 0.5 s before a document reveal |
| Voice | Gemini TTS "Charon" per existing pipeline, with the synthetic-voice disclosure already in the register |

## Loudness QA procedure

1. Run `ffmpeg -i <file> -af ebur128=peak=true -f null -` and record integrated LUFS, LRA and true peak.
2. Run `silencedetect` at -50 dB and 0.5 s; record any silence over 1 s that is not a designed beat.
3. Check narration versus bed by extracting the music-only stem if the renderer exposes one, else compare short-term loudness of speech and non-speech spans.
4. Record these three numbers in the package QA file.
5. **A human listening pass is a separate step and has not been done by this agent.** Any QA table that lists audio quality as a score must say it is "unlistened, measured only" unless the owner has listened.
