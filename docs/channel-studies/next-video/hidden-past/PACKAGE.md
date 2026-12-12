# Next-video package — Hidden Past (ch-01)
**Status: PRE-PRODUCTION. Nothing rendered, nothing uploaded.** Built on the existing, unrendered-for-release draft `platform/longform/v2/episodes/hidden-past-kaliningrad.mjs`. **Limitation stated plainly: Wikipedia, Commons and treaty hosts are blocked in this session. The draft's facts come from Wikipedia articles fetched on 15 Nov 2026 whose snapshot files (`output/fresh-cycle-2026-11-14/hidden-past/sources/`) are *not* in the repository. Every claim below is therefore "carried from the draft; re-verification required", not freshly verified.** Image licences are verified only as far as the repo's own `ATTRIBUTIONS.json` records.

## 1. Topic and rationale
How a Prussian city (Königsberg) became Russian Kaliningrad, and why that exclave sits at the centre of the Suwałki Gap debate. Chosen because: ranked #3 in `docs/longform/research/OPPORTUNITIES.md` ("geopolitics & war 1.67x"); a complete 14-beat draft exists; six images with licence records exist in `src/skills/remotion-render/public/lf2/hidden-past/ATTRIBUTIONS.json`; maps use EOX Sentinel-2 (CC BY 4.0). Risk recorded in the same file: "current-affairs framing must stay neutral".

## 2. Audience promise
"Why a piece of Russia sits between Poland and Lithuania — told from 1255 to today on a map, with dated, credited pictures."

## 3. Research requirements (gating, because the snapshots are missing)
1. Re-fetch and store snapshots of the Wikipedia articles *Kaliningrad Oblast*, *Kaliningrad*, *Suwałki Gap* with retrieval date, and follow their citations to primary or reputable secondary sources.
2. Primary texts: Potsdam Agreement section on Königsberg (quoted in beat K08); Treaty on the Final Settlement with Respect to Germany (12 Sep 1990). Quote only from fetched text.
3. Re-check every number in the draft: founding 1255; Soviet capture 9 April 1945; renaming 1946 after Mikhail Kalinin; ~1 million residents (2021 census); 11th Army Corps > 12,000 troops before 2022.
4. The draft says the two articles differ on which port is ice-free; resolve with a third source or drop the claim.
5. The claim "NATO's only land route to the Baltic states" (K13) needs a primary or defence-ministry source or must be reworded as attributed ("is described as…").

## 4. Verified source list
| ID | Source | Status |
|---|---|---|
| OB | Wikipedia, Kaliningrad Oblast (retrieved 2026-11-15 per draft) | **re-fetch** |
| CITY | Wikipedia, Kaliningrad (same) | **re-fetch** |
| GAP | Wikipedia, Suwałki Gap (same) | **re-fetch** |
| COORDS | Wikipedia API prop=coordinates | **re-fetch** |
| EOX | Sentinel-2 cloudless by EOX, CC BY 4.0 | licence per draft; re-check attribution text |
| Commons images | see register below | licences from repo record |
| Not a fact source | RealLifeLore FA-oEtccS_k (structure only) | META/FRAMES only |
Nothing here is "verified this session".

## 5. Strongest factual angle
A present-day security debate (the Suwałki Gap) cannot be understood without the 1945–1946 transfer: Potsdam agreed the transfer "pending a final peace settlement", the city was renamed in 1946, the 1990 treaty closed the question, and the 1991 dissolution of the USSR turned internal borders into hard ones, isolating the exclave. Each link is dated and documentable.

