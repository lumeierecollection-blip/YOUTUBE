---
name: ref-visuals
description: "Download reference-channel videos on GitHub and extract their visuals: shot lists, contact sheets, per-shot keyframes labelled text_only / graphic / imagery, motion and static share. Use when a scene needs visual vocabulary from the reference (Moon) videos, or before judging whether our renders match them. Runs only in GitHub Actions; never download or inspect locally."
---

# ref-visuals

Everything runs in `.github/workflows/ref-visuals.yml`. Nothing is downloaded on the local machine.

## Run

1. Put YouTube IDs, one per line, in `data/clone/visual-refs.txt` (default: the ten Moon videos in `docs/moon-study/REFERENCE-VIDEO-INDEX.md`).
2. Push a branch named `refvis/<name>` (or dispatch the workflow). Do not use `main`; the workflow has no schedule.
3. Wait for the run. Download the artifact: `gh run download <run-id> -n ref-visuals-<run-id> -D output/ref-visuals/<name>`.
4. Read `sheet-*.jpg` (all shots, 64 per sheet) and `keyframes/NNNN-<class>.jpg` (one full frame per shot).

## What is kept

- Git (committed back by the workflow): `data/clone/learned/<id>.json` per-shot numbers and `data/clone/visual-learnings.json` aggregate. Numbers only.
- Artifact, 1 day: frames and sheets of third-party videos. Never commit them. Use them to learn a pattern, never as footage in our videos.

## Limits

Classes are a heuristic (OCR word area plus grayscale entropy), not a judgement. Check the keyframes by eye before acting on a number. Say plainly which frames were actually viewed.
