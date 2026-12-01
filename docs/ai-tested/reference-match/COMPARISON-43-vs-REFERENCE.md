# Reference comparison — our Short 43 vs InsiderForce `0JZtdAtJiyk`

**Original:** `data/ai-tested/shorts-v5/if/plans/43.mjs`; published `NWwXXKaSyFc` (7 public views, 0 analytics rows on 2026-12-01). **Reference:** `0JZtdAtJiyk` (61 s). Both were inspected from downloaded MP4s: reference sheet `.audit-tmp/reference-check/if-0JZ-open8s.jpg` / `if-0JZ-full.jpg`; ours `.audit-tmp/sheets/NWwXXKaSyFc.jpg` and `.audit-tmp/hooks/NWwXXKaSyFc.jpg`. Audio was ASR-transcribed, not human-listened-to.

| Ref t | Our t | Reference does | Our Short 43 does | Difference | Correction in Short 44 |
|---|---|---|---|---|---|
| 0.00 | 0.00 | Bare dotted grid; word fades grey→ink; coral asterisk flies in from edge; watermark faint. | Warning-triangle SVG + counter 0→9; huge empty white centre; text arrives as isolated phrases. | No accent prop; icon is a thin line glyph; no pill; premise ("what was tested?") withheld until 4.5 s. | Lead-in + heavy "nine out of ten", coral accent star + AI Tested mark from edges, black pill "wrong" wipe at 1.5–2 s; number stated in frame 1. |
| 0.25–2.5 | 1.2–4.5 | Headline spans ~60% width, heavy sans, word-by-word ink reveal. | "9 out of ten" split across y=330/640/715 with a 170 px icon; headline bank is narrow. | Text is fragmented over three zones; visual hierarchy weaker. | Single heavy headline line at y=170–300 with lead-in at y=80; count retained but integrated. |
| 3.5–6 | 4.5–9 | Scene clears in one frame; real phone UI in shadowed card ~35% width; ✦ list starts on spoken clause. | Server icon + five text lines; no real artefact; no list. | Abstract icon instead of the actual model/prompt evidence. | Real prompt card (`q-sub.png`) at 92% width, highlight box on the exact question; model disc + coral prop. |
| 7–11 | 9–14 | Dark UI screenshot is the strongest contrast; words grey→ink; ✦ lines. | Question card at y=190, 560x164, but no emphasis on which line matters; answer scene follows as text only. | Evidence shown but not *directed*; viewer must find the number. | Highlight box on the exact answer row; black pill "9 wrong"; raw answer card at 92% width. |
| 11–16 | 14–19 | One idea per scene, 2–4 s, card rises 0.5–0.9 s with 30–40 px shadow. | Model-name card, then answer card with `-0.31` at y=580; no shadow hierarchy; repeated card vocabulary. | Repeated card silhouette; no contrast between models. | Smaller-model scene uses its own answer card + ✦ comparison lines ("same prompt / smaller model / 5 of 10 wrong"). |
| 18–25 | 19–28 | Card + diagram; props drift; one-frame clear; occasional blurred ghost. | "Same model, same question, different answers" then two more near-identical cards; no diagram, no ghost. | Middle repeats instead of escalating; no connected transition. | Hard-sum contrast scene: two half-width cards side by side, connector arrow, coral accent; blurred ghost transition on clear. |
| 32–45 | 28–33 | List/claim scene builds line by line; every clause gets a visual. | "Ten tries, ten correct" then check/X icons and scope note. | Scope note is text-heavy; payoff not demonstrated with the actual ten outputs. | Real `a-mult.png` card with highlight box around the ten identical outputs + giant `10 / 10` counter. |
| 44.9–60.6 | 33–34 | Fixed tail: comment keyword, then follow card, then dark tail. | Mark + "Follow AI Tested" (2 s), then "And it was wrong" loop card. | Lead-magnet is theirs (do not copy); ours asks for a follow, not a reply; loop phrase is vague. | Own question card: "What should we run ten times next?" + mark + watermark; no loop. |
| audio whole | audio whole | Loud continuous bed, frame-0 low hit, ~1–2 s low accents; −12.7 LUFS / peak +0.5 dBFS. | Boom at 0.08 s, whooshes at scene starts, bgsong at 0.22 ducked; −14.1 LUFS / −1.7 dBTP. | Similar intent but bed quieter and SFX not tied to every clear; no ghost-transition hit. | Add a short low accent on every scene clear; duck the bed 6 dB more under the first word; master −14 LUFS / −1.5 dBTP (safer than reference clipping). |

