# Court & Spotlight: five Shorts (Dec 2026)

Each topic folder holds `research.md` (facts and sources), `script.json` (narration with delivery), `media.json` (pictures and footage with provenance), `seo.json` (title, description parts, tags, thumbnail spec) and `plan.md` (visual language and beats).

Build: set `MODE` to `build` and list slugs in `TOPICS`; the `court-spotlight-five` workflow runs `tools/build.py` for each (narration, media, render, music bed, thumbnail, checks) and commits results to `claude/doom-short-v2-renders` under `five/build/`. Each finished Short is also an artifact `preview-court-and-spotlight-<slug>-<run>` for the private-upload workflow. Nothing is published from here.
