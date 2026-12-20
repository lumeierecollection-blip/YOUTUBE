# Reference integration report: court-and-spotlight-hybrid

Run: GitHub Actions run 50640661707, workflow nrp-render, branch nrp/court-and-spotlight-hybrid. The render ran in CI; nothing was rendered locally.

## Engines that executed

- SousekiL/vox-style-video, pinned commit 302bc8dae33069b8fad80c6bbee23978db8f8e01, licence MIT
- Liamrjohnston/remotion-motion-graphics-skill, pinned commit b860c7921f2220b9e2a84e815ba0ae7b10858f08, licence MIT
- ekcheungAI/foley-skill, pinned commit 63afb7e889cc40dab5cba4cbf2c01493048e1453, licence MIT
- Leonxlnx/earshot, pinned commit 7a7f7c5c70d4a763a1eca4b3666af7c77e313f97, licence MIT
- remotion-dev/skills, pinned commit 5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a, licence NO-LICENSE
- F0rger123/claude-video-editing-god-mode, pinned commit 45b6518b1a221e3564787304555c15adcf602f48, licence NOASSERTION
- kaankiziltug/logo-design-skill, pinned commit 9e92d677c1c4b971c13f492d62d81a3de7d27442, licence MIT

## How they were invoked

`node platform/nrp/run-channel.mjs court-and-spotlight-hybrid --out <dir>` (workflow nrp-render). It clones SousekiL/vox-style-video at the pinned commit 302bc8dae33069b8fad80c6bbee23978db8f8e01, installs Remotion 4.0.537 with React 19.1.0, renders channels/court-and-spotlight-hybrid/remotion/Short.tsx with the vox components, runs HyperFrames 0.10.52 remove-background on the portraits, then fetches licensed sound effects from Openverse with platform/nrp/lib/realsfx.py and places them from a cue sheet.

## What each engine produced in this run

- reports/vox-install.log and remotion-render.log: the pinned install and the real Remotion render.
- reports/remove-background.log: HyperFrames cut-outs (real RGBA PNGs) for maj3, maj2, rdj, feige.
- reports/engine-evidence.json and visual-grammar-check.json: engines run, photo sequence, camera keys per scene, motion-graphic layers.
- reports/sfx-cue-sheet.json, sfx-sources.json, sfx-timing-report.json, realsfx.log, earshot-status.json: the sound workflow.
- reports/loudness.json, qa-metrics.json, claim-gate.json; audio/ holds voice, music, SFX stems, the premix and the final mix.

Machine-readable evidence from the page at render time: engine-evidence.json.

## Scenes that use the engines

All eight scenes are Remotion compositions built from vox-style-video components (PrintCutout, HeadlineStrip, TornStrip, InkLine, Mark, SourceLine, ArchivalPrint, LowerThird, VoxCamera, InkBlackout, FlatPaper, CollageFilters). The motion-graphic layers (timeline rail, verdict cards, severed link, quote reveal, labels attached to the subject) are built in the same Remotion file. Sound comes from Openverse recordings placed from a cue sheet; seven cues are synthesised because no usable recording was returned.

## Evidence it is in the final MP4

contact-sheet.png is sampled from the final MP4. Scene photos in order: maj3, maj2, maj1, court, maj2, rdj, feige, rdj. No two consecutive scenes use the same photo. There is no blurred duplicate background.

## Licence and copying

vox-style-video MIT, remotion-motion-graphics-skill MIT, foley-skill MIT, earshot MIT, logo-design-skill MIT, HyperFrames per its own licence. remotion-dev/skills carries no licence and was used only as API reference (nothing copied); claude-video-editing-god-mode reports NOASSERTION and nothing was copied. Photos are from Wikimedia Commons: maj3 and rdj CC BY-SA 4.0 (Philip Romano), maj2 CC BY 4.0 (Mohamed Finando), maj1 CC BY-SA 2.0 (Eva Rinaldi), feige CC BY-SA 3.0 (Gage Skidmore), court 100 Centre Street CC BY 4.0 (Kidfly182). Licensed sound recordings: CC0 Kingofgamers_cz 'Paper slide', CC0 ListenTonyBoy 'PEN SIGNATURE SIGNING 2.wav'; CC BY 3.0 pauliperez1999 'paper sliding and falling gently', AndreAngelo 'Cinematic Hit 2.wav' and 'Cinematic Hit 5.mp3', Hali_Pinson 'Paper Slide - Our Town 1.wav'; CC BY 4.0 hykenfreak 'Movie Trailer Boom'. The BY items need credit in the description; the exact list is reports/sfx-sources.json.

## Limits stated plainly

- Earshot was NOT run: it needs torch and about 1.1 GB of models and this run had no cached model. No automated model listened to the audio, and no human has either.
- Seven of the fifteen sound cues are synthesised, not licensed recordings (the Openverse search for stamp and tick was rate limited).
- Cut-outs exist for four of the six photos; maj1 and the courthouse are shown as prints.
- Two sound onsets are early against their visual event (tick at 16.99 s, -57 ms; paper at 19.73 s, -60 ms); thirteen of fifteen are within 40 ms.
- Scene 4 has an empty lower half before its cards assemble; scene 3 shows a blank cream strip for a moment; the Feige lower third clips slightly at the left edge during its pan; during transitions two scenes are on screen mid-slide.
- The Feige quotes come from a Variety page fetched at run time (soft source). In this run it was reachable and every claim phrase was found (claim-gate.json); a later run could find it blocked, which would mark K2, K6 and K7 unverified.
- The video uses a neutral text lockup, not a brand mark. No logo has been approved.

Repos named in the brief for this channel that were not executed: claude-video-editing-god-mode (nothing copied), Earshot (not run), the vox audio separation scripts (the narration is Kokoro, there was no mixed reference audio to separate).
