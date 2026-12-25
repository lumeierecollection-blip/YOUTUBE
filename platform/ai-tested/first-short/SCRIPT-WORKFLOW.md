# AI Tested script workflow (upgrade, 25 Dec 2026)

How an AI Tested Short is written from now on. Built from the owner's brief, the channel's own results and the
`Jakeschincariol/youtube-agent-skill` skills (MIT, commit `a2feb2104981a375ffd4f87ee04f4f5344ac43c6`, the same commit
`platform/script-engine/SKILLS.md` pins). What was read in that repository: `yt-script` (SKILL.md, hooks.json, hookscore.py),
`yt-package` (SKILL.md, title.py), `yt-retention` (SKILL.md, retention.py), `yt-shorts` (SKILL.md). The brief names a
`yt-research` skill: the repository has none at that commit (its skills are yt-audit, yt-chapters, yt-comment, yt-edit,
yt-package, yt-plan, yt-retention, yt-script, yt-seo, yt-shorts, yt-viral).

## 1. Topic: a test we can run, not an announcement

- Source of topics: our own tests (`docs/batch-2026-12/TOPIC-BRIEFS.md`, "own tests only, not news"). Reason:
  `data/ai-tested/DIAGNOSIS-2026-11-29.md` measured own tests at 5 to 40 times the views of news explainers, and the 25 Dec
  daily-run analytics showed incident Shorts with a number watched 83 to 97 %, an abstract one 52 %.
- A topic qualifies only if the tool can be run in GitHub Actions and recorded. If it cannot be accessed, pick another topic.
- The question is chosen from the data after the run (the widest gap between models), never before.
- Every wrong answer is read in full before a video calls it wrong (a cut-off reply, a network failure or a reply that
  corrected itself is not a wrong answer).

## 2. Hooks: five, scored, then filtered by the channel's rules

- Write five hooks on different formulas from `hooks.json`. Write numbers as digits in the hook file so `hookscore.py`
  can see them (its specificity test only counts digits); the spoken script uses words.
- Run `hookscore.py` (the real script, in Actions) and keep its panel.
- Then apply AI Tested's rules, which outrank the score:
  1. The measured result is stated in the first two sentences (real number in the first second).
  2. No stake or cost the data does not show. 3. No "why" the test cannot answer. 4. No claim we did not measure.
- Keep the highest-scoring hook that passes all four. The skill's own docstring says a high score is not a promise;
  it separates bad hooks from real ones, not hits from misses.

## 3. Script: input, process, output, result, verdict

- Speech starts at once (tight TTS mode trims the lead to 0.05 s). No greeting, no channel intro.
- Beat order: hook with the result; the exact input (the prompt, on screen as sent); the process (where and how many
  times it was run, shown in the real recording); the output (the answers, on screen); the comparison or a second run
  that shows it was not a one-off; a verdict or caveat that adds nothing new.
- Every beat names what is ON SCREEN (`yt-script` rule) and every on-screen item is real: our recording, our result file,
  cards drawn from that file by a script, never typed by hand.
- Maximum 30 s (`config/channel-registry.json`); about 80 words at the channel voice (en-US-AndrewNeural, +12 %).
- No forced follow line. The last line is the verdict.

## 4. Packaging

- Ten titles through `yt-package/title.py`; keep two. Thumbnail text three words at most, different from the title.

## 5. Retention

- `yt-retention/retention.py` needs a YouTube Studio audience-retention export. None is available to this repository
  (and it is public, so analytics are not committed). Not run. After a Short is public, export its retention CSV and run
  `retention.py retention.csv --transcript <vtt>`; fix the single biggest leak first, as the skill says.

## Not adopted from the skill, on purpose

- `voice.md` (channel voice comes from the registry), the 150 wpm estimate (we measure the real voice), invented
  results of any kind, "subscribe" asks.
