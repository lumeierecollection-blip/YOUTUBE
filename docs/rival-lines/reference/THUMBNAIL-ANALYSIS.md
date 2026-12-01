# Rival Lines thumbnail reference analysis (2026-12-01)

Actual thumbnails were downloaded from YouTube for the named reference IDs and inspected at full size and as a contact sheet. Sheet: `.audit-tmp/rival/thumbs/sheet.jpg` (audit workspace).

| ID | Channel / role | What the thumbnail actually shows | Recurring principle |
|---|---|---|---|
| `KRiP6lrk-gQ` | intrcpt / penalties template | White background; simple line chart rising to a point; label "90% conversion rate"; large black **"too easy"** with a rough red hand-drawn arrow curving toward it; **no player photo** | Data itself is the focal point; one short judgment ("too easy"); red arrow directs the eye; curiosity comes from the contradiction between a clean graph and an accusation. |
| `KC2Vgjw282s` | Football Made Simple / visual QA family | Same data-graph language: plotted conversion line, red arrow, **"too easy"** | Confirms the graph+arrow formula is not accidental; minimal text, high contrast, legible at small size. |
| `N8PZt_9_adI` | Football Made Simple / visual QA family | Real cut-out of manager Pochettino on the left; overhead tactical frame with blue movement arrows and a blue circle on the right; Chelsea and Manchester United badges; bold **"WHO NEEDS CONTROL"** | One human focal point plus one tactical diagram; team badges identify the conflict in a glance; text states the tactical question, not the answer. |
| `mxCZUz2F24E` | SunnyV2 / **Court & Spotlight**, not Rival Lines | Caricature portrait, bold red **"NOBODY LIKES JAMES CORDEN"** | Personality-led; inspected for contrast only, not copied. |

## Recurring rules extracted

1. **One focal point** — either one real person/photo or one simple chart. Never a collage of many players.
2. **Maximum four words of text**, set in heavy sans, occupying no more than ~25% of the frame.
3. **One visual indicator** — a red hand-drawn arrow or a blue tactical circle/arrow — tells the eye where to look.
4. **Real subject matter only** — club badges, real photos, real data; no generic stadium stock.
5. **Curiosity, not explanation** — "too easy?" and "who needs control" pose the question; the video answers it.
6. **Mobile legibility** — large solid letterforms, strong contrast, uncluttered edges; readable at ~320 px wide.

## Existing Rival Lines output compared

- No final Rival Lines MP4 or thumbnail is committed in `channels/rival-lines/episodes/*/out/` (ignored); thumbs were generated only in CI.
- `data/thumbnails/4/4-thumb.png` — the channel-4 default thumbnail actually reads **"BAKERY / In 1666, a single spark in a bakery destroyed 13,000 homes"**. It is a Hidden Past image, not football. This is a verified miscategorisation.
- The penalties storyboard engine (`scripts/rival-lines-production.mjs`) had **no thumbnail stage at all**; `data/rival-lines/penalties-ruining-football-prepared/` contained only an inventory JSON.

## Implemented approach

Added `scripts/rival-lines-thumbnail.mjs`, wired as `rival-lines-production.mjs thumbnail` and called from `.github/workflows/rival-lines-chunked-render.yml`.

For this video the thumbnail uses:
- one authentic, rights-verified penalty still (illustrative, not a named incident) occupying the right half;
- one dominant number, **0.79** (penalty xG), with **0.61** as the smaller open-play comparison;
- four-word judgment **"TOO EASY?"**;
- one red hand-drawn arrow;
- dark-green/white/gold palette with small "RIVAL LINES / CC BY-SA FOOTAGE" credit.

This follows the reference's *principle* (data + focal evidence + one curiosity line) without copying any reference thumbnail.
