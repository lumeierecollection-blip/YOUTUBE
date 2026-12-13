# Hidden Past long-form corrections (2026-12-13)

Source of the numbers: `docs/channel-studies/DIAGNOSIS-2026-12-13.md`
(branch `claude/remaster-2026-12`). This document goes one level deeper —
into the actual renderer code — to turn "0% footage, 24s median shot" into
a specific, file-and-line fix. No long-form was rendered to produce this;
it is code reading plus the existing measurements.

## What's actually wrong, read from the code

**`platform/longform/v2/episodes/hidden-past-baikonur.mjs`** has 19 beats
over a 5-minute target. Of those, 4 are `type: "map"` (`V01, V02, V10,
V13`), 1 is `type: "figures"` (a stat card), and the remaining beats are
`type: "footage"` — but `type: "footage"` is a misnomer in this renderer.

In `src/skills/remotion-render/channels/lf2/hidden.jsx` (the `Footage`
component, ~line 51-59), the scene branches on whether the beat passed a
`video` prop or an `image` prop:

```
// real footage: plays at its own speed; once the clip has run out it holds on its last frame
<Freeze ...><OffthreadVideo src={src(video)} .../></Freeze>
...
<Img src={src(image)} style={{ ... transform: `scale(${s})` ... }} />
```

Every Hidden Past beat passes `image: A("bk-...")` (a static JPEG, see
line 6: `const A = (id) => \`lf2/hidden-past/${id}.jpg\``). None passes
`video`. So "footage" scenes are a credited still photo held for the
beat's whole length with a slow Ken Burns zoom (`scale(s)`) — not moving
footage. That one-visual-per-beat structure, combined with beat length
being driven entirely by narration length (`render-episode.mjs`, beat
duration = voice clip duration + crossfade pad, no intra-beat cuts), is
mechanically why Gemini measured a 24s median shot and 0% footage on
Baikonur: there is no footage asset and no second visual inside a beat to
cut to.

**The fetch pipeline for real video exists and already runs in CI for
these two episodes, and silently does nothing.** In
`.github/workflows/longform-render.yml`, the `footage` job's matrix
includes `hidden-past-chagos` and `hidden-past-baikonur` (kaliningrad is
not even in the matrix). For each, it runs:

- `node platform/longform/v2/fetch-footage.mjs <episode>` (Pixabay,
  stock b-roll) — the script's own guard: `if (!FOOTAGE?.length) { console.log("no FOOTAGE list in", slug); process.exit(0); }`.
  No Hidden Past episode exports `FOOTAGE`, so this is a silent no-op.
- `node platform/longform/v2/fetch-commons-footage.mjs <episode>`
  (Wikimedia Commons, real licensed video) — same pattern:
  `if (!COMMONS) { console.log("no COMMONS list in", slug); process.exit(0); }`.
  Hidden Past episodes do export something called `COMMONS`, but it's a
  *citation* entry inside `SOURCES` (`SOURCES.COMMONS = S("Photographs via
  Wikimedia Commons...", url)`), not the top-level
  `export const COMMONS = { queries: [...], topic, not, perFile, seg, max }`
  object this script's `await import(...)` looks for. The name collision
  means the fetch step quietly finds nothing and exits 0 — CI shows green,
  no footage is produced, no one is told.

**The renderer already supports real video montage — it is just never
used for Hidden Past.** `platform/longform/v2/episodes/rival-lines-home-advantage.mjs`
(line 56 and 97) is the one episode in the whole repo that exports a real
top-level `COMMONS = { queries: [...] }`, uses `fetch-commons-footage.mjs`
for real match clips, and builds `scene: { type: "montage", shots: [{
video: ..., dur, zoom }, ...] }` — several short real clips inside one
beat, each with its own Ken Burns move and a visible credit. That is the
exact mechanism `hidden.jsx`'s `Footage`/montage path and
`render-episode.mjs`'s `sceneProps` cutaway/credit logic (`cm`,
`withCredit`, `p.shots`) were built to carry. Hidden Past just never calls
it.

## Ranked, concrete corrections

