# Rival Lines Shorts pilot: one Short, three visual treatments

Topic: is Mohamed Salah the greatest winger in Premier League history? Status: pilot for the channel owner's review. Nothing is
uploaded, scheduled or merged.

## Script (as narrated)

| Beat | Line |
|---|---|
| hook | Salah has left the Premier League with 193 goals. Is he its best winger ever? |
| goals | Giggs got 109. Ronaldo, 103. |
| boots | Four Golden Boots. Nobody has more. Henry matches him, but Henry was a striker. |
| peak | Ronaldo's best season: 31 goals. Salah's: 32. Then 47 goals and assists in one season, level with the league record. |
| giggs | But Giggs has 162 assists, the most ever, and 13 titles. Salah has two. |
| verdict | Giggs is longevity. Ronaldo, the peak. Salah, end product. |
| close | So who's your greatest Premier League winger? |

Hook options and why H1 was picked: `script.json`. Every number and its source: `research/stats.json`. Shot by shot: `STORYBOARD.md`.
Licences: `LICENCES.md`. Likeness tools and licences: `LIKENESS-RESEARCH.md`.

Why these contenders: Giggs is the archetypal Premier League winger and holds the assists and titles records; Ronaldo played on the wing
for United in 2003–09 and had the strongest single seasons. Thierry Henry has the same four Golden Boots as Salah but the Premier League
lists him as a centre striker, so he is named only to make that point. Hazard, Son, Sterling, Mahrez and Mane were checked and fall short
on the measures used (numbers in `research/stats.json`).

## The three treatments

- **A, animeStudio 2D:** the licensed photo filtered into flat editorial art (posterised colour, ink contours), split into head, torso and
  eye layers, imported with `@anime-studio/import-psd` and animated by `@anime-studio/core` inside the Remotion composition (blink,
  breathing, sway, head tilt and slide on cues).
- **B, image2live2d:** the same photo painted, split into face, eyes, brows, mouth, hair, neck and torso layers (MediaPipe), rigged by
  image2live2d (head turn, blink, smile, breathing on mesh keyforms) and rendered frame by frame on CPU.
- **C, photo cut-outs:** the licensed photo with the background removed (rembg), leaning and breathing with the same cues.

## How it runs

Everything runs in GitHub Actions (`.github/workflows/rl-salah-pilot.yml`) on branch `claude/rl-salah-pilot`, set by
`run-request.json` (`{"mode": "render"}` for the full pilot). Jobs: voice (edge-tts + word timings + music) → assets (photos, cut-outs,
art, rigs, layers) → live2d (one job per player) → render (one job per version, Remotion, then `tools/qa.sh`) → publish. The repository
is public, so the videos, assets and narration are sealed (`tools/seal.sh`, the owner's RSA key) on the orphan branch
`rl-salah-pilot-data`; research data is plain there.

Files: `tools/research-fetch.mjs`, `tools/photo-candidates.mjs`, `tools/fetch-originals.py` (research); `tools/prep_players.py`,
`tools/toon-build.mjs`, `tools/live2d_frames.py` (players); `tools/resolve-timeline.mjs`, `tools/build-props.mjs` (timeline and props);
`channels/rival-lines/render/src/short/RivalShort.tsx` and `channels/rival-lines/render/render-short.mjs` (the vertical composition,
added beside the existing landscape episodes; nothing existing was changed except registering the composition in `Root.tsx` and three
animeStudio packages in the renderer's `package.json`).
