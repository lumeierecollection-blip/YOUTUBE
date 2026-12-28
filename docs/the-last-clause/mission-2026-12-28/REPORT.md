# The Last Clause: planning report (mission 2026-12-28)

Planning only. Nothing was merged, uploaded, scheduled or deleted. One benchmark scene was rendered on GitHub Actions as the mission asks.
All documents: branch `seven/tlc-mission`, `docs/the-last-clause/mission-2026-12-28/` (this file, EDITORIAL-BIBLE, TOPIC-SLATE,
TITLE-SYSTEM, SCRIPT-SYSTEM, VISUAL-SYSTEM, AUDIO-SYSTEM, BENCHMARK, package-attention/).

## A. Repository audit
Branches examined: main, seven-channel/setup, seven/hf-library, seven/am-2026-12-28-hf, final/the-last-clause, bench/remotion-audit,
preview/court-and-spotlight-lastclause-motion-proof, batch/ten-videos-2026-12 (kit not present there), seven/script-writer-validation.
Named files: all nine `docs/the-last-clause/moon-reference/*` and `creative-system/MOTION-GRAPHICS-ARCHITECTURE.md`, both
`research/reference-library/the-last-clause/{long,shorts}/{FORMULA.md,packaging.json}` and `src/skills/script-writer/WORKFLOW.md` exist
on main and seven-channel/setup; `platform/seven/{README,SCRIPT-STANDARD,AUTOMATION-PLAN}.md` and `calendar.json` exist only on
seven-channel/setup and the branches cut from it.
| Route | Status |
|---|---|
| OpenFilm 0.5.7 + stills.html (produce.yml) | works; source of the rejected "boxes" look (#34) |
| Remotion 4.0.507 general engine | installed, unwired, camera clamped, 0/6 own approvals (#34, run 52041777625) |
| Remotion TLC motion kit | on the preview branch only; one 33.9 s landscape proof rendered (runs 47449175078, 47452566164), self-scored ~70, never productised |
| MOTION-GRAPHICS-ARCHITECTURE.md | design only; its components are "untested" by its own statement |
| HyperFrames approved TLC final | published (K5FMGdDERms) |
| HyperFrames shared JSON library | working: run 52189367648 (6 plans pass QC; TLC re-render SSIM 0.957); used for today's TLC Short, run 52197128636 |
| New benchmark (this mission) | run 52201537614, 13.1 s landscape, all required elements present, ~65/100, not production-ready |
HyperFrames is the composition layer AND the renderer (HTML+GSAP compiled by build.py, rendered by the CLI); orchestration is the
workflows (#44). Remotion and HyperFrames do not need to work together: Remotion's useful part is its TLC motion design, which ports to
GSAP.

## B. Editorial bible (EDITORIAL-BIBLE.md)
Promise: explain the hidden machinery behind everyday life and what the evidence does and does not show. Territories: platforms and
attention, money in modern life, corporate/institutional power, society and behaviour, media and persuasion. Moon findings used
(measured/observed in the existing study): verdict titles with a named subject do best and digits worst; document highlight and one
state-changing diagram are the reusable devices; 5-9 s opening cut rhythm in 2026; -17 to -20 LUFS masters. Not replicated: Moon
wording, titles ("Tried To Warn You"), thumbnails, footage, music; its reliance on third-party clips and faces; anything about its
audio (never listened to).

## C. Topic slate (TOPIC-SLATE.md)
12 candidates scored on the ten criteria. First five, in order: 1 How Your Attention Became a Business (46/50, package complete);
2 How Outrage Became a Business Model; 3 Why Nothing Online Is Really Free; 4 Why Everything Became a Subscription; 5 Why Modern Work
Became a Performance. Held: Loneliness Economy (needs causal care), Dubai (highest legal/factual risk, closest to a Moon video).
Each has argument, takeaway, evidence read vs needed, why now, failure mode and Shorts spin-offs.

## D. Title system (TITLE-SYSTEM.md, package-attention/TITLES.md)
Named subject/system + what it does + consequence, ≤ 7 words, no digits, every word provable. ≥ 5 long-form and ≥ 10 Shorts options per
topic, scored on clarity/curiosity/specificity/evidence. Recommended: "How Your Attention Became a Business"; Shorts "Your Attention
Has a Business Model" and "Why Your Feed Keeps Showing You Anger". Thumbnail: one authentic phone-glow photo, ≤ 3 words, red accent.

## E. Script system (SCRIPT-SYSTEM.md)
Long-form 6-10 min: claim → context → mechanism → evidence → escalation → counterweight → verdict, chapter cards, no CTA. Shorts 25-32 s
(hard 35.0), claim naming the target first, 4-6 beats, sting ending. Continuity per SCRIPT-STANDARD.md. Every sentence maps to a fetched,
dated source; [NEEDS SOURCE] blocks voicing. The attention package has a 12-source evidence register (filings, company posts,
peer-reviewed studies, including a real counterweight: Guess et al. 2023), a ~6.5 min long-form draft with 2 marked gaps, and two Shorts.

## F. Visual production system (VISUAL-SYSTEM.md)
One route: HyperFrames shared library, TLC theme, portrait and landscape. Remotion kit techniques ported as GSAP scene types; no second
renderer. Scene-plan schema extended with layers, camera, events, transitions, sound, claims, rights. New TLC types: layered_photo,
iris_to_node, flow_diagram, doc_rise, counter (benchmarked), and 12 more listed. Vox-style grammar rules written. Long-form renders
chunked per chapter on Actions, sealed, private upload.
Benchmark (BENCHMARK.md): run 52201537614, sealed at `seven-data:tlc-benchmark/52201537614/`. Works: word-synced diagram, highlight,
counter, iris match cut. Defects: the iris loses the subject (YOU circle shows an empty table), weak auto-picked photo, invisible
backplate parallax, right-edge clipping after the pull-out, small opening type. ~65/100.

## G. Audio production system (AUDIO-SYSTEM.md, package-attention/AUDIO-PLAN.md)
22-emotion taxonomy with genres, instrumentation, tempo, intensity, texture and fit; topic → progression examples; per-scene audio
fields; stems (voice dominant, music ducked, SFX only on visible events, designed silence); mixer -18 LUFS, TP ≤ -1.5. Music: YouTube
Audio Library only, chosen by the owner in Studio; the planner could not open the library (sign-in), so no track is named; catalogue
rows and an approval gate are specified. Benchmark used a generated placeholder bed and generated SFX.

## H. GitHub implementation plan
New: #47 parent plan; #48 editorial bible (1); #49 topic pipeline (2); #50 writing (3); #51 Remotion/HyperFrames reconciliation (4);
#52 asset pipeline (6); #53 emotional taxonomy (7); #54 Audio Library catalogue and approval (8); #55 script-to-scene audio (9);
#56 first documentary pilot (12). Updated by comment rather than duplicated: #43 (item 5, library extension + benchmark fixes),
#44 (item 10, Actions rendering and QC), #36 (item 11, benchmark evidence), #40 (review input), #46 (pilot moved to #56).
Order: #48 → #49 → #50; #40 → #51 → #43 + #52; #53 → #54 → #55; all → #56. No implementation of the full system was performed.

## Needs the owner
- Approve the editorial bible and the first-five slate (or reorder).
- Confirm the one-route decision (HyperFrames; Remotion as design source only), and the Remotion licence question becomes moot for TLC.
- Pick music in YouTube Studio's Audio Library when the catalogue (#54) is ready; listen to the benchmark audio.
- Decide whether TLC's twice-weekly long-form slot (Tue and Sat, 22:00 SAST) starts before the pilot (#56) reaches 85/100.
