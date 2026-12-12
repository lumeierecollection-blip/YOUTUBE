# Media ↔ channel mapping (Phase 3)

Supersedes `research/channel-map.md` for the four priority channels. Config = `config/channels.json`; identity = `config/channel-registry.json`.

## Slot 03 verification
`config/channel-registry.json` key `court-and-spotlight` → `legacy_channel_id "3"`, `youtube_channel_id UCUVHRlp26j2gN_W9wgoQAxw`, `secret_prefix CHANNEL_03`.
`docs/the-last-clause/audit/CHANNEL-IDENTITY.md` (2026-12-04): the live channel behind that ID is **The Last Clause** (`@TheLastClause-n6f`, 3 subs, 4 public long videos, no Shorts). `channels.json` entry 3 ("Court & Spotlight", celebrity niche) is stale.
**Verdict: mapping verified — Court & Spotlight (slot 03) = The Last Clause.** Fix of the config text needs owner approval and is not made here. Confidence: high (two independent repo files agree).

## Per priority channel

| Channel | Config id | Own renders in the 32-media set | Owner references in the set | Competitor references (studied, not in the 32) | Missing | Valid reference-to-own comparison? | Confidence / provenance |
|---|---|---|---|---|---|---|---|
| Hidden Past | ch-01 | Aberfan, Egypt and Loudun Shorts (manifest `build_manifest.py`) | none | RealLifeLore ×5 (FRAMES/OCR/AUDIO-MEASURED), plus our Mount St. Helens long-form compared in `REFERENCE-TARGETS.md` | no long-form render of ours in the media set; no owner reference | **No.** Own items are Shorts, references are 25–53 min long-form. The long-form comparison exists only in `docs/longform/REFERENCE-TARGETS.md` (frames-based, our own prior work) | high for mapping (path-based) |
| AI Tested | ch-02 | `data/ai-tested/uploads/*`, `output/final-pipeline-repair/ai-tested/final.mp4` | none | AI Search ×5 (FRAMES/OCR/AUDIO-MEASURED) | no like-for-like long-form pair; our authentic screen share is ~6–12 % vs the references' 33–81 % screens/docs | **No** (format mismatch: Shorts/explainer vs 14–43 min news roundups) | high |
| The Last Clause | slot 03 | none in the 32-media set (renders live under `docs/the-last-clause/`; only the Kalshi render was viewed as frames) | none | MOON ×10 (TRANSCRIPT/contact sheets/detector) | RE pipeline has no Last Clause render | **No in the pipeline.** A transcript/frames-based comparison exists in `docs/moon-study/OUR-CHANNELS-VS-MOON.md` | high |
| Rival Lines | ch-04 | none (the `realm-*` footage was excluded for unestablished rights) | none | Football Made Simple ×5, Paper Pitch ×3, The Football Realm ×1 | no cleared own render in the media set | **No** | high |

No channel has both an owner reference and an own render ⇒ the pipeline's side-by-side review produces **no valid pair**, and none is invented.

## Non-priority owner references (from the manifest)
Owner references cover ch-22 Mind Lab, ch-40 Logos and ch-49 Picture House (names match config) and the proposed groups. Groups `proposed-N1` Motion Templates, `N2` Money Explained, `N3` Archival & Analog, `N4` Future of Work, `N5` Editing Craft are **proposals only — not established channels**; reports must show them with a "proposed, not established" label.

## Config drift recorded (not edited)
duplicate ids ch-31, ch-35, ch-49; slot 03 description stale; AI Tested purple accent; Rival Lines "budget apps"; Hidden Past `stay_private: true`, `skip_thumbnail_upload: true`.