1. **Critical — give Hidden Past beats a real `COMMONS` footage export
   and route some beats through `type: "montage"`.**
   - Add `export const COMMONS = { queries: [...], topic: /.../, not: /.../, perFile, seg, max }`
     to `hidden-past-baikonur.mjs`, `hidden-past-chagos.mjs`, and
     `hidden-past-kaliningrad.mjs` (and add kaliningrad to the `footage`
     job's matrix in `longform-render.yml` — it is currently missing).
     `topic`/`not` must be overridden per episode: the script's default
     `TOPIC`/`NOT` regexes (`fetch-commons-footage.mjs` lines ~16) are
     football-specific (`football|soccer|penalty|goalkeeper|...`) and
     will reject every space/Cold-War/exclave query if left at the
     default. Example queries for Baikonur: `"Baikonur Cosmodrome"`,
     `"Soyuz launch Baikonur"`, `"Gagarin's Start"`.
   - Rename the existing `SOURCES.COMMONS` citation key to avoid the
     collision (it is only a label string, so this is a safe rename —
     e.g. `SOURCES.PHOTOS` — everywhere it's referenced in `src` arrays).
   - Convert at least the 2-3 longest-VO beats per episode (the ones
     presently a single still held 20s+) to `type: "montage"` with 2-3
     real clips of 2.5-3s each plus Ken Burns, following the
     `rival-lines-home-advantage.mjs` pattern exactly (`mont()` helper,
     `credit: MCC(...)`). This directly targets the 24s median shot and
     0% footage numbers — it does not touch narration, sourcing, or
     factual content, only which visual plays under already-sourced VO.
   - A clip that fails to fetch must not block the beat: `sceneProps`'s
     existing `have()` filter (render-episode.mjs line ~59-60) already
     drops missing files, and `p.type === "montage"` already falls back
     to `fallback` shots when none of the real ones exist (line ~63) — so
     this is schema-compatible with the existing fallback contract, not
     new risk.
   - **Hard rule compliance**: Commons footage must still be a real,
     licence-checked source (`fetch-commons-footage.mjs`'s `LIC_OK` gate
     already enforces CC0 / public domain / CC BY only) — this is footage
     of the named place (Baikonur, Kaliningrad, Chagos), not generic
     stock, so no "real photo of a named place" substitution issue
     applies; credits render on screen via the existing `autoCredit`/
     `withCredit` path.

2. **High — cap the hold per single-visual beat.** Even with montage
   added to the longest beats, some beats will stay single-image (short
   VO, a specific dated photo). For those, `render-episode.mjs`'s beat
   duration is uncapped VO length. Add a 12s soft cap: split any beat
   whose VO would run past 12s into two beats sharing one `vo` reading (or
   add a second `image`/`video` crossfade inside `Footage` at the
   mid-point) rather than holding one static frame for 20+ seconds. This
   is a rendering change, not a scripting change — it does not add or
   remove any claim.

3. **Secondary — map share.** Kaliningrad already runs 6 map beats of 22
   (highest map % of the three) and holds better (0.79 at 30s) than
   Baikonur's 4 of 19 (0.52 at 30s). This is consistent with, not proof
   of, the diagnosis's view that static photo-holds lose viewers; it is
   not grounds to swap footage for more map beats — map is a third visual
   mode, not a substitute fix for the footage gap, since RealLifeLore's
   reference is 60% footage and only 15% map.

## What this document does not establish

- No corrected episode was rendered; these are code-level findings plus
  the existing measured numbers, not a new measurement.
- Whether real Commons video actually exists for a given query (Baikonur,
  Kaliningrad, Chagos are far less filmed than football matches) is
  unverified — the fix adds the pipeline call; it does not guarantee
  Wikimedia Commons holds 2-3 usable CC-licensed clips per episode. If a
  query returns nothing, the beat must keep its current still (via the
  existing fallback path), never fall back to an unsourced/generic clip.
- This does not cover AI Tested, The Last Clause, or Rival Lines — those
  have their own ranked corrections in `DIAGNOSIS-2026-12-13.md`.
