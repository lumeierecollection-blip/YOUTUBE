# Dossier B — AI Tested (reference: AI Search)

Evidence class: **FRAMES + OCR + AUDIO-MEASURED + META**, 5 videos. Not watched or heard. See `../EVIDENCE-REGISTER.md`.
Sources: `docs/longform/research/phase3/VIDEO-RECORDS.md`, `docs/longform/analysis/{1Aqhg0FVm-w,h5zkzon0gM4,cUeZMUGCxrw,tDWtcyeNNew,EfyQOAJjx1A}.md`, `docs/longform/CHANNEL-VISUAL-GRAMMAR.md`.

## Videos
1Aqhg0FVm-w "Deepseek strikes again" 27:21 · h5zkzon0gM4 "AI is reverse engineering everything" 14:29 · cUeZMUGCxrw "new top local AI image generator" 21:55 · tDWtcyeNNew "AI NEWS" 40:55 (86 % analysed) · EfyQOAJjx1A "AI NEWS" 43:05 (81 %).

## OBSERVED
- Screens and documents are 33–77 % of sampled frames (FRAMES).
- Cut rate 5–9 per minute, median gap 2–5 s (frame/scene analysis).
- Pace about 180 wpm; loudness about −16 to −20 LUFS (AUDIO-MEASURED).
- The overlay pill label is the only text system.
- `h5zkzon0gM4`: demo-first opening, an explainer diagram afterwards, 11 chapters in the description, a sponsor (Runway), GitHub resources listed (META).

## Critical caveat
These references are **news/roundup and tool-showcase** videos. They show tools; they do not show a controlled test. The reference therefore teaches us pacing, screen-led visuals and chaptering — **not methodology**. Methodology comes from our own data.

## Our own evidence (not the reference's)
- `data/ai-tested/DIAGNOSIS-2026-11-29.md`: our own "can you trust AI" Shorts got 535–1,627 views versus 39–260 for news explainers. Recommended lane: same question, many tries, raw results, a challenge ending (our diagnosis, small sample, views only).
- Stored raw test data: `data/longform/ai-tested/` (`multiply-run1/2.json`, `gemini4-hydrogen-run1-4096tokens.json`, `trust/{links,expert,pushback,fabricated}.json`, `nvidia/*`), `data/ai-tested/tests/2026-11-29-groq.json` (10 runs per question with truth values).
- Harness: `scripts/ai-consistency-test.mjs`, workflow `ai-consistency-test.yml`.
- Episodes done: multiplication, trust, gemini4.
- Weakest point per `CHANNEL-VISUAL-GRAMMAR.md`: authentic screen share ≈ 6–12 % of our frames vs 33–81 % for the references.

## Config conflict (flagged, not edited)
`channels.json` ch-02 has `colors.accent #8B5CF6` and a "purple accent glows" visual spec. The mission rule is no purple; the bible forbids it for new work. The `autopilot_palette` is white. Owner approval needed to change config.

## Hypotheses
H1 a visible test harness (prompt, 10 attempts, tally) raises retention vs. a tool tour. H2 a pre-registered question ("we expect X; result Y") raises credibility. Unproven.
