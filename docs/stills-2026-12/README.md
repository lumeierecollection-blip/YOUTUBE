# Stills from our own videos, December 2026 recovery session

Contact sheets and thumbnails of our own renders, one folder per channel. All are small JPEGs (1600 px wide or less) made from files kept in `output/recovery/` on the owner's machine (not in Git). The full videos are not in Git; they are run artifacts and expire.

Which sheets were looked at by eye when made (2026-12-08): `hidden-past/baikonur-contact-sheet.jpg`, `hidden-past/svalbard-contact-sheet.jpg`, `ai-tested/gemini4-contact-sheet.jpg`. The others were copied and scaled from sheets made earlier in the session and were not re-inspected. Nobody has listened to any of these videos.

Generated sheets use one frame every 30 s (Baikonur, Svalbard) or every 10 s (Gemini 4), six frames per row.

| Folder | File | What it is |
|---|---|---|
| hidden-past | `chagos-contact-sheet.jpg` | Chagos long-form render, run 47706158175 (the first render; the overlap fix and later re-render are described in `docs/HANDOVER-NEXT-SESSION.md`) |
| hidden-past | `baikonur-contact-sheet.jpg` | Baikonur long-form, render run 47714730814, 340 s |
| hidden-past | `svalbard-contact-sheet.jpg` | Svalbard long-form, render run 47714841163, 285 s |
| hidden-past | `busingen-short-contact-sheet.jpg` | Büsingen Short preview, run 47849277304 |
| hidden-past | `thumb-thumbnail-*.jpg` | The two thumbnail candidates for each of Chagos, Baikonur, Svalbard |
| ai-tested | `gemini4-contact-sheet.jpg` | Gemini 4 Hydrogen long-form test render, run 47717041522, 100 s, 16:9 |
| ai-tested | `thumb-thumbnail-*.jpg` | Three thumbnail candidates (gemini4, before-after, ten-digit) |
| rival-lines | `shots-`, `halftime-`, `favourites-contact-sheet.jpg` | Contact sheets of the three long-forms as uploaded private |
| rival-lines | `thumb-private-upload-*.jpg` | The face-off thumbnails set on the three private uploads |
| the-last-clause | `amazon-prime-rejected-contact-sheet.jpg` | Amazon Prime render, run 47902860445, rejected by the owner (mostly text cards, static) |
| the-last-clause | `live-nation-moon-style-contact-sheet.jpg` | Live Nation Moon-style render, run 47942796621, awaiting owner review |

## Stills made earlier in the session that are already on `main`

- `docs/moon-study/thumbnails/ours/` : 19 thumbnails of our public and private videos (Hidden Past public and private, The Last Clause public, Rival Lines public and private, AI Tested candidates), with the Moon reference thumbnails one folder up and `docs/moon-study/thumbnail-comparison.jpg`.
- `docs/moon-study/learning-stills/<video>/` : 70 stills from the ten Moon reference videos picked at sound events and the longest motion runs.
- `docs/batch-2026-12/phase-b/previews/` : contact sheets from an earlier batch (HP-L1, HP-L2, HP-S1, HP-S2, AT-L1, AT-S1, RL-L1, RL-L2, RL-S1, RL-S2).
- `docs/the-last-clause/moon-reference/live-nation-moon-contact-sheet.jpg` : the original 24-frame sheet from the 480p render.

## Stills that are NOT on `main`

- `docs/moon-study/stills/<video>/` (about 500 third-party frames of the ten Moon videos, 44 MB): on `refvis/moon-visuals` and `recovery/production-2026-12` only.
- Rival Lines thumbnail work in progress: branches `stills/rival-lines-thumbs`, `stills/rival-lines-thumbs2`, `cutout/rl-thumbs`, `save/rl-thumbs-ref`, `save/rival-lines-halftime-thumbs`.
- Per-episode still branches `epstills/*` (court-and-spotlight-*, rival-lines-*, hidden-past-baikonur).
- Llívia Short preview (branch `preview/hidden-past-llivia`, preview run 47799035464 and the later passing run): no local copy of its sheet was kept in `output/`; take it from the run artifact if it has not expired.
- Local only, never committed: `output/recovery/rl-thumbs2/`, `rl-thumbs3/`, `rl-refthumbs/` (thumbnail iterations and the reference sheet), `output/lf-moon/`.
