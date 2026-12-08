# The Last Clause: style guide

Date 2026-12-04. This describes what the ten preview videos actually do. It is derived from the reference study (`research/REFERENCE-STUDY.md`) and from the compositions in the repository, not from an idealised design.

## Niche and promise

The fine print behind sports, music, social media and the creator economy, told from court opinions, agency releases and company filings. The promise to the viewer: the document is on screen, the line that matters is highlighted, and the status of every claim (finding, official statement, allegation) is labelled.

## Palette (config only, SCR-13)

All colour lives in `config/longform-v2.json` under `court-and-spotlight`: background `#07080A`, secondary `#15181D`, marker `#FFE14D`, accent `#C8102E`, date `#FF5C7A`, speaker `#FFE14D`. Brand colours reach the Shorts composition as props read from that file. The composition itself holds only neutral ink, dim and paper tones and the four semantic status-chip colours (finding green, official blue, allegation red, fact grey) in one `theme`/`STATUS` block in `lastclause.jsx`; that is a limit on SCR-13, recorded here, not hidden.

## Type

Roboto Condensed for payoff numbers and headlines, Inter 700 for pull-quotes and ledger text, JetBrains Mono for kickers, status chips and source lines. Typeset quotation and ledger text on a Short is 36 px or larger (labels and source lines are smaller); page crops are always paired with a typeset pull-quote of the highlighted words because a scaled page is not legible on a phone.

## Shorts (1080 x 1920, 30 fps)

1. Frame one states the number and what it attaches to, with a status chip and a source line. No logo, no greeting.
2. Each scene is one of four kinds: `hook`, `page` (a real captured page with highlights plus a verbatim call-out), `card` (a typeset excerpt of fetched text with highlights, used where the host blocked capture), `close` (a ledger that keeps findings, official statements and allegations apart).
3. Every on-screen quotation must appear verbatim in a claim excerpt. The preview module refuses to render otherwise.
4. The last scene states the limit: not final, not law yet, allegation not a finding.
5. Captions run at y 1470, one phrase at a time, active word brighter.

## Long-form (1920 x 1080)

Cold open states the ruling or figure and the source. Real document pages are collaged over a dark field, with the claim words highlighted in marker yellow. Each beat carries a source bug. Beats that depend on an unread document say so in the narration. Music bed is a history-documentary bed at minus 20 dB relative, ducked under voice.

## Titles and thumbnails

Title carries a proper noun and a figure or holding. No accusation over a real person's face. A thumbnail shows a document crop with the key phrase highlighted, not a portrait. Allegations are worded as allegations in the title.

## What is deliberately not done

No stock footage, no news-broadcast clips, no generated people, no invented figures, no text-only screens in the long-form (the typeset cards in three Shorts are a recorded limitation, see `MASTER-REPORT.md`).
