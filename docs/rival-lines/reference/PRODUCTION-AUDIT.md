# Rival Lines active-pipeline audit and changes (2026-12-01)

## Active paths found (no new renderer created)

| Path | Role | Verdict |
|---|---|---|
| `scripts/rival-lines-production.mjs` + `src/skills/remotion-render/rival-lines/RivalLinesVideo.jsx` + `RivalLinesRoot.jsx` | Storyboard/reference-adaptation engine; prepares previews, enforces script/storyboard/rights gates, renders chunks, inspects actual MP4 | **Chosen** for the penalties topic |
| `.github/workflows/rival-lines-chunked-render.yml` | `workflow_dispatch`; prepare → 20 chunk renders → concat + voiceover mux → artifact | **Chosen**; extended with thumbnail + post-render frame steps |
| `platform/longform/v2/render-episode.mjs` + `make-thumbs.mjs` | LF2 long-form renderer with music/SFX and thumbnails; only fires on `lfr/**` branches for three slugs | Active but not used here |
| `.github/workflows/channel-production-4.yml` | Daily generic pipeline; editor-timeline renderer (stills/photos, no real footage, no thumbnail generation) | Active but wrong tool for this footage-led story |
| `channels/rival-lines/render/render.mjs` + `RealmEpisode.tsx` / `RealmThumb.tsx` | Complete realm-style episode renderer, branch-gated to `render/short-26-rewrite` | Intact, untouched |
| `src/skills/thumbnail-maker/generate.js` | Sharp/SVG thumbnail generator used by daily pipeline | Existing; storyboard engine had no equivalent, so a focused thumbnail stage was added to the storyboard engine rather than a fourth standalone generator |

## Changes made on branch `feat/rival-lines-reference-production`

1. `scripts/rival-lines-reference-build.py` — builds an evidence-honest script, 151 s voiceover and 7-scene storyboard from the three rights-verified CC clips. No named player claim.
2. `scripts/rival-lines-production.mjs` — `prepare()` now stages `scene.media_b` so side B of the hook can be an independently sourced clip; new `thumbnail` command; `inspect` accepts `--video`.
3. `src/skills/remotion-render/rival-lines/RivalLinesVideo.jsx` — split-hook now uses two real clips (A open play, B penalty) with per-side labels and xG values, instead of the same clip offset by 45 frames.
4. `scripts/rival-lines-thumbnail.mjs` — reference-led thumbnail stage (one focal still, one number, one judgment, one red arrow).
5. `.github/workflows/rival-lines-chunked-render.yml` — runs the thumbnail stage and post-render frame extraction on the final MP4 and uploads both as artifacts.
6. `docs/rival-lines/reference/*` — reference breakdown, thumbnail analysis, footage inventory.

## Known caveat preserved

The workflow still auto-creates `approval.json` in CI (`:56-68` of the original workflow). That bypasses the human approval gate the production script itself enforces. It was left unchanged here to avoid altering an existing gate without owner direction; the actual rendered frames are still inspected manually after the run.

No merge into main, no PR #15 changes, no upload, no secret access, no `Oauth.txt.txt` access.
