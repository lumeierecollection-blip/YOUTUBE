# Doom Short v3 review (render 50694355563, commit 46a5acd)

Rebuilt from zero on branch `claude/doom-short-v3`; v1 and v2 branches and renders are untouched. Output: `claude/doom-short-v2-renders:v3/render/50694355563-46a5acd/`.

- Composition: new `remotion/Short.tsx`, no v1/v2 scene code. One paper world, whole colour photo prints (no cut-outs, halftone or stamps), a red thread for the Kang plan that snaps on "dropped", a Doom line drawn past the break on "before Majors was fired", one keyframe camera.
- Photos: 16 slots, all Commons CC BY / BY-SA / PD; two different Kang cosplay photos (Comic-Con 2022 classic, Comic-Con 2023 film-era costume), three different Doom cosplay photos. Reused from v2 because no other licensed photo exists: Majors (Quantumania event, 2026 portrait), Hall H 2024, Feige 2014, RDJ 2014, logos.
- Audio: music stem silent (-91 dB); faster-whisper on the final mix finds no words outside the narration windows; none in the SFX stem. 10 SFX cues, all licensed freesound recordings (CC0/CC BY), 10/10 onsets within 40 ms. -18.0 LUFS, -5.4 dBTP.
- Claim gate 16/16. Duration 27.47 s, 1080x1920, 30 fps.
- Known weak spot: about 0.5 s of travel near 25 s crosses mostly empty paper before the last Doom print.
- video-talkcraft: PolyForm Noncommercial; only its instructions were read, none of its code was used.
