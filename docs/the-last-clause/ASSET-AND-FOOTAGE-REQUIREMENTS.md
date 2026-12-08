# The Last Clause: asset and footage requirements for the ten rebuilt videos

Status: requirements only. No clip listed here has been fetched or looked at, so none is cleared. A clip is cleared only after it has been downloaded, opened and checked against its beat, and its licence has been read from the source page on the day of use. This document replaces nothing in `ASSET-LICENCE-REGISTER.md`, which covers the earlier document-only preview package; it adds the moving footage the Production Reset requires.

## 1. Rules applied

- Real footage stays footage. No still, screenshot or illustration stands in for a clip. Where a clip cannot be sourced legally, the beat is redesigned as an original graphic and the substitution is written in this document.
- Footage is stock and says so on screen ("ILLUSTRATIVE FOOTAGE, NOT THE EVENT" or "NOT THE PARTIES"). It is never presented as Kalshi, Live Nation, StubHub, Match, OkCupid, Amazon, any court, any judge, any official, or any person involved.
- No footage of a recognisable named person, a logo, a trademarked interface or a named venue is used as if it were that person or place.
- Documents are captured from the primary source where the source allows it. The Federal Trade Commission's site refused headless capture and that was not bypassed, so FTC material is typeset text from the fetched release and is labelled as typeset (see the register).
- Colour comes from `config/longform-v2.json`. The one known exception is the STATUS chip green, hardcoded in `court.jsx`.

## 2. Footage clips

All clips come through `platform/longform/v2/fetch-footage.mjs` (Pixabay, 1280 by 720, up to 9 s, written to `lf2/footage/<id>.mp4` with a manifest). The licence is stated by that script as the Pixabay Content License; the licence page has not been re-read in this step and must be re-read before any release. Pixabay's licence does not make a clip safe to present as a real event, which is why every use carries the illustrative chip.

| Clip id | Query | Used in | Beat it matches | Match risk |
|---|---|---|---|---|
| tl-stadium | stadium crowd | LONGFORM-01 K01, SHORT-01 hook, SHORT-05 hook | "sports contracts" opening | Generic crowd, not an event. Chip required. |
| tl-courthouse | courthouse | LONGFORM-01 K04 | "Ohio's and Tennessee's regulators ... enforcement" | Not Ohio or Tennessee. Chip required. |
| tl-gavel | judge gavel | LONGFORM-01 K04 | "Kalshi sued both" | Not any judge. Chip required. |
| tl-phone | smartphone app | LONGFORM-01 K04 | "arguing ... swaps on these exchanges" | The app on the phone must not be a readable brand. Check the first frame. |
| tl-justice | supreme court building | LONGFORM-01 K04 | "the Ohio district court denied" | Must not be shown as a specific court. Chip required. |
| tl-books | law books library | LONGFORM-01 K04 | "The Tennessee court granted it" | Generic. Chip required. |
| ln-crowd | concert crowd | LONGFORM-02 L01, SHORT-02 hook | "major concert venues" | Not any Live Nation venue. Chip required. |
| mg-phone | dating app smartphone | LONGFORM-04 M01 (optional) | "a dating site promised" | Must not show a readable brand or a real person's profile. If any frame does, drop the clip and use the grey-tile graphic. |
| ncaa-stadium | college football stadium | SHORT-03 hook | "college athlete pay" | May show a team's colours or logo. Reject any clip with a readable mark. |

Beats with no footage and why: LONGFORM-03 (the two FTC cases) and LONGFORM-05 (the Amazon order) have no footage because every real-world picture of a ticket exchange, a ticket broker, an Amazon interface or an Amazon employee would either show a brand or imply a real party. They run as documents and original graphics; this differs from Moon's footage balance and is recorded in the compliance matrix rather than hidden.

## 3. Documents (already captured)

Page images under `src/skills/remotion-render/public/lf2/court-and-spotlight/tlc/`: the Sixth Circuit opinion (pages 3, 8, 9, 16), the Department of Justice term sheet (pages 1, 2, 3, 5, 8), the New York Attorney General release (page 1) and the Live Nation quarterly filing (page 32). Licence basis and open items are in `ASSET-LICENCE-REGISTER.md`. Open items carried forward: the New York reuse terms, the quarterly filing's fair-use position, the College Sports Commission fair-use judgement.

Not capturable: the FTC releases (StubHub, Elite Events, Amazon, Match, OkCupid). They are shown as typeset extracts of the fetched text with an on-screen note.

## 4. Original graphics to draw

- The button graphic for LONGFORM-05 (a flat, unbranded rounded button; captioned as an illustration, never a screenshot).
- The grey tile field for SHORT-04 and LONGFORM-04 M09 (abstract tiles, labelled as an illustration of scale, not user photos).
- Node, edge, ruled timeline and ledger elements: already in `world.jsx` and `court.jsx`.

## 5. Audio

Unchanged from `ASSET-LICENCE-REGISTER.md`: Gemini TTS narration (disclosure is the owner's decision), the synthesised Shorts bed, and the long-form bed `MUSIC_HISTORY_DOC` (CC BY 3.0, creator credit required in the description). Sound effects must come from `config/longform-audio-library.json` entries that carry a verified licence. No audio has been listened to in this work.

## 6. Extensions the assets depend on

E1 (tone per highlight on `source`), E2 (tag rail on `source`), E3 (COUNT), E4 (portrait `world`, `chapter`, `reel`). None exists. Definitions in `visual-plans/README-MOTION-VOCABULARY.md`.
