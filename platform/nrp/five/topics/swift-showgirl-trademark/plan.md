# Production plan: Taylor Swift vs. the Other Showgirl: A Second Lawsuit

Composition `Showgirl` (remotion/src/topics/Showgirl.tsx). Visual language: **Stage and marquee**.

Velvet curtain, gold bulbs, one sweeping spotlight over a dimmed Las Vegas Strip. Each beat is a curtain sweep onto a new set. Fonts: Limelight, Montserrat. Captions on a gold-framed board.

## Beats, keyed to the narration

1. Marquee: CONFESSIONS OF A SHOWGIRL, since 2014, bulbs light in order
2. Second marquee drops in: THE LIFE OF A SHOWGIRL, Oct 2025; trademark suit tag
3. Swift photo in an arch with her lawyers' two arguments
4. Grid of 30 post tiles flipping in; nearly half highlighted as having no Swift music
5. Ticket: FEB 3, 2027 hearing

## Narration

Kokoro am_fenrir, directed chunks (script.json), about 85 words.
- A Las Vegas performer has used the name Confessions of a Showgirl since twenty fourteen.
- Then Taylor Swift released The Life of a Showgirl, and Maren Wade sued over the trademark.
- Swift's lawyers say consumers are unlikely to confuse the two, and the title is protected expression.
- Now Wade has filed a second suit, asking a court to declare that thirty of her TikTok and Instagram posts don't infringe Swift's copyrights. Nearly half have no Swift music at all.
- A hearing is set for February.

## Media (licences re-read at build; see assets.json in each build)

- `strip`: The Las Vegas Strip at night — LAS VEGAS STRIP · CLÉMENT BARDOT (CC BY-SA 3.0)
- `swift`: Taylor Swift performing on the Reputation Stadium Tour, 2018 — TAYLOR SWIFT, 2018 · MELODIES1917 (CC BY-SA 4.0)
- `tiktok`: TikTok logo — logo
- `instagram`: Instagram logo — logo

## Music

Library slots in order of preference: MUSIC_MYSTERY, MUSIC_SUSPENSE_STEM. Licence re-read from Openverse; ducked about 20 dB under the voice.

## Distinct from the other four and from the Doom Short

Only this Short uses stage and marquee; no layout, camera path, transition or caption style is shared. Shared code is limited to timing and media loading (remotion/src/lib.tsx).
