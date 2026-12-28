# Architecture benchmark: 13.1 s, 1920x1080 TLC documentary scene

- **Run** 52201537614 (workflow `seven-tlc-benchmark`, branch `seven/tlc-benchmark`, commit 88942fe). First run 52200857395 failed
  before rendering (a word anchor did not match: edge-tts merged "in 2024" into one boundary); fixed in 88942fe.
- **Sealed** `seven-data:tlc-benchmark/52201537614/tlc-bench-attention.{tar,key}.enc`; unsealed copy in
  /mnt/project-files/seven-channel/tlc-mission/benchmark/ (MP4, contact-2fps.jpg, contact-10fps.jpg, frames/*.png, index.html,
  hf-plan.json, audio-plan.json, words.json, stems as mp3, levels.json, render-time.txt, photo-provenance.json, run.json).
- **Versions** HyperFrames 0.10.75 (self-hosted CLI), GSAP 3.15.0 (vendored, hash-checked), Node 22.24.0, Python 3.12.16,
  ffmpeg 8.0.1, edge-tts (library voice.py, en-US-AndrewNeural +8%).
- **Render** 60.3 s wall clock for 13.1 s (about 4.6 s per output second at 1920x1080, including browser start), peak RSS 332 MB.
- **QC (measured)** 1920x1080, 30 fps, 13.10 s; -17.8 LUFS, TP -2.1 dBTP, LRA 1.7; stems voice -18.5 / music -39.6 / SFX -30.9 LUFS;
  0 black segments; freezes (n=0.003, 0.5 s) at 5.23 s for 1.2 s, 7.07 s 0.5 s, 8.63 s 0.67 s, 11.97 s 0.67 s (none over 2.5 s).
  visual_clean.py did not run (missing rapidocr in this workflow's install). HyperFrames lint: 2 errors, 3 warnings (it asks for the
  stage to be a sub-composition; the render was not affected). **Audio is unverified: nobody has listened.**
- **Photo** "A woman in Punjab using a smartphone whilst walking", Biswarup Ganguly, CC BY 3.0, Wikimedia Commons (licence re-read from
  the Commons API on the runner), labelled "ILLUSTRATIVE PHOTO" with credit on screen.

## What it contains (all six required elements are present)
| Required | Where | Seen in frames |
|---|---|---|
| Real documentary image | 0-3.0 s, Commons photo | yes |
| Layered composition | blurred backplate + sharp photo + shade + type; later diagram world + filing card + counter | yes, but the backplate is invisible behind the full-frame photo until the iris |
| Camera movement | photo push 1.00→1.16; pan along the diagram; pull-out to 0.6x at "2024" | yes |
| Kinetic typography | "SOMETHING IS BEING" types on; "COUNTED." letters rise on the word; node labels; counter | yes |
| Animated diagram / evidence | flow diagram nodes light on their words, connectors draw, data pulses; 10-K line typeset, highlight sweeps at voice pace; counter to $160.6B | yes |
| Transition | iris collapses the photo into the YOU node (match cut), 0.62 s, with whoosh | yes |
| Narration sync | every event keyed to edge-tts word boundaries (hf-plan.json times) | yes: COUNTED at 2.59 s, nodes at 3.50/4.26/6.64/9.85 s, highlight 8.90-9.84 s, counter lands at 11.60 s |
| Music or SFX event | generated pulse bed (placeholder, drops out under the number), whoosh x2, tick x4, thud on the counter | measured only |

## Honest inspection (contact sheets and full-resolution frames at 2.0, 4.2 and 12.5 s)
Works: the word-synced node lighting, connector draw, filing highlight and counter read clearly and land on their words; the iris is a
real match transition; the final composition (diagram + $160.6B + filing) is legible at 1080p.
Defects (do not promote these types until fixed):
1. **The match cut loses the subject.** The iris closes on the node's fixed position, so the YOU circle shows an empty table, not the
   woman with the phone (frame 4.2 s). The iris target must follow a subject point stored with the asset.
2. **Weak image choice.** The automatic Commons pick is a wide street scene; the phone is small. Pin a close photo of hands on a phone
   (asset pipeline issue) and add a subject box to the asset record.
3. **Backplate parallax is not visible** because the sharp photo covers the frame; needs a cut-out or a framed photo over the plate.
4. **Right-edge clipping:** after the pull-out the REVENUE node reaches x≈1900, outside the 96-1824 safe area.
5. Opening type is small (44 px mono) over a busy photo; needs a dark band or larger kicker.
6. A 1.2 s near-still at 5.2 s (only pulses moving).
Planner's score: about 65/100 (mechanism proven on the approved route; composition and image selection not yet at the bar).
**Not production-ready.** The fixes are listed in the library issue.
