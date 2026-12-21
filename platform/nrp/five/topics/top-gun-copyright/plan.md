# Production plan: Who Owns Top Gun? The Supreme Court Just Answered

Composition `TopGun` (remotion/src/topics/TopGun.tsx). Visual language: **Flight path (HUD)**.

Dark radar sky, cyan HUD and amber. One continuous sideways camera that tracks a jet along a single route; seven dated waypoints (1983, 1986, 2020, 2022, 2024, Jan 2026, Dec 7 2026) each lock on with HUD brackets. Fonts: Oswald, Share Tech Mono. Captions in a HUD strip.

## Beats, keyed to the narration

1. 1983: magazine card over a 1978 Navy F-14 photo
2. 1986: Navy launch photo, Paramount logo, then Navy launch footage with Cruise inset (labelled 2022)
3. 2020: the family's claim as a readout
4. 2022: Maverick still with a counter to about $1.5 billion
5. 2024: district court rejection
6. Jan 2026: Ninth Circuit quote revealed half by half over archive courtroom footage (labelled unrelated 2010 case)
7. Dec 7 2026: Supreme Court building, declined to hear, rulings stand

## Narration

Kokoro am_fenrir, directed chunks (script.json), about 93 words.
- In nineteen eighty-three, a magazine story called Top Guns followed pilots at the Navy's fighter weapons school.
- Paramount licensed it, and three years later, Tom Cruise was flying in Top Gun.
- Ehud Yonay's family says the rights came back to them in twenty twenty, before Maverick earned about one and a half billion dollars.
- A judge rejected their suit. The appeals court put it this way: what is protected is not similar, and what is similar is not protected.
- On December seventh, the Supreme Court declined to hear it, so those rulings stand.

## Media (licences re-read at build; see assets.json in each build)

- `launch`: An F/A-18F Super Hornet launches from USS Carl Vinson (U.S. Navy photo, 2010); illustration of Navy fighter flying, not a still from the films — PHOTOS: U.S. NAVY (PUBLIC DOMAIN) · CRUISE PICTURED IN 2022
- `paramount`: Paramount Pictures logo (Commons, public domain as a simple trademark) — logo
- `cruise`: Tom Cruise, May 2022 (U.S. Navy photo) — U.S. NAVY PHOTO · PUBLIC DOMAIN
- `maverick`: Tom Cruise in the cockpit in Top Gun: Maverick (Paramount still) — TOP GUN: MAVERICK · PARAMOUNT PICTURES, VIA THEWRAP
- `court9`: Ninth Circuit judges hearing an unrelated 2010 case; archive footage of the court only — NINTH CIRCUIT COURTROOM, 2010 ARCHIVE · U.S. COURTS (PUBLIC DOMAIN)
- `scotus`: The U.S. Supreme Court building — U.S. SUPREME COURT BUILDING · WIKIMEDIA COMMONS (CC0)
- `launchC`: F/A-18F Super Hornets launch from USS Abraham Lincoln (U.S. Navy video); illustration, not film footage — FOOTAGE: U.S. NAVY (PUBLIC DOMAIN) · CRUISE PICTURED IN 2022
- `tomcat`: A Navy F-14A Tomcat in flight, about 1978: the era of the 1983 article — NAVY F-14A TOMCAT, ABOUT 1978 · U.S. NAVY (PUBLIC DOMAIN)

## Music

Library slots in order of preference: MUSIC_HISTORY_DOC, MUSIC_SUSPENSE_STEM. Licence re-read from Openverse; ducked about 20 dB under the voice.

## Distinct from the other four and from the Doom Short

Only this Short uses flight path (hud); no layout, camera path, transition or caption style is shared. Shared code is limited to timing and media loading (remotion/src/lib.tsx).
