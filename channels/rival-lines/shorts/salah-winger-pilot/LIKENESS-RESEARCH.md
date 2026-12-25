# Likeness research: what can make illustrated players look like the real ones, and what we may use

Checked 2026-12-25. "Verified" means I read the licence file or the licence page itself; anything else is marked. The pilot's runners
are GitHub-hosted `ubuntu-latest` only (133 of 133 jobs in this repo use it): 4 CPU cores, no GPU. That rules out every method below
that needs CUDA, unless a paid GPU service is approved.

## What the pilot uses

| Tool | Role | Licence (code / weights) | Runs on | Verdict |
|---|---|---|---|---|
| rembg + IS-Net general-use | background removal for all three versions | MIT code; IS-Net weights from the rembg release (Apache-2.0 per rembg) | CPU, ~10 s per photo | Works. Clean edges on all three players. |
| MediaPipe Face Landmarker + Selfie Multiclass segmenter | eyes, brows, mouth, face oval; hair / face / body / clothes masks | Apache-2.0 (code verified; model cards say Apache-2.0, a forum thread asks whether that covers the .task bundle, unanswered) | CPU, under 1 s | Works on Salah and Giggs. **Finds no face on Ronaldo's profile photo**, even on a face-centred crop, so his blink and separate features are missing in A and B. |
| animeStudio (denerFernandes/animeStudio) | Version A rig and animation inside Remotion | MIT, verified | CPU, in the browser renderer | Works. Raster layers become a rig (torso, head, eye switch, bones) with blink, breathing, sway and a head-tilt clip on the narration cues. It is a cut-out rig: the head tilts and slides but cannot turn in depth. |
| image2live2d (Wzhang3912/image2live2d, pinned at 714e7cc) | Version B rig: meshes, keyforms, head/body groups, blink, smile, breath | Apache-2.0, verified | CPU for separated layers; its single-image decompose (See-through) needs an NVIDIA GPU and is trained on anime art | Works from our own layers. Its offline renderer took 7.4 s a frame; I re-rasterised its exact vertex maths with OpenCV (0.8 s a frame) so a 35 s Short fits a CPU runner. Head turns past ~6° show seams at the hair and neck, so turns are kept small. |

No generative model draws the faces. Both illustrated versions are filtered from the licensed photo itself, which is why the likeness
holds and also why they read as painted photos more than drawn characters. A drawn, artist-quality illustration would need either an
illustrator or an image model; see the last section.

## inferno (radekd91/inferno): benchmark only

- Contains EMOCA, SPECTRE, DECA-style and MICA-style face reconstruction (FLAME-based) and talking-head research.
- Licence (verified, LICENSE in the repo): "non-commercial scientific research ... non-commercial education, or non-commercial artistic
  projects"; "Any other use, in particular any use for commercial ... purposes is prohibited", including "production of other artefacts for
  commercial purposes"; it also forbids "fake, libelous, misleading" content. A monetised YouTube channel is commercial.
- Needs CUDA 11/12, PyTorch 1.12 or 2.x and PyTorch3D compiled for the GPU: it cannot run on our runners.
- I did not run it. Use: a reference for what 3D face fitting could add (a consistent head that turns in depth from one photo), not a component.

## Other candidates checked

| Candidate | What it gives | Licence | GPU | Verdict for Rival Lines |
|---|---|---|---|---|
| FLAME 2023 Open (MPI) | a parametric 3D head model (shape, expression, jaw, eyes) | **CC BY 4.0**, commercial use allowed (verified on flame.is.tue.mpg.de/modellicense). Every other FLAME version is non-commercial | no (the model itself) | The only commercially usable piece of the inferno family. Fitting it to a photo needs a fitter: DECA, EMOCA, MICA and SPECTRE are all non-commercial, so a fitter would have to be written (landmark-based optimisation on CPU is feasible) and the result is a grey mesh, not an illustration. Worth it only if the channel wants 3D heads. |
| LivePortrait (KwaiVGI) | animates a portrait photo from a driving video: real head turns, expressions | MIT on the code and its Hugging Face weights (verified); it also ships InsightFace face detectors whose licence is not stated there (InsightFace's own models are commonly non-commercial; not verified in this pass) | recommended; CPU is very slow | Technically the strongest likeness animation, but it makes photoreal real people move and pull faces they never made. For named footballers that is a deepfake risk and a policy risk for the channel. Not recommended. |
| See-through (shitagaki-lab), image2live2d's decomposer | splits one illustration into Live2D layers | Apache-2.0 (per image2live2d's credits; not re-checked) | NVIDIA GPU, 20 GB of weights | Trained on anime characters; it would not keep a real player's face. Our MediaPipe split replaces it. |
| BiRefNet | sharper background removal (hair edges) | MIT on the Hugging Face cards checked; note the similar "RMBG-2.0" from BRIA is non-commercial | CPU possible, slower | A drop-in upgrade for Version C's edges if the photo version is chosen. |
| Image-model illustration from the licensed photo (for example Gemini image editing, keys already in the repo's secrets) | a real drawn illustration in one style, then the same rig pipeline | depends on the service's terms; generated likenesses of real people are often refused or restricted | none locally | Not tried: it is a paid or quota-limited service and making real players' likenesses with it needs your decision first. It is the most likely route to a "drawn by an illustrator" look for Version A or B. |

## Character reference sheets

`reference-sheets/<player>.jpg` in the review bundle show, per player: the licensed source photo, the three treatments, Version A's
blink, and Version B's pose range (turns, chin up, tilt, blink, smile). Front, three-quarter and side views drawn from a single photo do
not exist: each player has one licensed photo with one angle (Salah three-quarter, Giggs three-quarter, Ronaldo profile), and inventing
the other angles would mean drawing a face we have no source for. The Live2D turns are the only extra angles, and they are small.
