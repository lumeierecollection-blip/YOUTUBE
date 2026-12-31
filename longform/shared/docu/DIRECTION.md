# Documentary direction (read before writing or changing a scene)

The unit of work is a **place the camera moves through**, not a slide. If you can describe a frame as "a background, then a
photo, then a headline", it is wrong. Reference for the bar: the `seven/e8-*` films (real material, annotations drawn on it, one
travelling camera). Hand-built `e8` engines stay the route for films that need bespoke 3D; this stage is for everything that
should be produced from data.

## Files of one film: `longform/shared/docu/<channel>/`
`job.json`, `narration.txt`, `scene/index.html` (copy of `../page.html`), `run.json` (change `n` to render), optional `sets.js`.
Workflow `.github/workflows/lf-docu-<channel>.yml`. Example to copy: `ai-tested/`.

## Order of work
1. Finish and verify the whole script (every claim: a source you fetched).
2. It is spoken in **one** request (`tools/tts_chunks.py`); never one per sentence or scene. Times come from that recording.
3. Choose material per sentence, best first: footage of the thing, the person speaking, archive, the document, the website or
   interface, scientific imagery, map, photograph, built 3D, and AI imagery only if nothing real can carry it (label it).
4. Direct each scene (fields below). `direct_check.py` rejects the plan before anything renders.
5. Render, open the contact sheet and frames, score with `QA.md`, fix the failing scene only.

## Scene fields (all required)
`from` (time anchor), `narration`, `purpose`, `subject`, `composition` (what is foreground / middle / background),
`movement` (where the camera starts, where it ends, why), `graphics` (how marks belong to the scene), `transition`,
`source` (on screen), `status` (when the picture is a reconstruction, simulation, allegation, theory...), `camera`, `items`,
`static_reason` (only if nothing but the zoom moves).

Anchors: seconds, `start`, `end`, `p2`, `p2.end+0.3`, `word:Saturn#2-0.1`, `insert0`, `insert0.end`.

## World and camera
Units are frame pixels at z = 0; the default camera sits at z = 2637 and sees x -540..540, y -960..960. Nearer = bigger z.
Camera keys: `{at, pos:[x,y,z], look:[x,y,z], roll, linear}` or `{at, focus:"itemId", fit, dx, dy}` (travel to a page's
highlighted passage). A background photo at z = -700 needs about 2300 x 2800 to cover the frame while the camera travels
±250. Keep meaning inside x ±470; captions live at screen y 1560-1660 and the speaker card at 1350-1470, so keep labels and
faces above screen y 1300 (world y > -340) whenever captions or a speaker card cross them.

## Elements (`items`)
| type | keys |
|---|---|
| `photo` | `asset`, `w`, `h`, `cover`, `focus:[x,y]`, `frame`, `shadow` (a `cutout` asset gives a figure that stands in the scene) |
| `video` | `asset`, `w`, `h`, `cover`, `focus`, `skip`, `rate`, `loop`, `start` |
| `doc` | `asset`, `id`, `w`, `highlight` (key in the asset), `mark_at`, `mark_dur`, `rx/ry/rz` |
| `map` | `asset` (tiles), `w`, `lines:[{lonlat|border,color,width,draw_at,pulses}]`, `marks:[{lon,lat,text,ring,dy,z,appear}]` |
| `text` | `text`, `size`, `style` plate/tag/paper/plain/hand, `color`, `fill`, `font`, `weight` |
| `count` | `from`, `to`, `prefix`, `suffix`, `decimals`, `count_at` + text keys |
| `line` / `ring` | `points` or `rx,ry`, `color`, `width`, `draw_at`, `draw_dur`, `pulses`, `closed` |
| `sphere`, `stars`, `dust`, `box`, `rect`, `group` | see `stage.js` |
Common: `x y z rx ry rz scale opacity`, `appear`, `until`, `in` (fade/pop/rise/cut), `move:[{at,x,y,z,...}]`, `billboard`,
`id`, `by` (place relative to another item's passage). Channel-specific 3D (pitch, anatomy, orbits): `data.module` pointing to
`sets.js` whose default export is `{name: async (e, sc, {THREE, anchor, asset, imageTex, textCanvas, TH}) => ({obj, update(t), frame(t)})}`.

## Assets (`data.assets`, built by `fetch.py`)
Each has `type` and one source: `commons`, `url`, `page`, `pdf`, `tiles`, `run`, `git`. Non-Commons sources must state
`source_url`, `licence`, `creator`. A missing passage, file or licence stops the build. `data.downloads` adds music with
credit. Official trailers and broadcast footage are not free: use only with the owner's say-so and record it as such.

## Original speakers
`job.voice.inserts` + `data.speakers` (one `{name, role}` per insert). Cut in and out on sentence boundaries, never splice
words, give `text` when the transcription needs correcting (it is checked against the audio). The stage shows name, role,
"ORIGINAL RECORDING" and verbatim subtitles. No real clip available: do without, and record that; never synthesise a person.

## Channel identities (do not share a theme)
| channel | material and camera | type, colour, captions |
|---|---|---|
| hidden-past | satellite maps that become the set, archive pages and photographs on a table the camera crosses, portraits | serif, parchment ink and amber, `serif` |
| ai-tested | footage, executives, interfaces, filings, money flows between real places | grotesk, white and teal, `pill` |
| last-clause | street-level investigation: footage, the clause in its page, hearing audio; handheld drift, slow reveals | condensed black, yellow and alarm red, `outline` |
| rival-lines | 3D pitch, real player photographs, moves replayed; fast decisive camera; **no music** | heavy sans, night green and gold, `box` |
| gray-matter | person, then inside: real anatomy meshes, papers; fly-throughs | clean sans, deep teal and cyan, `underline` |
| red-space | travel between true-scale bodies, telescope footage; label observed / simulation / artist | grotesk + mono, black, ice and amber, `mono` |
| dopamine-loop | real faces and everyday footage, close and slow; study extracts | soft serif, plum dusk and coral, `serif` |
| marvel | official or comic-era material on a case table, statements on record, dramatic pushes and whips | display caps, ink and red, `outline` |

## Sound
Red Space is the reference: a bed chosen for the story (never the same track on two channels), about 12 dB under the voice and
ducked, one main impact, every effect with a `why` tied to a picture event, silence before a turn. Rival Lines: effects only.
