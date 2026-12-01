# AI Tested Shorts — reference-matching visual specification (2026-12-01)

## 1. Which reference governs Shorts

- **Primary Shorts reference:** InsiderForce, **"Top 3 Claude Code Skills for Non-Designers"** — https://www.youtube.com/watch?v=0JZtdAtJiyk (`0JZtdAtJiyk`, 61 s, 1080x1920, 1,041,036 views on 2026-12-01). It is the only reference video with **8 fps motion analysis** in `data/ai-tested/production-v7/reference/INSIDERFORCE-FRAMEWORK.md:9,61-74`; the whole 14-video channel study is the style family, and this one is the measured primary.
- **Corroborating reference:** InsiderForce `irXFtcohTco` ("The Open Source Model Beating Claude Now Runs on a 4GB Laptop for Free", 102 s, 1,150,456 views) — same grammar, used for onset measurement.
- **Separate candidate (not governing Shorts):** AI Search **"AI is reverse engineering everything"** (`h5zkzon0gM4`, https://www.youtube.com/watch?v=h5zkzon0gM4, 14:29, 1,106,189 views). `docs/longform/WINNERS-AND-SOURCING.md:10-12` and `platform/longform/v2/episodes/ai-tested-trust.mjs:1` designate it as the **long-form** visual identity reference. It is 16:9, demo-led game footage with small pill labels; it was inspected too, but it is not the Shorts standard and must not be silently substituted.
- **Why InsiderForce governs this task:** the owner named that channel as the study target (`INSIDERFORCE-FRAMEWORK.md:180`), the surviving main-branch renderer is the IF-style renderer (`IF.tsx`, `render-if.mjs`, `if-short.yml`), and the forensic audit identified IF-style uploads as the current Shorts lane.

**Inspection disclosure:** actual MP4s of all three videos were downloaded with `yt-dlp`; representative timestamped frame sheets were extracted and visually inspected; audio was analysed with faster-whisper ASR (word timings) and ffmpeg ebur128. **The audio was not human-listened-to.** ASR contains recognition errors and is used for cadence/structure, not verbatim quotation. Reference image sheets: `.audit-tmp/reference-check/` (audit workspace).

## 2. Measured reference language (timestamped)

| Ref time | What it does | Evidence |
|---|---|---|
| 0.00–0.25 s | Bare pale dotted grid; first word fades grey → ink; watermark `insiderforce.io` faint at bottom. | frame sheet `if-0JZ-open8s.jpg`, frame 0 |
| 0.25–2.5 s | "3 Claude Code Skills" in heavy sans spans ~60% of frame width; coral asterisk and metallic key props fly in from edges over 0.3–0.5 s, then drift/rotate slowly. | 8 fps sheet, frames 1–10 |
| 2.5–3.5 s | Black pill wipes left→right behind "designer overnight"; unspoken words stay grey. | 8 fps sheet, frames 9–12; ASR 0.0–3.52 s |
| 3.5–7.4 s | Scene clears in ~1 frame; next scene: small light lead-in ("First, taste skill"), bold keyword, phone screenshot card with real UI at ~35% frame width, soft 30–40 px shadow, ✦ lines appear one per spoken clause. | `if-0JZ-full.jpg` tiles 1–3; ASR 3.52–7.36 s |
| 7–45 s | One idea per 2–4 s scene: real phone/terminal screenshots, logo tiles, ✦ lists, high-contrast dark UI against pale ground. | `if-0JZ-full.jpg`; ASR 7.36–44.88 s |
| 44.9–60.6 s | Fixed tail: comment keyword with book mockup, then "follow" card, then short dark tail. | ASR 44.88–60.56 s; full sheet last row |
| whole video | Word-by-word grey→ink reveal from VTT; props drift continuously; one-frame scene clear; occasional blurred ghost between scenes. | framework §3.5; frame sheets |
| audio | Integrated **−12.7 LUFS**, LRA **1.0 LU**, true peak **+0.5 dBFS** (measured with ffmpeg ebur128 on the downloaded MP4). Captions tag `[music]`; a loud low hit lands near frame 0 and low accents cluster on scene changes (framework §3.6 — inferred from measurement, not heard). | measured in this audit |

Palette/surface: ground `#f2f2f2`, faint dotted grid, near-black ink, **one coral accent** (`~#d9755c`) on the asterisk, black pills/cards, white card backs, 30–40 px soft shadows. No purple, no neon, no glow.

## 3. Rules for our renderer

1. **Canvas:** 608x1080 design space scaled to 1080x1920. Pale grid on every scene except explicit full-bleed evidence scenes.
2. **Type:** light lead-in (~46 px) + heavy keyword (64–92 px) + optional giant number (150–240 px). Words reveal grey→ink on their VTT word time; unspoken words remain grey. One black pill per scene with a 0.32 s left→right wipe.
3. **Evidence scale:** a real screenshot/cutout occupies ≥75% of canvas width (≥460 px) and ≥20% of height, with a soft shadow; crop to the relevant region and **highlight the exact line** with a coral outline box revealed on its spoken beat. No screenshot smaller than 40% width except a deliberate second comparison card.
4. **Props:** coral 8-point asterisk + our own AI Tested mark, entering from opposite frame edges over 0.4–0.5 s, then slow rotation/drift throughout the scene. Never generic logo grids.
5. **Scene rhythm:** 2–4 s per idea; one-frame clear between scenes; blurred ghost of the outgoing layout for 0.2–0.3 s; a low SFX accent on the clear and a soft impact on the first frame.
6. **Story escalation:** every beat adds a new fact, demonstration, comparison or consequence. Do not repeat the same result card three or four times. Hook states a number and its consequence in the first 1.5 s; bridge shows the raw artefact; middle contrasts two conditions; payoff demonstrates the surprise; close asks a reply question.
7. **Audio:** narration at ~2.8–3.2 words/s; continuous low music bed ducked under voice; frame-0 low hit; scene-change accents; master −14 LUFS / −1.5 dBTP (safety limit, deliberately below the reference's clipping peak).
8. **Ending:** our own question card + AI Tested mark; never copy the reference's watermark, ebook offer or brand assets.

## 4. Do not copy

Reference script, factual claims, game footage, brand marks, `insiderforce.io` watermark, ebook mockup and any copyrighted screenshot. Only the measured visual *language* is reproduced; all our facts and artefacts come from our own committed tests.
