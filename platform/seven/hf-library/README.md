# HF scene library (issue #43)

One JSON-driven HyperFrames scene library for **The Last Clause**, **AI Tested** and **Rival Lines**. A new Short needs only
`script.json` + `scene-plan.json` (+ the sources they cite); there is no hand-written HTML. `tools/build.py` compiles the plan into
one HyperFrames composition with the channel's approved look, which was ported from the three approved finals
(`final/the-last-clause`, `final/ai-tested`, `final/rival-lines`) and kept as it was: same fonts, palettes, components and motion.

Pinned: HyperFrames CLI **0.10.75** (self-hosted on Actions, Apache-2.0), GSAP **3.15.0** vendored in `vendor/` (hash-checked by the
workflow), fonts vendored in `vendor/fonts/` (OFL, licences beside them; Rival Lines uses Inter and Oswald from the HyperFrames bundle,
as its final did).

```
plans/<plan-id>/script.json        narration beats (schema/script.schema.json)
plans/<plan-id>/scene-plan.json    sources, assets, phrases, scenes (schema/scene-plan.schema.json)
tools/voice.py     narration + word timing (edge-tts AndrewNeural for TLC/AIT; Kokoro bm_george for Rival Lines)
tools/prep.py      fetch and measure assets: PDF phrases in the text layer, Commons/URL/PDF images, Wyscout events and stats
tools/build.py     validate, resolve every anchor to seconds, write index.html + data.js + stems
tools/mix.sh       loudness: -18 LUFS, TP <= -1.5 dBTP (stems levelled separately; voice only for Rival Lines)
tools/qc.py        ffprobe / ebur128 / blackdetect / freezedetect gates, shared gates, visual_clean, contact sheets
runtime/core.js + runtime/theme-{tlc,ait,rl}.{js,css}   the scene library itself
.github/workflows/seven-hf-render.yml                   renders any plan; outputs sealed to seven-data
```

## Render a plan

* **Push** to `seven/hf-library`: renders the plans listed in `plans/ON-PUSH` (`<plan-id> full|prep`).
* **workflow_dispatch** of `seven-hf-render`: `plans` = comma-separated plan ids, `mode` = `full` (render + QC) or `prep`
  (narration + assets + PDF text dumps + Wyscout match dumps, for writers who need exact wording or event ids).
* Never scheduled; uploads nothing. Outputs (MP4, contact sheets, QC, words, provenance, the compiled `index.html`) are sealed with
  `platform/seven/seal.sh` and pushed to `seven-data:hf-library/<plan-id>/<run_id>/<plan-id>-<mode>.{tar,key}.enc`.
  Open with `bash platform/seven/unseal.sh <private.pem> <dir> <plan-id>-<mode> <dest>`.

## script.json

```json
{ "id": "tlc-x", "channel": "the-last-clause", "title": "...",
  "voice": { "engine": "edge-tts", "name": "en-US-AndrewNeural", "rate": "+8%", "mode": "whole" },
  "beats": [ { "id": "b1", "role": "hook", "text": "...", "claim": "evidence for this sentence" } ],
  "tail_s": 1.2, "max_total_s": 35.0 }
```
Voice modes: edge-tts `whole` (one call, TLC final), edge-tts `sentences` with `rates`, `pause_s`, `max_speech_end_s`,
`hard_max_speech_end_s` (AIT final), Kokoro (`engine: kokoro`, `name: bm_george`, `speed`, `lead_s`, `gap_s`, per-beat
`pause_after`; Rival Lines). No fallback voice; a total over `max_total_s` (hard limit 35.0 s) stops the build; never sped up.

## scene-plan.json

Top level: `id`, `channel`, `layout` (`portrait` 1080x1920 now; `landscape` 1920x1080 for long-form), `script`, `sources`
(id, title, https url, publisher, licence), `assets`, `phrases`, optional `checks`, `redact`, `football`, `captions`, `audio`,
`chrome`, `scenes`.

**Assets** (`kind`): `pdf` (url, licence, creator, zoom, extra `pages`), `commons` (`titles` and/or `search`; licence re-read from
the Commons API and must be free; `credit` template with `{author}`, `{licence}`), `image` (url + licence + creator + page_url),
`pdf_image` (a figure embedded in a cited PDF: doc, page, xref), `wyscout` (competition, match id or `match_label`, `expect_label`).
StatsBomb is refused.

