# Production bible — Rival Lines

**[O]** observed (dossier; frames/spectrogram/metadata only, never watched or heard), **[R]** recommended, **[H]** hypothesis.

## 1. Channel promise and viewer
[R] "One football question answered with verified numbers and original diagrams." Viewer: tactically curious fan who wants evidence, not noise.

## 2. Topic rules
[R] Rivalry/tactics questions answerable from open data (StatsBomb open data, football-data.co.uk) or documented primary records. No transfer rumours, no unverified incidents about named people. Exclude `penalties-ruining-football` (unresolved assets).

## 3. Research and source requirements
[R] Every number computed from a stored data file with the file id and the script that computed it; competition/match ids recorded; xG is StatsBomb's model and is labelled so. Context facts (results, dates) from the data file or a cited primary source.

## 4. Script structure
[O] Paper Pitch: number-first cold open, one question per video, lowercase chapter titles. [R] number → the question → pitch diagram → chapter per metric → verdict → comment question.

## 5. Hook and re-hook formulas
[R] Open on the lopsided number ("5 goals from 2.77 xG"); re-hook by posing the next metric as a sub-question.

## 6. Narration style and pacing
[R] 150–170 wpm; one number per sentence; say "according to StatsBomb's model" for xG; no commentary clichés.

## 7. Long-form structure
[R] 7–10 min; 4–5 chapters titled as lowercase phrases [O: Paper Pitch].

## 8. Shorts structure
[R] One chart that changes state, one number, 30–45 s.

## 9. Scene and visual grammar
[O] Football Made Simple diagram share 42–69 %. [R] ≥ 60 % original diagrams (pitch maps, pass networks, shot maps, timelines); real photos only credited Commons; footage only if its licence is verified, otherwise none.

## 10. Motion-graphics rules
[O] charts change state rather than cutting. [R] same: transitions between states of one chart; event markers appear in match-minute order.

## 11. Typography and colour
[O] Paper Pitch: crimson accent on cream paper grain, serif lowercase chapters (do not copy). [R] ours follow `channels.json` ch-04 colour only.

## 12. Maps, diagrams, photos, footage and evidence rules
[R] Diagrams drawn from data coordinates (StatsBomb pitch is 120×80). Evidence cards show the data file id. No broadcast footage, no club crests as decoration, no unverified-rights clips. Fix config "budget apps" item before relying on `b_roll_sources`.

## 13. Audio, music and SFX
[O] low rhythmic bed in a spectrogram (Football Made Simple; unidentified). [R] use `rival-lines-audio` skill; licensed bed only; licence recorded; never claim a track was listened to.

## 14. Thumbnail rules
[R] Score or one number + two team names in text, original pitch diagram, no player faces unless a credited real photo.

## 15. Title, description and SEO
[R] Question title ("Why did Barcelona win 5–0 from 2.77 xG?" only if true in the data). Description: StatsBomb attribution, data licence line, chapters, all credits.

## 16. Legal, factual and copyright safeguards
[R] StatsBomb attribution required; commercial-use confirmation by owner before monetised upload; no defamatory player claims; photo credits; no footage of unestablished rights.

## 17. QC checklist
Numbers reproduce from `calc` script; match id/date on screen; xG labelled; diagrams inspected as rendered frames; attribution present; no footage asset in the manifest.

## 18. Known mistakes
`realm-*` third-party footage; "budget apps" in config; unlabelled xG; copying Paper Pitch's paper/tape look; using 3 videos' format as a law.

## 19. Evidence-backed examples
- Paper Pitch cold-open/charts/cards: `data/rival-lines/paperpitch-footballrealm-reference-study.md` (sampled frames; times are in the contact-sheet index there).
- Football Made Simple diagram share: `VIDEO-RECORDS.md` / `analysis/Nx8h403Sj_s.md`.
- Our verified match numbers: `next-video/rival-lines/DATA.md` (computed this session from StatsBomb open data).
