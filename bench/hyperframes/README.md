# HyperFrames bench (issue 35)

Self-hosted HyperFrames CLI (Apache-2.0, pinned 0.10.75) measured on `ubuntu-latest` against the repo's current renderers.
No HeyGen account, Studio, cloud render, Lambda or credits. Workflow: `.github/workflows/bench-hyperframes.yml`.

| Project | What it tests |
|---|---|
| `projects/chart` | Registry block `data-chart` (catalog), adapted to 1080x1920 with NTSB HAR-19/03 timing values |
| `projects/doc` | Hand-written GSAP: 3D camera over two real NTSB pages, highlights on the real words (PyMuPDF boxes), evidence timeline, kinetic type, real footage in a layered frame with a moving highlight |
| `projects/captions` | Existing narration `data/ai-tested/shorts-v5/if/audio/24.mp3` with captions driven by its word VTT |

Assets are fetched on the runner by `scripts/prep_assets.py` with a provenance record each; nothing is committed as media.
The Remotion comparison renders the existing IF-24 Short (Remotion 4.0.507) for 12 s on the same runner.
Outputs: run artifact and a sealed copy on `seven-data` under `bench/hyperframes/<run id>` (open with `platform/seven/unseal.sh`).