**Phrases** are located in the PDF's own text layer (letters only, so line breaks and hyphens do not matter); a phrase that is not
found stops the build. `{doc, find, page?, same_page_as?, occurrence?, para?, take?}` where `para` must be printed above the phrase
(so a label like "¶128" is verified) and `take` selects words (`from`, `until`, `starts`, `first`, `last`). Scenes refer to phrases by
name, optionally one box `name[0]`, `name[-1]` or a slice `name[1:]`.

**checks**: numbers the plan types (chart values, labels) must be printed on the cited page: `{doc, page, texts: [...]}`.

**football** (Rival Lines): `attacking_team`, `events` (`id`, `as` alias, `expect` {event, player, team, period}; a mismatch stops
the build), `complete` (every event that team logged between two events must be drawn), `stats` (`pass_events`, `accurate_passes`,
`shots`, `goals`, `duels`, `free_kicks`, `fouls`, `events`, `passes_final_third`). Opponent events are mirrored into the attacking frame.

### Anchors (times)

Every time is a number of seconds or an anchor resolved by `build.py` from the narration's word boundaries:
`w:TOKEN[@BEAT][#N][:s|:e]` (the Nth spoken word starting with TOKEN, `w:=TOKEN` exact; `@BEAT` limits it to a beat; `:e` = its end),
`b:BEAT[:s|:e|@FRACTION]`, `SCENE:s|SCENE:e`, `scene:s|scene:e` (this scene), `end`, `speech_start`, `speech_end`, then any `+/-`
offsets: `"w:war@b1:e+0.1"`. A missing word stops the build and prints the narration. Scene `start` is required after the first scene;
`end` defaults to the next scene's `start` (scenes may overlap: give `end` explicitly for layers that stay, e.g. `"end": "end"`).

### Scene types

| type | TLC | AIT | RL | what it is |
|---|---|---|---|---|
| `document` | ✓ | ✓ | | filing / report page with word-timed highlight and camera travel |
| `evidence_timeline` | ✓ | | | exhibit strip lift, dated nodes, photo card, odometer count-up, split bar, excerpt card, stamp |
| `stamp` | ✓ | ✓ | | labelled stamp: ALLEGED / PROVEN / UNRESOLVED / DISPUTED / SETTLED |
| `chart` | | ✓ | | `state_trace` (states over a time axis with playhead, zoom, marker, hold counter), `series` (recorded values with playhead and markers), `bars` |
| `system_diagram` | | ✓ | | nodes in a row with connectors, gate, pulse, fill; or layer cards (`panel:false`) with on/off/lit states |
| `pitch_board` | | | ✓ | pitch world + camera; logged event paths (`chain`, `move` with measure, `sequence` with match-time counter and goal) |
| `stat_race` | | | ✓ | `share` bar or `bars` race of Wyscout-computed stats |
| `photo_reveal` | (timeline card) | ✓ | (end card) | editorial opening: mask reveal + push, kicker, spec lines |
| `kinetic_headline` | ✓ | ✓ | ✓ | big lines rising (RL title, AIT/TLC statement) |
| `end_card` | | ✓ | ✓ | AIT finding tied to the hook; RL photo circle + scorer + result |

Common scene fields: `id`, `type`, `start`, `end`, `beats`, `sources` (ids from `sources`; checked), `visual` (for the review package).

**TLC `document`**: `page` (phrase name or `{doc, page}`), `entry` (`drop` first shot, `turn` page turn, `return` back from the
timeline; chosen automatically), `entry_dur`, `highlights` [`{phrase, from, to, sync?: [[word, anchor], ...]}`], `dim`
{phrases, at, until (null = keep)}, `camera` ops [`push` {phrase, word?, at, to}, `track` {highlight, line_of?, drop_last?},
`frame` {phrases, pad, fit, max_scale, sy, at, dur}, `drift` {dx, dy, zoom, anchor?, at, until}] (default: push to each highlight
and track it word by word), `ink` [`ellipse` | `underline` | `underline_lines`], `marks` (instant highlights, staggered),
`labels` {kicker, chips [{text, style red|hl|ghost, size, icon "renew"}], at, chip_at, icon_at, out}, `source`, `tape_off` {at},
`scale_phrase`, `zoom`. Plan-level `redact` puts a red tape over every printed word starting with `starts` on every page shown.