## 6. Title options
1. "How a German City Became Russia's Island in Europe" (preferred: names the place type; the draft's "Owning a Piece of Germany" implies present-day Germany owns/lost it — imprecise)
2. "Königsberg to Kaliningrad: 700 Years on One Map" — only if the span is verified (1255–today ≈ 770 years; do not say 700)
3. "The Gap NATO Worries About — and the City Behind It"

## 7. Thumbnail concept
EOX satellite map, Kaliningrad highlighted with one red ring, "RUSSIA'S ISLAND" (≤ 3 words), small "1946". No faces, no flags beyond text. Config note: `skip_thumbnail_upload: true` for ch-01 — owner decision before upload.

## 8. Opening hook
"On the border between Poland and Lithuania there is a stretch of land NATO treats as one of its most vulnerable points. It sits on the shortest route between Belarus and a piece of Russia that is not connected to the rest of Russia. How did that happen?" (from K01, wording to be re-verified.)

## 9. Full outline
The stake (K01–K02) → the question over a credited photo (K03) → Königsberg 1255–1945 (K04–K06) → 1945 war and Potsdam (K07–K08) → 1946 renaming and the 1990 settlement (K09–K10) → the exclave after 1991 (K11) → the fortress (K12) → back to the gap (K13) → closing question (K14).

## 10. Format recommendation
**Long-form, ~7 min** (draft target_minutes 7). A Short ("Why Russia owns a piece of Prussia", 40 s) can reuse K09–K10 + map.

## 11. Duration and word count
14 beats; draft narration roughly 1,000 words ≈ 6.5–7 min at 150–160 wpm (count to be recomputed when the script is finalised).

## 12. Beats and per-beat visual plan
| Beat | Visual | Image/asset |
|---|---|---|
| K01 | map: Suwałki pulse, labels in narration order | EOX map |
| K02 | map widens to the region | EOX map |
| K03 | photo, caption "known in English as Königsberg until 1946" | kg-cathedral-night (CC BY-SA 4.0) |
| K04 | photo FOUNDED 1255 | kg-castle-1900 (PD) |
| K05 | map 1660–1945 | EOX map |
| K06 | photo | kg-castle (PD) |
| K07 | photo 9 APRIL 1945 | kg-bunker-museum (CC BY-SA 2.0) |
| K08 | photo 1 AUGUST 1945, Potsdam quote | kg-potsdam (PD) |
| K09 | map 1946 renaming | EOX map |
| K10 | stacked dates | figures card |
| K11 | map: borders cut route Grodno–Suwałki–Kaliningrad | EOX map + labelled approximate line |
| K12 | photo BALTIYSK | kg-baltiysk-harbour (CC BY 3.0) |
| K13 | map: arrow through the gap | EOX map |
| K14 | photo | kg-cathedral-night |
The K08 photo shows Attlee, Truman and Stalin (per the Commons title); it is a real, credited, public-domain image and may be shown with that caption.

## 13. Required assets
6 images (in repo), EOX map tiles, coordinates, music bed, voice. Missing: re-fetched source snapshots; Media for the 1990 treaty (text only).

## 14. Motion instructions
Camera re-frames one map; labels in narration order; route line draws with arrowhead; photo holds ≥ 4 s with caption fade; map stretch ≤ 2 min; no bounce.

## 15. Narration and audio direction
150–160 wpm; neutral register on live politics ("is described as", "the alliance increased"); attribute positions; no flourish about "threat".

## 16. Music and SFX
Library bed `MUSIC_DOC_PASSING` at −20 dB relative (draft); licence to be re-verified and credited; no SFX claimed verified.

## 17. On-screen text
Map labels; date tags; captions with credit; quote caption "The ultimate transfer to the Soviet Union of the city of Koenigsberg and the area adjacent to it" (Potsdam, as quoted in the draft; re-verify wording from the primary text).

## 18. Source and rights register
| Asset | Author | Licence | Source URL (Commons) | Retrieved |
|---|---|---|---|---|
| kg-castle | unknown | Public domain | …/File:Königsberg_Castle.jpg | 2026-11-14 |
| kg-castle-1900 | unknown | Public domain | …/File:Schloss_Königsberg_Ostpreussen_vor_1900.jpg | 2026-11-14 |
| kg-potsdam | unknown official photographer | Public domain | …/File:Attlee,_Truman_and_Stalin_at_Potsdam.jpg | 2026-11-14 |
| kg-cathedral-night | Vasilii Martynov | CC BY-SA 4.0 | …/File:Kaliningrad,_Russia,_Pregolya_River,_Kant_Island_and_the_Cathedral_at_night.jpg | 2026-11-14 |
| kg-baltiysk-harbour | Alexander Grebenkov | CC BY 3.0 | …/File:Baltiysk_-_Harbour_view.jpg | 2026-11-14 |
| kg-bunker-museum | ftrc | CC BY-SA 2.0 | Commons (Battle of Königsberg Museum), 2017-10-29 | 2026-11-14 |
| EOX Sentinel-2 | EOX / Copernicus | CC BY 4.0 | s2maps.eu | 2026-11-15 |
Licence strings are copied from the repo's own record; **the Commons pages themselves were not re-opened in this session** (host blocked). Share-alike/attribution credits must be on screen and in the description. No AI imagery, no unlicensed footage.

## 19. QA checklist
- [ ] source snapshots re-fetched and stored in the repo
- [ ] every claim traces to `sources_used`; gate SCR-14 passes
- [ ] K08 quote matches the primary text
- [ ] "only land route", "ice-free port", "11th Army Corps" claims verified or reworded
- [ ] each licence re-checked on its Commons page; credits on screen
- [ ] labels marked "approximate" where drawn from outlines
- [ ] neutral wording on current affairs reviewed
- [ ] owner decisions recorded: `stay_private`, `skip_thumbnail_upload`
- [ ] rendered frame of every scene type inspected
