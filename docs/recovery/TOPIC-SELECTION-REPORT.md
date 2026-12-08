# Topic selection report, recovery batch, 7 December 2026

This report records why each topic was chosen for the recovery batch, what was rejected, and what each topic still needs from a person. Nothing here was uploaded or scheduled. All work is on branches named `lfr/*-rec` and `lfr/rival-lines-pl-*-rec`. Nothing was merged to main.

The guiding rule from the brief was to keep what worked: the new videos use the renderer of the last uploaded video of each channel, with new topics, a sharper opening, per-video thumbnails and plain titles.

## Hidden Past

Baseline renderer: last known good commit `edc568b4e` (Kaliningrad, run 43788599152, uploaded as `5Lq95IVXXnQ`), with Mount St. Helens at `9e076c865` as a second reference. Documentary maps, archive material and satellite imagery. No cartoon graphics.

Chosen topics, all about a place whose present status has a clear historical cause:

1. Chagos Islands (`lfr/hidden-past-chagos-rec`). A place where the current legal status is in the news and the history is poorly known.
2. Baikonur (`lfr/hidden-past-baikonur-rec`). Title "Why Russia Rents Its Spaceport From Kazakhstan". A rent arrangement that most viewers do not know about.
3. Svalbard (`lfr/hidden-past-svalbard-rec`). Title "The Norwegian Land That Needs No Visa". A treaty that gives the right to live and work there to people of many nations.

Why these: each has a one-sentence hook that is a fact, and each has a map-first visual treatment that fits the Hidden Past identity. The sources for each are listed in the SOURCES block of its spec. Some of those pages returned errors to the automatic fetcher, so every claim in them needs a person to confirm it against the cited page before any upload. Topics that needed archive footage with no documented licence were rejected.

Open items for a person: the treaty status wording in the Chagos script must be re-checked against current news before any upload, because that status can change; the narration needs one human listening pass (the speech check found "Chegos" in the automatic transcript of the first Chagos render, which may be a transcription error or a voice error); the first visual change in the Chagos render came at about ten seconds, later than the target of eight.

## Rival Lines

Baseline renderer: last known good commit `9eb557c5e` (Why Do Home Teams Win So Much, run 44597063629, uploaded as `2fpY-wOByro`). The `ix*` scenes: figure, bars, line, scatter, dots, card, clip, quote. Real CC-licensed photographs with credits on screen.

Licence rule that shaped the choice: the match-footage clips used in the baseline are undocumented, so none were reused. The three topics below need no footage at all. Every number is our own count of a free results dataset (football-data.co.uk, 12,704 Premier League matches over 33 seasons, downloaded 7 December 2026), computed by `data/longform/rival/pl-more-compute.py`.

1. Half-time comebacks (`lfr/rival-lines-pl-halftime-rec`). Teams that trail at half-time win 7.4 percent of the time: 510 comebacks in 6,931 trailing teams.
2. Do bookmakers know who will win (`lfr/rival-lines-pl-favourites-rec`). Bet365 prices turned into probabilities against what happened, 9,120 matches since 2002/03. The one outside fact, Leicester City's 5,000-1 title price, comes from Wikipedia and is marked as such on screen.
3. Do more shots win matches (`lfr/rival-lines-pl-shots-rec`). The team with more shots wins 50.2 percent of 9,419 matches with unequal shots. The video says plainly that the data holds shot counts, not shot quality.

Not used: the Leverkusen, Argentina–Saudi Arabia and Germany–Japan episodes that already exist after the baseline. They are built around match footage. The Germany–Japan clips have a CC BY basis on Wikimedia Commons, but the others were not checked, and this batch was kept to topics that need no footage. They remain available for a later batch once each clip has a documented licence.

Open items for a person: how favourites were found (shortest Bet365 price, margin removed by simple scaling) is one method of several, and the video says so; the timing of each stored price is unknown, and the video says so.

## AI Tested

Baseline: AI Tested has no public long-form video. Its private long-form `JYST2WRvpmw` maps to run 43797638433 (commit `fa9c560e1f88e4d6c90acf80585c0a75124e3940`) and is recorded as a precedent, not as an approved baseline.

Chosen topics (three own-test episodes that already exist in the repository after the baseline, each backed by a stored data file in `data/longform/ai-tested/`):

1. Consistency: the same question asked ten times of four models (`lfr/ai-tested-consistency-rec`).
2. Trust: five tests of whether an AI invents things (`lfr/ai-tested-trust-rec`).
3. Gemini 4 Hydrogen multiplication (`lfr/ai-tested-gemini4-rec`).

Each is a copy of the existing spec under a new name, so the original `lfr/ai-tested-*` branches were not moved.

Decision needed from the owner. A standing instruction says the AI Tested look is the locked pale-grid, 9:16 Short format, 25 to 40 seconds, with topics limited to AI tool and product launches. The brief for this batch asks for long-form videos. These three episodes use the light grid theme but are 16:9 and several minutes long, so they are a different format from the locked one. They were rendered as artifacts only. Whether AI Tested should have long-form at all is the owner's call; if not, these three should be dropped and replaced by Shorts in the locked template.

Rejected: Megaspeed numbers, Nvidia chip trail and AI bubble. They depend on secondary sources (Wikipedia summaries of press reports), and the hard rule requires claims to trace to fetched primary or clearly labelled sources.

## The Last Clause

The Last Clause renderer was never committed to Git and has no GitHub Actions run, so it cannot be recovered from the repository. The recovered identity cannot be matched exactly, and the brief forbids inventing a substitute. No Last Clause video was produced. To proceed, the owner needs to retrieve either the original session files that built the renderer or the already-published MP4s, so the identity can be rebuilt from real evidence. The Last Clause documents under `docs/the-last-clause/` are untracked planning material and were left alone.

## Cross-channel open items

- Every narration was synthesised, and nobody has listened to it. A human listening pass is required before any upload.
- The `tests` workflow fails on every `lfr/*` push built on the recovery tree. The cause is `.github/workflows/new-model-test.yml` naming `gemini-4-hydrogen`, which is missing from `config/model-registry.json`. This does not affect renders and was left unfixed because it sits outside the brief.
- The baseline renderer has long near-static stretches, a pace of about 143 words per minute in Hidden Past, no music bed and very small credit text. These were noted, not changed, because the brief says to keep what worked.
