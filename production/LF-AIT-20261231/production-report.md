# LF-AIT-20261231 production report

**Film:** "Nvidia Is Now the Bank of AI" (AI Tested, long form). 647.3 s (10:47), 1920x1080, 30 fps. Nothing was uploaded to YouTube.

**Central question:** when the seller is also investor, guarantor and supplier, how much AI demand is real?

## Pipeline
Shared long-form workflow (`longform/shared`) called from `.github/workflows/lf-ai-tested.yml`. All rendering, TTS and media fetching ran on GitHub Actions.
Picture code: `scene/`; pictures pinned in `assets-pinned.json` and fetched by `fetch.py`; licences in `asset-manifest.json`.
Narration: Gemini TTS "Iapetus", 19 paragraphs, all synthesised once and cached. Music: two Kevin MacLeod beds (CC BY 3.0). Effects synthesised.

## Checks done
- Technical QA of the shared pipeline: all gates pass (see the run's review artifact, `qa.json`).
- Contact sheets and sample frames looked at by the producing agent. This is **not** an independent creative review.
- Overlap: no earlier AI Tested Short covers Nvidia financing. The earlier long-form episode on `lfr/ai-tested-ai-bubble` has one slide on the Nvidia/OpenAI loop.
- Audio: **UNVERIFIED**, nobody has listened (see `audio-review.md`).

## Weak points
- Nvidia 10-Q figures ($118B guarantees, $114B investments, $20B commitments, receivables, class action) rest on 24/7 Wall St. and Yahoo Finance reporting: the SEC copy could not be fetched.
- Anthropic S-1 figures come from a sec-api.io analysis of which only the first part was read.
- OpenAI cash burn, revenue and compute figures are The Information's reporting relayed by Investing.com; labelled "not audited" on screen.
- No photograph of the Ohio site or of its construction: illustrative data-hall and cabling photos are used and labelled as such.
- A few photographs repeat (Huang, Altman, Amodei, one Nvidia system). Several boards are type and charts on a paper grid with modest visual depth.
- Numbers count up on screen, so a frame paused within the first 1.7 s of a chart shows an unfinished value.
- Source-document text is small outside the highlighted line.
- Nvidia's November 2026 leadership change (resignation and reinstatement of its chief executive, as reported) is left out. Speakers are given the titles they held when quoted.

## Needs the owner's approval
1. Listen to the audio.
2. Independent creative review.
3. Title, thumbnail (real person's likeness with a claim) and any publishing decision.
4. Description must carry the music and photograph attributions from `asset-manifest.json`.
