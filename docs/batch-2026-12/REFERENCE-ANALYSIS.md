# Reference analysis, Phase B (2026-12-04)

Seven approved references were downloaded locally, measured with ffmpeg, and analysed with Gemini on the real video and audio track (inline clips, not transcripts). No raw third-party media is committed to this repo.

## How to read this document

- **Measured** numbers (cut counts, loudness) come from ffmpeg scene detection (threshold 0.3, floor division) and ebur128. They are deterministic.
- **Model analysis** is Gemini's description of the video and audio. It is not human listening. Nobody on this project has listened to these tracks, and nothing here claims a listening pass. The model is noisy: it disagrees with ffmpeg in places (it reported "hard cuts" on the continuous Canada map Short, which ffmpeg measured at 0 hard cuts, and it gave different SFX claims for the same clip across runs). Where they disagree, the ffmpeg number wins and the model claim is marked uncertain.
- Models used: `gemini-3-flash-preview` (most clips), `gemini-3.5-flash` for two Rival Lines clips before its free daily quota ran out. Each file under the scratch folder `analysis/` carries its model name in its header.
- Clips analysed: the first ~100 to 180 s of each long reference plus samples from the middle and end; the whole of each Short.

## Measured structure

| Ref | Channel | Length | Hard cuts | Mean shot | Integrated loudness |
|---|---|---|---|---|---|
| `N8PZt_9_adI` Flick's Barcelona tactics | Rival Lines long | 683 s | 72 | ~9.5 s | -23.2 LUFS |
| `hobQPdmazx0` Pep breaks down Tuchel | Rival Lines Short | 37 s | 2 (at 1.17, 6.13 s; 37.17 s is the end) | n/a (3 long segments) | -21.7 |
| `fJNdfptwWho` Inverted fullbacks | Rival Lines Short alt | 55 s | 5 at 0.3 (a 0.18 pass also finds 4.37, 28.03, 29.43, 36.27, 39.1, 41 s) | ~8 s | -15.0 |
| `WiRLNEl-4bk` Nepal flood | Hidden Past long | 1810 s | 70 | ~26 s | -17.2 |
| `3wFAMwKi3O0` Canada further south | Hidden Past Short | 58 s | 0 (one continuous satellite map) | n/a | -17.3 |
| `h5zkzon0gM4` AI reverse engineering | AI Tested long | 869 s | 163 | ~5.3 s | -18.5 |
| `g3Mh8Hws-jo` Claude Code setup | AI Tested Short | 106 s | 14 | ~7 s | -15.9 |

Shot lengths are not the same thing as the on-screen change rate. The Rival Lines long alternates board and footage on a roughly 8 to 20 s cycle; the AI Search long changes every 1 to 3 s in its opening montage and every 5 to 25 s afterwards.

## Rival Lines

### Long (Football Made Simple, 683 s)

Visual (model analysis, consistent across three clips):
- Cold open: big numeric hook ("168 GOALS") with a fast counter and a score card, then 15 to 25 s of quick match highlights and stills.
- Then a repeating two-part unit: a concept on a dark textured 2D tactical board (players as icons, pass paths, shaded zones, formation lines), 10 to 20 s, followed by matching broadcast footage with a spotlight ring, floating name tag and a movement arrow on the exact player being discussed, 5 to 10 s.
- A "Coming up" preview board at about 30 s, a league table graphic, and an ending that resolves to a results table with no formal outro.
- All transitions are hard cuts, landing on the first word of a sentence. The board is static-camera; pieces slide, lines draw, glows pulse.
- Text: bold sans-serif uppercase labels, minimal, tied to the spoken name.

Audio (model analysis; the hook sound events are the least certain):
- Single British male voice, ~2.5 to 2.8 words per second, calm and analytical, short pauses on tactical points.
- Low-key chill-hop/lo-fi bed, ducked under the voice for the whole clip. Measured loudness is the lowest of the set (-23.2 LUFS), consistent with a quiet bed.
- SFX only at the hook (counter ticks, a result click, a low impact on "Coming up"); none in the explanation body (one clip reported none at all).
- Voice and visual are locked: the highlight ring appears as the name is spoken.

Rules taken for Rival Lines long form: a measured hook, a board-then-footage unit for every tactical claim, the footage must show the event just explained, hard cuts at sentence starts, sparse SFX at the hook only, quiet chill-hop bed.

### Shorts (hobQPdmazx0, fJNdfptwWho)