**TLC `evidence_timeline`**: `lift` {scene, highlight, at}, `nodes` (up to 3: date, title, red, at, spine_from, chip, photo
{image, crop, credit}), `year_reel`, `scroll` {from, to}, `counter` {prefix, suffix, decimals, steps [{to, from, until}]},
`bar` {parts [{label, value, color red|ink, from, to}]}, `excerpt` {phrase, from, to, at, kicker with `{page}`}, `stamp`, `source`.

**AIT `document`**: `page`, `window` {l, t, w, h} (default: full frame), `scale`, `cy`, `intro` (`page`: whole page tilts in, then the
camera pushes), `tag`, `reads` [{phrase, from, to, cam_at?, cam_dur?}] (line by line; wide lines are panned), `token` {phrase, text}
(a printed number the next chart lifts onto its axis), `drift`, `exit` (`up` | `blur` | `none`).
**AIT `chart`** `state_trace`: title, subtitle, tile_label, tile, sensors, rows, domain, segments, hatch, playhead
[[anchor, data time]], changes, resets, notes, zoom, marker, hold {at, until, to_t, label, counter}, payoff, carry, drift.
`series`: title, subtitle, readout_label, unit, domain, range, gridlines, points [[t, v]], ticks, playhead, markers [{t, label, at,
side left|right}], bands, notes, source, drift, clear_top_at (fades title/readout/notes so a diagram can sit above the plot). `bars`: rows [{label, value, at, until}]. **`system_diagram`**: nodes [{title, sub, label?, fill?}], layout {x, y, w, h, gap,
panel}, connectors, gate {before, close_at, open_at}, states [{node, state show|ghost|full|lit|off|strike, at}], pulse waypoints
(`marker:<chart>`, `below:i`, `out:i`, `gate`, `in:i` or [x, y]), note, labels, drift. **`end_card`**: hook, line (html), source.

**RL `pitch_board`**: `camera` keys [{at, dur|until, pitch [x,y] | event + end from|to|mid | full + frac_y, zoom, dy, ease}],
`groups` (`chain` {events, style, at, step, dur}; `move` {event, style, at, until, zone, from_label, to_label, measure {y, label
with `{gain}`}}; `sequence` {at, until, slack, items: {event, style gold|duel|opp|thin|goaldash, label, to_goal, goal} | {mark:
"blocked"} | {gap: [a, b]}}), `timer` {from_event, to_event, label, reshow_at}, `key`, `hide`, `lines_opacity`, `sweep`.
Plan `chrome`: `colors` {a, b}, `score` {a, b, flip, clock_event, bump_at}, `src` {text, hide}. **`stat_race`**: `share` {a, b} or
`bars` {rows [{label, stat, color a|b, from, to}], foot, keep}. **`end_card`**: photo {image, focus}, name, small, result.

### Audio
`audio.bed: "drone"` and `audio.sfx` [{at, kind whoosh|tick|thud|tear, dur, gain}] are generated (no samples) and mixed by the
shared stem mixer (TLC). Rival Lines and Red Space Facts are voice only: the build refuses music or SFX for them.

### Layout config (9:16 now, 16:9 later)
`build.py` `LAYOUTS` holds per-theme screen tokens for `portrait` (1080x1920, the approved positions) and `landscape` (1920x1080).
Scenes read positions from these tokens and the composition size from `layout`. Landscape tokens are a first pass: the pitch and the
AIT `state_trace` chart keep their portrait geometry inside the wider frame. See the issue #43 evidence for what was rendered.

## Writing a new Short (writer checklist)
1. Script to the channel formula and `platform/seven/SCRIPT-STANDARD.md`; each beat's `claim` cites the evidence.
2. Every on-screen fact comes from `sources`: phrases in the PDF, `checks` for typed numbers, Wyscout ids with expectations.
3. Run `mode: prep` if you need the PDF text or a match's event list, then write scenes. 4. Push; read `qc.json` and the contact sheets.

## TLC documentary world and sound (issues #58, #59)

