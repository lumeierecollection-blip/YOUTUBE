# AI Tested — reference-matching visual rebuild: final report (2026-12-01)

## 1. Reference identified and inspected

- **Shorts visual standard:** InsiderForce **"Top 3 Claude Code Skills for Non-Designers"** — `0JZtdAtJiyk`, https://www.youtube.com/watch?v=0JZtdAtJiyk, 61 s, 1080x1920, 1,041,036 views. It is the only reference with 8 fps motion analysis in `data/ai-tested/production-v7/reference/INSIDERFORCE-FRAMEWORK.md:9,61-74`; the owner named InsiderForce as the study target (`:180`). Corroborating video: `irXFtcohTco` (102 s, 1,150,456 views).
- **Separate long-form candidate:** AI Search `h5zkzon0gM4`, https://www.youtube.com/watch?v=h5zkzon0gM4, 14:29, 1,106,189 views — explicitly the *long-form* visual identity reference (`docs/longform/WINNERS-AND-SOURCING.md:10-12`; `platform/longform/v2/episodes/ai-tested-trust.mjs:1`). Inspected, not substituted for Shorts.
- Downloaded actual MP4s, extracted timestamped frame sheets, transcribed with faster-whisper ASR and measured loudness with ffmpeg. **No human listening is claimed**; ASR has recognition errors.

## 2. Spec and comparison

- `docs/ai-tested/reference-match/REFERENCE-SPEC.md` — actionable composition/type/palette/motion/audio rules with reference timestamps.
- `docs/ai-tested/reference-match/COMPARISON-43-vs-REFERENCE.md` — 9-row timestamped comparison of published Short 43 (`NWwXXKaSyFc`) vs the reference, plus post-render cycle log.

## 3. Real production path changed

The surviving main-branch renderer is the IF lane, not V5/V7. Changed files:

| Path | Change |
|---|---|
| `data/ai-tested/shorts-v5/render/src/IF.tsx` | Added `accent` (drifting coral prop), `highlight` (evidence outline), `link` (connector), optional card `x`, 0.25 s blurred ghost transition; removed hardcoded Short-40 comment icon that broke any new ID. |
| `data/ai-tested/shorts-v5/render/src/Root.tsx` | Registered composition `IF-44`. |
| `data/ai-tested/shorts-v5/if/plans/44.mjs` | New reference-led plan: escalates hook → prompt → correct answer → 9/10 wrong → 5/10 smaller model → hard sum 10/10 → contrast → check → question. |
| `data/ai-tested/shorts-v5/if/44.txt`, `if/audio/44.mp3`, `if/audio/44.vtt` | New own-test narration, 120 words / 34.86 s, word-timed. |
| `data/ai-tested/shorts-v5/assets/v7/44/` | Real answer-card assets (our own test outputs). |
| `.github/workflows/if-short.yml` | Renders `44`; adds timestamped frame comparison, Gemini review and artifact upload. |
| `qa/ai-tested-reference/` | Frame extractor, Gemini reviewer, reference sheets, generated comparison/review artifacts. |

Branch: **`feat/ai-tested-reference-match`** (not main; PR #15 untouched). Commits: `34d5cb30` → `8e8d5af3` → `c8479d24` → `b1f0a4e1` → `77aa7aae` → `1f0faa44`.

## 4. Renders and QA

- First render failed (`46687321713`) on a hardcoded Short-40 comment icon; fixed in the renderer.
- First successful render `46688493549` — clipped headlines, misplaced highlight; cycle-1 correction committed (`c8479d24`).
- Cycle-1 render `46691266631` — passed visual QA; no further visual change.
- QA-only retries `46692476526`, `46696702623`, `46699969692` — Gemini unavailable (503/404 across current model IDs and both `generateContent` and `interactions`). Recorded in `qa/ai-tested-reference/gemini-review-44.md`; the available visual QA system completed the review.
- Final artifact: **35.5 s, 1080x1920, 30 fps, H.264/AAC, −14.1 LUFS, −2.1 dBTP, 2.1 LU** (reference: −12.7 LUFS, +0.5 dBTP).

## 5. Improvement measurement

| Dimension | Original Short 43 | Corrected Short 44 | Evidence |
|---|---|---|---|
| Opening frame | Warning icon + unexplained "0/9"; premise at 4.5 s | "Nine out of ten" + coral prop + pill "wrong" at 0–2 s | comparison report / contact sheets |
| Hook clarity | Weak | Number + consequence in first sentence | ASR 0.0–3.0 s; frame 1 |
| Visual relevance | Generic icons, small cards | Real prompt/answer cards, 92% width, highlighted exact rows | frames 2, 5, 9 |
| Visual progression | Repeated card silhouettes | New condition (smaller model), then different task (hard sum), contrast, question | all 12 scene frames |
| Phone readability | Some small text | All headlines fit canvas; evidence ~36 px+ at 1080 output | cycle-1 fix |
| Audio | −14.1 LUFS / −1.7 dBTP | −14.1 LUFS / −2.1 dBTP; hits on clears, bed ducked | ebur128; plan SFX list |
| Retention / views | 7 public views, 0 analytics rows | **Unavailable — not published** | read-only stats run `46681923997` |

## 6. Definition of done — status

1. Reference identified and inspected — **done**.
2. Visual language documented — **done**.
3. Actual videos compared — **done** (reference, published Shorts, V4/V5/V7/IF records).
4. Defects corrected — **done** (renderer + plan + script + audio).
5. Active production renderer updated — **done** (`IF.tsx`, `Root.tsx`, `if-short.yml`).
6. At least one corrected video rendered and inspected — **done** (`if44.mp4`, 12 scene frames).
7. Corrected video demonstrably closer across the whole Short — **done** (cycle log; no remaining clipping/repetition).
8. Gemini or available visual QA reviewed actual output — **available QA done**; Gemini attempted and unavailable (API 503/404).
9. Corrected MP4 and comparison report available as artifacts — **done** (Actions run `46691266631`+ artifacts; committed copy at `data/ai-tested/shorts-v5/if/out/if44.mp4`; reports under `docs/ai-tested/reference-match/` and `qa/ai-tested-reference/`).
10. Improvements integrated into actual production workflow — **done** on branch `feat/ai-tested-reference-match`; not merged into main or PR #15.

## 7. Safety

No upload/publish/schedule, no YouTube edit, no secret values exposed, no `Oauth.txt.txt` access, no merge, no destructive cleanup, no overwrite of existing Shorts, no local heavy render. All rendering and review ran on GitHub Actions.