- Split-screen or stacked layout: top half interview, press-conference or match clip; bottom half animated 2D board that explains what is said. A full-screen interview or match clip is used for 1 to 3 s as evidence, then back to the split.
- Word-synced uppercase captions in the lower third, white with a yellow active word or black outline.
- Narration: the Tuchel Short uses the manager's own interview audio under a rapid male intro; the inverted-fullbacks Short is a ~3.5 words per second Eastern-European-accented voice over a hip-hop/electronic bed.
- SFX: a pop or whoosh on the score reveal in one Short, none in the other (model disagreement; treat SFX as optional, low).
- Ends on a one-line restatement of the topic over a cutout/crest card; no spoken CTA.

Rules: persistent board, evidence clip on top, word-synced captions, hard cuts only, one claim per ~8 s.

## Hidden Past

### Long (RealLifeLore Nepal flood, 1810 s)

- Opens on uncut source footage (CCTV of the event) held 15 to 30 s with small "Source" and "Location/Date" tags in the corners, before any graphic.
- Maps and charts are limited to the places they are needed: a split elevation graph with a topographic map, numbered boxed labels, small source credits. Archival footage and photos carry the history sections.
- Hard cuts at the end of narrative phrases, one dissolve noted. No animated text; captions are white sans-serif on a semi-transparent bar.
- Audio (model analysis): somber male documentary voice, ~2.5 words per second, pauses between sentences; cinematic ambient bed (low strings, pads) at a constant low level; no SFX. Loudness -17.2 LUFS.
- Rule for us: ground the story in real footage or imagery of the actual place first; use satellite or topographic maps only when a distance, border or location is the point; never use the old cream-paper look as the lead.

### Short (3wFAMwKi3O0, 58 s)

- One continuous satellite map with slow zooms and pans; red fills and animated border lines are drawn over it live; labels follow the map. The model first reported hard cuts here; ffmpeg found none, so this is one continuous move with overlay changes.
- Word-synced bold white captions at the bottom, roughly one word group every 0.5 s.
- Direct hook that challenges a common belief in the first seconds; comparison map in the middle; ends on a short summary and a spoken call to action.
- Audio (model analysis): fast energetic male voice at ~3.5 words per second; upbeat rhythmic electronic bed under it; SFX: model said none. Loudness -17.3 LUFS.

Rules: satellite base, overlay draws on a beat with the sentence, captions word-synced, spoken CTA, an evidence caption that separates established fact from interpretation.

## AI Tested

### Long (AI Search, 869 s)

- Opens with a fast mashup montage (cuts every 1 to 3 s, music-beat loosely synced) of the thing being discussed, then switches to real website and benchmark captures with cursor movement, then custom flat diagrams for the explanation (a cake-versus-source-code analogy drawn across ~60 s).
- Small rounded black label boxes name the item on screen; floating labels enter by quick fades.
- Second clip (400 s) shows real product interface captures with typed prompts, before/after split-screens, an end card, then gameplay and a GitHub repo.
- Audio (model analysis): energetic North-American male voice, ~3.2 to 3.5 words per second, nearly no silence, lo-fi/hip-hop bed ducked under it; no UI SFX in the body, game audio only inside the montage. Loudness -18.5 LUFS.

### Short (g3Mh8Hws-jo, 106 s)

- A person on camera with text overlay for 6 s, then rapid captures: event logos, a product page, a GitHub repo with star count, architecture diagram, installation command, tech logos, feature list. Cuts every 2 to 4 s, elements bounce or scale in, a small watermark at the bottom.
- Audio (model analysis): hype male voice at ~3.5 words per second with stressed keywords; rhythmic electronic bed that drives cut timing; whoosh on text entries (0, 7, 13 s), pop/click on icons and highlights, paper rustle on the e-book. Loudness -15.9 LUFS.
- Our Shorts must stay 25 to 40 s, so the form is shorter than this 106 s reference: result in the first 3 s, three to four real captures, one comment question.

## What this means for implementation

1. Rival Lines: footage may only appear where the exact event exists and is cleared. Otherwise show a labelled tactical recreation or data board. See `docs/batch-2026-12/phase-b/` for per-video footage ledgers.
2. Hidden Past: a satellite-imagery map layer is new work; the paper-board look is retired as the primary language.
3. AI Tested: real captures of public pages and our own test output, white editorial layout, no terminal green.
4. Audio: each channel gets its own bed and SFX policy (see `phase-b/AUDIO-PLAN.md`). Nothing has been listened to; final audio QA remains outstanding.

## Known limits

- Gemini was run on clips, not the full runtimes; unviewed sections of the 1810 s and 869 s longs are not described.
- Model analysis may misdescribe SFX and music genre. Loudness and cut counts are the only measured audio and video facts.
- Gemini `3.5-flash` hit its free daily quota; some clips were analysed with a different model, listed in each analysis header.
