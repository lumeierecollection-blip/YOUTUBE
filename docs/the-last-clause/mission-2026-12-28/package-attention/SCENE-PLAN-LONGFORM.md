# Long-form scene-by-scene animation plan (1920x1080, 30 fps)

Scene types refer to the TLC documentary vocabulary in ../VISUAL-SYSTEM.md (existing HF library types marked [exists]; new types
marked [new], tested in the benchmark where noted). Every scene names its claim IDs, its assets (ASSET-REGISTER.md) and its sound
(AUDIO-PLAN.md). No two adjacent scenes share the same set of scene types. "Word:" = anchor on the narration's word boundary.

| # | Narration (section) | Visual concept | Types | Camera / motion | Evidence / assets | Transition out |
|---|---|---|---|---|---|---|
| 1 | "Right now, two of the biggest companies..." (1) | A real photo of a person on a phone; feed light on the face | layered_photo [new, benchmarked] | slow push 1.00-1.16, background plate parallax 0.3x | A1 (Commons, licence re-read) | iris collapses the photo to a node |
| 2 | "In 2024, Meta made $160 billion..." (1) | Number counts on "billion"; small source chip | counter [new, benchmarked] + kinetic_headline [exists] | counter ease-out, slight scale bump on landing | S4 | number slides up as filing card rises |
| 3 | "Its own annual report says substantially all..." (1) | 10-K line typeset on paper, highlight sweeps with voice | doc_rise [new, benchmarked] → document [exists] when a page capture is used | camera push into the highlighted line | S2, A2 (10-K page capture, public filing) | page turn |
| 4 | "The product you scroll is free. The business is enormous." (1) | Split screen: free app icon vs revenue stack | split_compare [new] | left/right slide-in, divider wipes | S2, S4 | divider becomes the timeline spine |
| 5 | "This video is about the machine in between..." (1) | Ghosted five-node loop appears, unlit (the chapter map) | flow_diagram [new, benchmarked] | pull-out to show whole loop | none (structure) | chapter card |
| 6 | Chapter 1 card "Attention was always the scarce part" | Chapter card | chapter_card [new] | type-on, hold 1.2 s | none | wipe |
| 7 | "In 1971... Herbert Simon..." (2) | Typeset quote on paper with ink underline; year reel | doc_rise + year_reel [exists in evidence_timeline] | year reel spins 2024→1971 | S1, A3 (scan page as citation, typeset only) | ink line extends into a timeline |
| 8 | "Newspapers and television already sold..." (2) | Timeline: print → TV → phone; each era an icon card | evidence_timeline [exists] with icon cards | horizontal camera track along spine | drawn icons (original SVG) | phone icon fills frame |
| 9 | "A phone can. Every tap..." (2) | Phone UI exploded into layers (feed, like, timer, ad) | exploded_ui [new] | z-depth parallax, layers separate | original drawn UI (no real app screenshots unless licensed) | layers collapse into node 1 |
| 10 | Chapter 2 card "How a minute becomes revenue" | | chapter_card | | | |
| 11 | "First, you open the app... ranked" (3) | Funnel: many cards → few shown | multiply [new] (from Remotion kit idea) | grid of cards, most fall away | [NEEDS SOURCE] ranking page | survivor card becomes node |
| 12 | "Second, you engage..." (3) | Node ENGAGEMENT lights; events tick into a counter of interactions (illustrative, labelled) | flow_diagram + labelled illustrative chip | pulses along connector | S3 | camera pans right |
| 13 | "Third... ad impressions +11%, price +10%" (3) | Two bars grow with their sourced percentages | chart bars [exists in AIT theme; port to TLC] | bars grow on words "eleven", "ten" | S6 | bars slide into node AD SPACE |
| 14 | "Fourth, advertisers pay..." (3) | Auction diagram: three bidders, one slot | auction_diagram [new] | bids rise, winner lights | [NEEDS SOURCE] auction help page | winner's coin flows to REVENUE |
| 15 | "And fifth... the loop starts again" (3) | Full loop lights in sequence and closes into a circle | flow_diagram loop mode [new] | camera orbits loop centre | S2-S6 | loop shrinks to the corner |
| 16 | "Google runs a version..." (3) | Stacked bar: Search / YouTube / Network for Q4 2024 | chart stacked [new] | segments build left to right | S7 | wipe |
| 17 | Chapter 3 card "What the companies decided to measure" | | chapter_card | | | |
| 18 | "In 2012, YouTube explained..." (4) | Blog quote typeset; "views" struck through, "watch time" written in | doc_rise + strike/ink [exists: ink] | push into quote | S8 | quote card turns to 2018 |
| 19 | "In January 2018, Facebook announced..." (4) | Second quote card, highlight on "meaningful interactions" | doc_rise | side-by-side with 2012 card | S9 | both cards slide back; "what a system counts" kinetic line |
| 20 | Chapter 4 card "What engagement ranking amplifies" | | chapter_card | | | |
| 21 | "In 2023, researchers recruited 806..." (5) | Two feeds side by side: ranked vs time-ordered; emotion meters | split_compare + bars | meters fill; anger bar highest | S10 | asked-people card |
| 22 | "...did not prefer the political posts" (5) | Preference vote: two stacks, the algorithm's stack lower | chart bars | | S10 | |
| 23 | "Twitter's own researchers..." (5) | Seven country flags (drawn) with amplification arrows, not numbers | map/grid [new] | arrows grow; note "varies by country" | S11 | fade to ground |
| 24 | Chapter 5 card "What the evidence does not show" | | chapter_card | | | |
| 25 | "In 2020, researchers working with Meta..." (6) | Three dials: time spent (down), content mix (changed), polarization (flat) | dials [new] | needles move; third stays | S12 | dials shrink |
| 26 | "So two things are true at once" (6) | Scale/balance diagram | balance [new] | tilts then settles level | S10, S12 | |
| 27 | Verdict (7) | The full loop returns; the YOU node is the photo from scene 1 | flow_diagram + layered_photo | slow pull-out to whole system, then push back into the face | S2, S4, S7, S10 | end hold, no CTA card |

Density rule: a visible state change at least every 3-6 s; no scene over 12 s without a change; no full-frame text card except chapter
cards (≤1.5 s). Captions: 2-3 word captions with one keyword, as in the approved TLC Short.
