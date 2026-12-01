# Rival Lines reference footage breakdown (2026-12-01)

## Candidate resolution

- **Penalties episode template:** `KRiP6lrk-gQ` "Penalties Are Ruining Football" (intrcpt). `C:\Users\user\Downloads\Penalties Are Ruining Football.mp4` was verified directly: **1147.593 s**, **1280×720**, **60 fps**, H.264/AAC, 225,356,957 bytes. Frame sheets and word-timed ASR confirm it is the intrcpt penalties video, **not** Senegal/Sunderland footage; the earlier identification was wrong.
- **Visual QA family:** five owner-fixed Football Made Simple videos (`N8PZt_9_adI`, `KC2Vgjw282s`, `Nx8h403Sj_s`, `oZaPKaIVIA0`, `Dki5tjN0rDE`) per `docs/longform/REFERENCES.md` and `config/longform-qa-standards.json:560-693`. Primary inspected: `N8PZt_9_adI` (683 s, downloaded and framed).
- SunnyV2 thumbnails inspected are Court & Spotlight references, not Rival Lines benchmarks.

**Inspection disclosure:** actual MP4s were downloaded; representative timestamped frames were extracted and visually inspected; audio was analysed with faster-whisper ASR and ffmpeg loudness measurement. **No human listening is claimed.**

## `KRiP6lrk-gQ` — first 30 s, timestamped

| Time | Footage / picture | Editing treatment | Narration purpose | Why it works |
|---|---|---|---|---|
| 0.00–0.25 | Empty dark-green grid, faint watermark | No title card; bare ground then first images fade in | — | Viewer gets no branding delay; first visual event is the question. |
| 0.25–2.0 | Two small clips appear side by side, labelled **A** and **B**: A = tap-in at back post, B = penalty | Split screen, each clip ~1.5–2 s, framed as rounded cards on the green ground; slow push-in | "Which of these chances do you think Gyokeres is more likely to score?" | The eye compares immediately; the question is understood before any statistics. |
| 2.0–8.0 | A and B alternate; A shows the ball arriving at an empty net, B the stationary ball and wall/keeper | Repeated A/B cuts, no full move shown — only the decisive moment; labels `tap in` and `penalty` arrive as spoken | "A tap-in at the back post into an empty net, or a penalty." | Each clip is the minimum proof of its type; no dead build-up. |
| 8.0–14.0 | A and B stay on screen with `or` centred between them | Centre label appears; clips hold ~2–3 s each | "The haters… will probably say neither, but statistically it's actually the penalty" | The contradiction is planted visually before the number lands. |
| 14.0–18.7 | Under A: **0.61 xG**; under B: **0.79 xG** | Numbers fade in under the corresponding clip; A dims slightly | "with a 79% chance of going in compared to just 61% for the tap in" | The statistic is attached to the exact picture it describes — not shown on a separate slide. |
| 18.7–22.0 | A fades out; B penalty clip holds larger with 0.79 xG | Single-clip emphasis after the comparison | "And this is a problem." | Visual focus narrows to the surprising answer. |
| 22.0–30.3 | Full-screen dark-green data card, Premier League lion, **83 great chances**, animated ring, **77.78 xG** | Hard cut from footage to a counted data card; one figure builds at a time | "83 out of 10,189 shots had an expected goals of 0.78 or higher. 77% were scored." | Footage earned the statistic; the statistic generalises the incident. |

### Editing laws observed in the first 30 s

1. First real match clip appears by **~0.25 s**. No title card, logo animation or presenter.
2. Only the **decisive moment** of each incident is shown; the full attacking move is not played.
3. Clips are **1.5–3 s**; A/B alternation makes comparison the editing rhythm.
4. Text is **attached to footage** (`tap in`, `penalty`, xG values) rather than delivered as a separate caption card.
5. Transition to pure data happens only **after** the viewer has seen both pieces of evidence.
6. Multiple camera viewpoints are used as *different evidence* (wide empty-net angle vs behind-penalty angle), not as decorative coverage.

## Broader reference structure (`KRiP6lrk-gQ`, sampled)

| Time | Picture | Treatment / purpose |
|---|---|---|
| 0:41–1:00 | Live match incident (Brighton/Fulham-type action), then freeze | "This just seems off" — returns to real footage after the data card. |
| 1:05–1:25 | International-final controversy, player appeals | Human consequence of the statistic; not explained with a diagram. |
| 1:35–1:50 | Fulham 2–2 Liverpool, player close-ups, then a **pitch diagram with 0.15 xG** | Footage establishes the incident; a simple diagram isolates the chance quality. |
| 2:35–3:20 | Historical archive / William McCrum, then a line graph of penalties awarded and scored over time | History and trend evidence; graph returns immediately to the claim. |
| 5:00–7:30 | Player statistics (Kane/Palmer), club badges, goal-scatter graphics | Data becomes the main picture; real clips punctuate claims. |
| 9:30–12:00 | Brentford case, match footage, then result/stat cards | Case study: footage → consequence → numbers. |
| 13:00–17:00 | Counterfactual, VAR freeze-frames, scatter plots | Analytical layer: freeze/review isolates one detail, then returns to footage. |
| 17:51–19:07 | Closing argument over match footage and dark cards | Verdict is spoken over remembered action, not a static end card. |

## `N8PZt_9_adI` (Football Made Simple) — first 30 s

| Time | Picture | Treatment / purpose |
|---|---|---|
| 0.0–0.5 | Black frame, giant white **1**, then **168** | Cold-open number, not a title card. |
| 0.5–2.5 | Real Barcelona match clip under the number | Real incident imagery arrives immediately. |
| 2.5–6.0 | Scorecards **0–5** and **7–2** with club crests | The result is the hook; numeric stakes replace narration. |
| 6.0–10.0 | Player corridor shots, news-article screenshots | Evidence that the result was discussed; real people, not stock art. |
| 10.0–22.0 | Player reactions, celebration, match action with purple grade | Emotional payoff shown before explanation. |
| 22.0–28.0 | More real match action | Sustains the "watch the football" contract. |
| 28.0–30.0 | Dark tactical pitch diagram with coloured dots, "Coming up…" | Only now does analysis appear — signposted by the preceding footage. |

**Combined lesson:** open with a *real image and a number*, show the decisive moment only, let text label what is on screen, then switch to a diagram to explain what the viewer just saw. Real footage returns throughout; the diagram never replaces the evidence for long.
