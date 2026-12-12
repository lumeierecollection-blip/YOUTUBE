# Dossier A — Hidden Past (reference: RealLifeLore)

Evidence class: **FRAMES + OCR + AUDIO-MEASURED + META** on 5 videos. Not watched, not listened to. See `../EVIDENCE-REGISTER.md`.
Sources: `docs/longform/research/phase3/VIDEO-RECORDS.md`, `docs/longform/analysis/<id>.md`, `docs/longform/CHANNEL-VISUAL-GRAMMAR.md`, `docs/longform/REFERENCE-TARGETS.md`.

## Videos
| ID | Subject | Length | Analysed | Class |
|---|---|---|---|---|
| WiRLNEl-4bk | Nepal flood | 30:10 | full sampling | FRAMES/OCR/AUDIO-MEASURED |
| U_UoAZrOTNU | Saudi Arabia | 25:20 | full | same |
| FA-oEtccS_k | Russia / Europe | 43:43 | 80 % | same |
| R60ZGwd3n9E | US / Canada | 53:03 | 66 % | same |
| 3IVbe0xrRt8 | Pacific NW coast | 41:06 | 85 % | same |

## OBSERVED (with limits)
- Picture mix (frames): real footage 39–68 %, maps and data 26–42 %, photos/archive up to 24 %. Sampling at 15 s puts the majority class 5–20 pts high and can miss classes under ~10 %.
- No narration captions. On-screen text is map labels; the Nepal intro has white-box serif source-quote captions with a credit.
- Narration 155–175 wpm; median sentence 17–33 words (TRANSCRIPT-class where captions exist; otherwise frame-OCR-derived, so treat as approximate).
- Loudness about −16 to −17 LUFS; speech sits 23–33 dB above the bed; no music evident in one checked window (AUDIO-MEASURED, not heard).
- Sponsor reads at the end or in the description. Descriptions credit Getty/AP and MapTiler/OSM/GEOlayers (META).
- A map explains, a photo or clip proves; the two alternate (CHANNEL-VISUAL-GRAMMAR, derived from the frames).

## What our own work shows
- Our Hidden Past long-form episodes (`platform/longform/v2/episodes/hidden-past-*.mjs`) are built from credited Commons imagery plus a satellite map (EOX Sentinel-2 cloudless, CC BY 4.0).
- `REFERENCE-TARGETS.md` compares RealLifeLore's Nepal film with our Mount St. Helens episode (frames-based); no valid pipeline pair exists (see `CHANNEL-MEDIA-MAP.md`).
- Ours are Shorts in the media set (Aberfan, Egypt, Loudun); references are 25–53 min.

## Gaps
- Real footage is the reference's largest class; we have no licensed footage pipeline. **Decision:** replace with credited stills + animated maps; never AI imagery.
- Sound under narration is unverified for the reference (no listening). Our rule "no music under narration" is a recommendation only.
- Retention and CTR of the reference's packaging are unknown (no analytics access).

## Hypotheses to test after publishing
H1 dated authentic photo in the first 30 s beats a map-only cold open on retention. H2 a closing comment question raises comments. Neither is proven.