**Route (confirmed by rendering, see #58):** one renderer, this library. The Remotion TLC kit's techniques are ported as GSAP inside
`runtime/tlc-world.js` (+ `tlc-world.css`), loaded only for TLC plans that use a `world` scene, so the approved TLC/AIT/RL scenes are
untouched.

**`world` scene (TLC).** `world` (id shared by the scenes that visit it: a return visit pulls the same world back into focus, so a
Short is one connected place), `layers` [{id, depth}] (parallax: 1 moves with the camera, <1 farther, >1 nearer), `items`, `camera`,
`events`, optional `carry`, `enter` {kind cut|focus}, `exit` {kind blur|cut}, `labels`, `source`.
* **camera** keys `{at, dur | until, x, y, scale, rot, ease, focus: item, fit: [items], pad, view_w, view_h, dx, dy, blur}`; the first
  key is the start state. The camera, parallax, iris and timers are computed from timeline time each frame (seek-safe). `blur` adds
  speed blur only while that key moves (a whip).
* **items** (world px): `plate` (blurred cover of a photo), `photo` {image, x, y = where its SUBJECT sits, w, h, crop [x,y,w,h]
  fractions, label, credit, push {at, until, scale}} (subject from the asset's `subject_box`), `cutout` {of: photo} (rembg cut-out of
  the same file, same geometry: the subject breaks out of a tight frame), `node` {label, sub, style money}, `link` {from, to, via,
  curve, label, style money|ghost}, `route` {points}, `timeline` {x, y, w, ticks [{f, label}]}, `bars` {rows [{label, value, frac,
  color hl|red}]}, `counter` {prefix, to, decimals, suffix, size} (rolling reels), `text` {style kicker|head|label|big|chip|note},
  `ring`, `clock`, `timer` (this video's elapsed time; true by construction), `stamp`, `slot` (landing place of a carry).
* **events** `{kind, at, target, ...}`: show, ghost, hide, dim, light, unlight, draw (links, routes, timelines, rings, clock),
  tick, pulse {until, count, every}, count {until}, type, rise, grow {row}, stamp, strike, move, iris {r, ring} (closes on the photo's
  own subject point: the match cut into a diagram node never loses the subject), plate_out, timer {from, stop}.
  Any event may carry `sfx` (a key of `audio.sfx_bank`), `sfx_at`, `sfx_gain_db`: that is the scene plan's audio cue.
* **carry** `{scene: <document scene>, highlight, to: <slot>, at, dur, sfx}`: the highlighted lines of the filing lift off the page at
  their exact screen place and land in the world, where the camera keeps carrying them.

**Assets:** `commons` gains `subject_box` [x, y, w, h] and `cutout: true` (rembg 2.0.67 on the runner); `openverse_audio` {id,
expect_title, role} re-reads the licence from the Openverse API on every build (CC0 / Public Domain Mark only).

**`audio.system: "documentary"`** (`tools/doc_audio.py` at build, `tools/mix_doc.py` at mix, `tools/audio_qc.py` after):
separate stems (voice, music, SFX, ambience) carried through to the sealed outputs; `music.sections` [{from, to, track, emotion, role,
offset_s, gain_db, fade_in, fade_out, lowpass_hz}] follow the topic's emotional map; `music.silence` [{from, to, reason}] is designed
silence; `music.duck` {depth_db, attack_s, release_s, threshold_db, music_bed_lufs, target_music_under_voice_lu} is voice-keyed
sidechain ducking with its gain curve saved; `sfx_bank` maps cue names to assets (`max_dur_s`, `gain_db`); cues closer than
`sfx_min_gap_s` (1.5 s) or more than `sfx_max` stop the build. Track `audio_library:<id>` is the **placeholder slot for owner-approved
YouTube Audio Library tracks** (#54): it needs the owner's approved catalogue row and the file the owner downloaded from Studio; the
build stops and says so otherwise. The mix reports master I/TP/LRA, every stem as mixed, voice vs music inside the speech windows
(gap target >= 15 LU, the bed is lowered and the mix redone if not), music outside speech and gain reduction; `audio_qc.py` adds an
ASR transcript of the mix and of the voice alone (faster-whisper small.en) against the script, and writes a listening note marked
UNVERIFIED until the owner listens. Rival Lines and Red Space Facts stay voice only (the build refuses music, SFX or `system`).
