# Evidence register (Phase 1 audit)

Every claim in the dossiers, bibles and packages is tagged with one of these evidence classes.
**No reference video in this repository was watched end-to-end, and no audio was listened to by a person.**
Nothing here is a full audiovisual analysis. Where a study says otherwise, it is overruled by this register.

| Class | Meaning | What it can support | What it cannot support |
|---|---|---|---|
| `FULL-WATCH` | A person or model watched the whole video with sound | everything | — (**no item in this repo has this class**) |
| `FRAMES` | Frames or contact sheets viewed (here: 1 frame per 15 s, or per 4–5 s for Paper Pitch) | what is on screen at sampled instants; shares of visual classes (±5–20 pts, classes under ~10 % can be missed) | motion, edits between samples, sound, timing of events inside a gap |
| `TRANSCRIPT` | Machine captions / speech-to-text | wording, words-per-minute, sentence length, structure | tone, music, visuals |
| `AUDIO-MEASURED` | LUFS / spectrogram / event detector output | loudness, bed-vs-speech gap, presence of low-frequency bed | what the music *is*, whether it sounds good; the event detector is unreliable (it undercounts soft transitions) |
| `META` | Title, description, chapters, view counts, thumbnail | packaging, credits, public popularity | content of the video |
| `REPORTED` | Inferred or taken from another repo analysis without re-checking | hypotheses only | anything stated as observed |

## Per reference set

| Channel studied | Reference | Videos | Classes held | Source files | Honest limit |
|---|---|---|---|---|---|
| Hidden Past | RealLifeLore | WiRLNEl-4bk, U_UoAZrOTNU, FA-oEtccS_k (80 % analysed), R60ZGwd3n9E (66 %), 3IVbe0xrRt8 (85 %) | FRAMES + OCR + AUDIO-MEASURED + META | `docs/longform/research/phase3/VIDEO-RECORDS.md`, `docs/longform/analysis/<id>.md` | OCR overstates captions on map channels; 15 s sampling; 3 videos only partly analysed; "NOT auditioned by ear" |
| AI Tested | AI Search | 1Aqhg0FVm-w, h5zkzon0gM4, cUeZMUGCxrw, tDWtcyeNNew (86 %), EfyQOAJjx1A (81 %) | FRAMES + OCR + AUDIO-MEASURED + META | same | The references are AI-**news** roundups, not rigorous tests: methodology must come from our own work |
| The Last Clause | MOON (@moon-real) | 10 videos | TRANSCRIPT (machine captions) + scene-cut detector (threshold 0.30) + contact sheets/stills + META + AUDIO-MEASURED (unreliable detector) | `docs/moon-study/analysis/*.md`, `CROSS-VIDEO-PATTERNS.md`, `SOUND-AND-MOTION-REPORT.md` | "No audio was heard and no video was watched"; detector undercounts dissolves and soft transitions |
| Rival Lines | Football Made Simple | 5 | FRAMES + AUDIO-MEASURED + META | `VIDEO-RECORDS.md`, `analysis/Nx8h403Sj_s.md` | spectrogram only, music not identified |
| Rival Lines | Paper Pitch | 3 | FRAMES (1 per 4–5 s with spoken words) + META | `data/rival-lines/paperpitch-footballrealm-reference-study.md` | 3 videos cannot separate format from topic; audio not listened to |
| Rival Lines | The Football Realm | 1 (60 frames) | FRAMES + META | same | one video = anecdote |
| All | the 44 YouTube references in `reverse-engineering/media-manifest.json` | 44 | META only (YouTube Data API metadata PASS); audiovisual **BLOCKED** | `reverse-engineering/LIMITATIONS.md` | not watched, not analysed by the RE pipeline |
| Own renders | 32 non-YouTube media (RE pipeline run 48860884649, 35/35 jobs) | 32 | machine measurements (shots, loudness, OCR, ROI) | `reverse-engineering/` | measurements, not judgement; shot detection is the only benchmarked capability |

## Labels used in the studies

- **OBSERVED** — a fact in a stored measurement; the file and class are cited.
- **RECOMMENDED** — a rule we adopt. Not claimed to be what the reference does.
- **HYPOTHESIS** — a guess that needs a test (usually a retention/CTR result after publishing).

## Audit findings that change how the studies must be read

1. `research/channel-map.md` uses stale numbering ("ch-01 Money Mind", "ch-03 AI Tested paused") that conflicts with `config/channels.json` (ch-01 Hidden Past, ch-02 AI Tested, ch-03 Court & Spotlight, ch-04 Rival Lines). It stays untouched; `CHANNEL-MEDIA-MAP.md` supersedes it for this work.
2. `config/channels.json` has duplicate `channel_id` values (ch-31, ch-35, ch-49). Documented, not edited (production config).
3. Slot 03 "Court & Spotlight" **is** The Last Clause (verified, see `CHANNEL-MEDIA-MAP.md`). The config description (celebrity niche, `#F5536B`) is stale.
4. AI Tested config has `colors.accent #8B5CF6` and a "purple accent glows" visual spec. The bible forbids purple for new work; the config is **not** changed here (needs owner approval).
5. Rival Lines `visual_spec.b_roll_sources` mentions "budget apps" (copied from a finance channel).
6. Rival Lines `channels/rival-lines/episodes/realm-*/footage/` holds third-party footage with no established licence. That contradicts the config niche rule ("no match footage unless the licence is verified"); it was excluded from the media manifest and must not be used in a package.
7. `data/rival-lines/penalties-ruining-football` and its asset inventory carry `ch-51` labels and many "unresolved" assets: not a candidate.
8. `proposed-N1..N5` groups are proposals, never established channels.
