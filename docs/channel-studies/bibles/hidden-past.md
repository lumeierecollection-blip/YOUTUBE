# Production bible — Hidden Past

Labels: **[O]** observed (cited in `dossiers/hidden-past.md`, evidence class FRAMES/OCR/AUDIO-MEASURED/META — never watched or heard), **[R]** recommended rule, **[H]** hypothesis.

## 1. Channel promise and viewer
[R] "A real place or event you were never taught, explained on a map with real evidence." Viewer: curious general adult, English-speaking, likes RealLifeLore-style geography/history. Config niche is "History Untold" (ch-01).

## 2. Topic rules
[R] One place or event; a present-day stake or surprise statable in one sentence; resolvable from public-domain/openly licensed material; neutral on live politics (state positions as attributed claims). Skip topics where a map or real image cannot be sourced. Exclude topics already in `data/topic-log.json`.

## 3. Research and source requirements
[R] Every claim traces to a fetched source listed in `sources_used`; every URL in `sources_used` appears in the research artifact (`scripts/gate-script.js`, SCR-14). Prefer primary (treaties, official records, agency reports), then reputable secondary. Wikipedia only as a pointer to primary citations, labelled secondary. Disputed figures: give the range and who says it. A claim with no source is cut, never filled from memory.

## 4. Script structure
[O] reference formula: present-day stake → the question → long map passages that build geography → dated history with credited pictures between maps → back to the stake → a closing question (FA-oEtccS_k, from the repo's own measured notes). [R] adopt it; ~10–12 beats for 7–10 min.

## 5. Hook and re-hook formulas
[R] Cold open states a dated, concrete fact on authentic material in ≤ 30 s; re-hook at each section boundary with a question the next map answers. [H] H1 above.

## 6. Narration style and pacing
[O] 155–175 wpm, sentences 17–33 words median. [R] Plain declaratives; numbers once per sentence; no filler intros; no "you won't believe". Target 150–165 wpm.

## 7. Long-form structure
[R] 7–12 min, 3–5 parts, 1 map-led explanation to every proof image; no map stretch over ~2 min.

## 8. Shorts structure
[R] 30–55 s, one dated image + one map, 90–130 words, fact in 3 s, loop line that echoes the first noun. Existing Shorts: Aberfan, Egypt, Loudun.

## 9. Scene and visual grammar
[O/R] map explains; photo/clip proves; alternate. Types: map, footage-still with date tag, figures/stack, chart, scale comparison, satellite inset with provider mark. Credit on every real image.

## 10. Motion-graphics rules
[R] Camera re-frames one map instead of cutting; labels appear in narration order; route lines draw with an arrowhead; ≤ 1 effect per scene; no bouncing or glow. Colour from `channels.json` only (SCR-13).

## 11. Typography and colour
[R] Per `channels.json` ch-01. Serif white-box for quoted source text with credit [O, Nepal intro]; sans for map labels. No colour in prompts or scripts.

## 12. Maps, diagrams, photos, footage and evidence rules
[R] Maps: OSM (ODbL) / Natural Earth / geoBoundaries / EOX Sentinel-2 (CC BY 4.0) with attribution. Photos: public domain or CC with credit and licence recorded in the rights register; named people/places only with a verified real photo, else graphics. **No AI imagery, no memes, no unlicensed footage.** Approximate boundaries are labelled "approximate".

## 13. Audio, music and SFX
[O, measured not heard] speech ~−16/−17 LUFS, bed 23–33 dB below. [R] two-pass loudness via `longform-audio-mix`; bed only from licensed library with licence recorded; music dips for figures; SFX only licence-verified (reference's sound is unverified).

## 14. Thumbnail rules
[R] One real image or map, ≤ 4 words, one red ring or arrow, no faces unless real and licensed. Config: `skip_thumbnail_upload: true` — owner decision needed before upload.

## 15. Title, description and SEO
[R] Question or "how/why" title ≤ 60 chars, claim must be supportable by the video. Description: chapters, every source URL, every image credit, map attributions. [O] reference descriptions credit Getty/AP and MapTiler/OSM.

## 16. Legal, factual and copyright safeguards
[R] Rights register mandatory (per asset: URL, author, licence, date retrieved). Disputed borders attributed. No claim of watching/analysing competitor video beyond the evidence class. Private first, auto-public after the delay (`stay_private: true` is config — respect it).

## 17. QC checklist
Script gates pass (SCR-14); every image has a register row; each map attribution on screen or in description; loudness −16 ±1 LUFS; no frame with unreadable label at 1080p; a rendered frame inspected for each scene type before sign-off.

## 18. Known mistakes
Approximate boundaries presented as exact; Wikipedia treated as primary; hold of >2 min on one map; reference formula copied wholesale (Kaliningrad draft was marked a "CLONE" — rewrite structure, do not mirror it); config `stay_private`/thumbnail flags ignored.

## 19. Evidence-backed examples
- Nepal intro: source-quote white-box serif captions with credit — `VIDEO-RECORDS.md`, WiRLNEl-4bk, intro window (frame-sampled; exact second not recorded in the register).
- Alternating map/photo grammar — `CHANNEL-VISUAL-GRAMMAR.md` (derived from the five analyses; frame time stamps are in `docs/longform/analysis/<id>.md`).
- Cold open on one uncut map — 3IVbe0xrRt8 0:00–0:30 as annotated in `hidden-past-yellow-fleet/SCRIPT.md` beat H01 (an annotation, not a re-watch).
