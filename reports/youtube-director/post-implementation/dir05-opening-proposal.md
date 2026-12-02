# DIR-05 opening rewrites: proposal for owner approval

Status: PROPOSAL ONLY. Neither script has been edited. `platform/longform/v2/episodes/rival-lines-home-advantage.mjs` and `platform/longform/v2/episodes/hidden-past-kaliningrad.mjs` are unchanged on `impl/three-channel-director`.

DIR-05 (`scripts/gate-opening.mjs`, CHECK-REGISTER.md section 3.22) requires the first sentence of the script to contain a content word of the video's own title, so a figure or a place never opens with no subject beside it. Both proposed first sentences below were run through `checkOpeningNamesSubject` (not committed anywhere) and pass. Nothing here adds a fact that is not already in the current script of the same episode.

## 1. rival-lines-home-advantage (beat H01)

Title: "Why Do Home Teams Win So Much?"

Current opening, verbatim:
> Forty-five point six percent. That is how often the home team won, across all twelve thousand seven hundred and four Premier League matches since the nineteen ninety-three, ninety-four season. The away team won twenty-eight point eight.

Why it fails DIR-05: the first sentence is only "Forty-five point six percent." None of the title's content words (home, team, win) is in it, so the viewer hears a bare number with no subject. It is also the sentence the published video lost to D1, so the DIR-05 failure and the D1 defect sit on the same opening.

Proposed replacement:
> Home teams have won forty-five point six percent of Premier League matches. That is across all twelve thousand seven hundred and four of them since the nineteen ninety-three, ninety-four season. The away team won twenty-eight point eight.

Gate result for the new first sentence: pass (found "home", "team").

Effect:
- Hook: the number is no longer the very first sound. The viewer hears the subject (home teams) first and the figure about a second later, and the claim is complete in one sentence. The stat card keeps the figure on screen. The cold-open number is traded for a self-explaining one. I judge that a net gain for a first-time viewer, but it is a taste call, which is why it is yours to approve.
- Factual meaning: unchanged. 45.6% home wins, 12,704 matches, 1993/94 onward, 28.8% away wins. DIR-06 still passes because the narration still says forty-five point six and twenty-eight point eight.
- Pacing: about the same length (a few words fewer). The figure is spoken a little later than before, which brings it closer to the card, which settles on 45.6% at frame 55 (1.83 s). Exact timing needs the new voice take; I have not measured it.
- Narrative style: the old line was a cold, number-first opening in the Football Made Simple manner. The new line is still a one-fact opening but states its subject first. The sentences after it are untouched, so H02's "Same league. Same rules." still lands directly after the away-win figure.

An alternative that keeps the number first, such as "Forty-five point six percent of home matches", is wrong: the figure is a share of all matches, not of home matches. I recommend against it.

## 2. hidden-past-kaliningrad (beat K01)

Title: "How Russia Ended Up Owning a Piece of Germany"

Current opening, verbatim (55 words):
> On the border between Poland and Lithuania there is a sparsely populated stretch of land that NATO treats as one of its most vulnerable points. It is called the Suwałki Gap. It sits on the shortest route between Belarus and a piece of Russia that is not connected to the rest of Russia at all.

Why it fails DIR-05: the first sentence names Poland, Lithuania and NATO but none of the title's content words (russia, end, own, piece, germany). The subject, a piece of Russia, only appears in the third sentence.

Proposed replacement: one new first sentence built from a claim the script already makes in its third sentence, followed by the original sentences:
> Russia owns a piece of land that is not connected to the rest of Russia at all. On the border between Poland and Lithuania there is a sparsely populated stretch of land that NATO treats as one of its most vulnerable points. It is called the Suwałki Gap. It sits on the shortest route between Belarus and that piece of Russia.

The only edit to the original sentences is "a piece of Russia that is not connected to the rest of Russia at all" becoming "that piece of Russia", because the first sentence now introduces it. K02 ("That piece of Russia is Kaliningrad Oblast ...") still follows without change.

Gate result for the new first sentence: pass (found "russia", "own", "piece").

Effect:
- Hook: the opening now states the paradox the title promises (Russia owns a piece of land cut off from Russia) in the first sentence instead of the third. The Suwałki Gap material stays, now as the reason that land matters. It loses the slow geographic build-up, which some viewers may prefer, so this is a judgement call.
- Factual meaning: unchanged. Every claim is already in the current K01: the land is not connected to the rest of Russia, the Suwałki Gap is sparsely populated and treated by NATO as vulnerable, and it lies on the shortest route between Belarus and the exclave. "Owns" is the title's own word. No claim about Germany or the history is added; that stays in K02 onward.
- Pacing: 14 words longer (69 against 55), which is a few seconds at the channel's pace. Everything after it moves later; later beats are not retimed by hand because the render computes timings from the voiceover.
- Narrative style: still the Hidden Past manner of place first, reveal second, except that the reveal now comes first. If you prefer the original order, the only other DIR-05-safe option is to change the title, which I do not propose because the title is identity.

## What I need from you

For each episode: approve the replacement as written, give a different sentence, or tell me to leave the script alone and accept the red DIR-05 step. Until then both scripts stay as they are and the Opening gate step stays red for them. That is the gate working as designed.
