# LF-GM-20261231 production report: The Breath You Can't Hold

## Topic choice
Whole-body physiology (lungs, diaphragm, nerves, brainstem, heart, spleen), with a real open question and two experiment traditions that
disagree. It avoids the Gray Matter Short on branch `seven/e8-gm` (eye movements) and the earlier Shorts (heart sounds, how breathing
moves air). A search of repo platform, docs and data for "breath hold" found nothing.

## Method
- Narration: Gemini TTS, voice Rasalgethi (the channel's locked voice), one request per paragraph, cached.
- Picture: BodyParts3D anatomy rendered by an own moderngl renderer (tissue, x-ray glass, ambient occlusion, glow) with skia labels and
  charts; one orbit camera with word-timed moves. Code in `longform/gray-matter/`. No Blender.
- Sound: three CC BY 4.0 Kevin MacLeod beds 9 dB under voice, one boom, other effects synthesised and tied to picture events.
- Assembly and technical QA: `longform/shared` pipeline, `cmd` engine.

## Schematic or simplified in the picture
Phrenic and vagus paths, carotid body and chemosensitive spot positions, tube, bag, particles, gas curves, breath-hold timeline and heart
trace are own schematic drawings. Organ motion is a simple deformation of the static meshes, not measured motion. The dataset is one male body.

## Limits of the evidence
- Parkes 2006: only the PubMed abstract was read.
- Fowler 1954, Campbell's curare work and Banzett's paralysis study are reported through the 2021 Banzett review, not the originals.
- Gandevia 1993: abstract only.
- The retrotrapezoid evidence is largely from rodents (said on screen).

## Human gates still open
Listening review of narration, music and effects (UNVERIFIED); independent creative review; a physiology reader for the anatomy and
labels; approval before any upload. Nothing was uploaded to YouTube.

## QA
See `qa.json` in the run's `lf-lf-gray-matter-review` artifact; run ids are in `production/longform/status/gray-matter.json`.