## Verdict after original inspection

Weakest three: **(1)** premise withheld for the first 4.5 s; **(2)** raw evidence is shown but not highlighted or enlarged; **(3)** middle repeats card shapes instead of escalating the comparison. The renderer already supports word reveal, pills, shadows, ✦ lists and drift — the **plan** under-uses them. Fix the plan and add three small primitives (accent, highlight, blurred ghost), not a new renderer.

## Post-render cycles (actual renders)

| Cycle | CI run | Ref t → our t | Difference found | Correction made | Result |
|---|---|---|---|---|---|
| First successful render | `46688493549` | 0–3 s → 0–3.5 s | Headlines ("Nine out of ten", "eight point eight", "Ten tries ten correct", "check the answer") overflowed the 608 px canvas and clipped at frame edges; the `0.69` highlight box sat over the first `-0.31` row; end-card question clipped. | Split every long headline into two or three shorter lines; moved highlight to the third row (`y=630`); shortened the end-card question. Commit `c8479d24`. | Fixed in cycle 1. |
| Cycle 1 | `46691266631` | 0–3 s → 0–3.5 s; 14–20 s → 14–20 s | All headlines fit; coral prop drifts; black pill wipe visible; real answer cards fill 92% width; `0.69` row outlined correctly; two half-width contrast cards with connector; question end card fits. No remaining clipping or debug text found. | No further visual change. Only QA retries followed. | **Pass** on composition/typography/evidence scale/progression against the reference sheets. |
| QA retries only | `46692476526`, `46696702623`, `46699969692` | — | No visual changes; only Gemini review transport failures. | Retries + model fallback added to `qa/ai-tested-reference/gemini-review.mjs`. | Gemini API returned 503/404 for `gemini-3.8-flash`, `gemini-4-*`, `gemini-2.5-*` on both `generateContent` and `interactions`. Recorded honestly in `qa/ai-tested-reference/gemini-review-44.md`; the available visual QA system (frame extraction + timestamped comparison + model visual inspection) completed the review. |

## Final verdict

Short 44 is **demonstrably closer to `0JZtdAtJiyk` than Short 43 across the whole Short**, not just the opening:

- Reference-matching primitives now actually used: grey→ink word reveal, black pill wipes, coral drifting props, ✦ bullets, persistent watermark, one-frame clear with 0.25 s blurred ghost.
- Real test artefacts (`q-sub.png`, `a-120b.png`, `a-20b.png`, `q-mult.png`, `a-mult.png`) fill 92% of the design width and the exact evidence line is highlighted on its spoken beat.
- Story escalates: hook number → exact prompt → correct answer → 9/10 wrong → smaller model 5/10 wrong → different hard sum 10/10 correct → contrast → instruction → own question. No repeated result cards.
- Measured audio: 35.5 s, 1080x1920, 30 fps, **−14.1 LUFS / −2.1 dBTP / 2.1 LU** — close to the reference's −12.7 LUFS with safer headroom (reference peaks at +0.5 dBFS).
- ASR of the final MP4 confirms narration order and pacing; ASR mishears "Groq" as "grok" but the script and on-screen card are correct.

Not verified: human listening, real audience retention/views for the unreleased Short 44, and Gemini's own critique (API unavailable). No upload was performed.
