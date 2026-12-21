# Production plan: Coca-Cola Used a Johnny Cash Sound-Alike. Is That Legal?

Composition `Cash` (remotion/src/topics/Cash.tsx). Visual language: **Oscilloscope**.

Black frame with a round phosphor-green scope; its trace rings only when the narrator speaks (driven by word timings, never by a recording of Cash). Pictures open inside the scope through an iris on each beat. One red for Coca-Cola and the strike. Fonts: Abril Fatface, Courier Prime. Typed green caption with a cursor.

## Beats, keyed to the narration

1. CAN YOU OWN A VOICE? inside the scope
2. Coca-Cola bottles, ad name and date
3. Cash 1977 photo: the estate's quote, then a red strike with Coca-Cola's answer, then 'a tribute singer'
4. ELVIS Act signing photo and statute definition, then the Capitol
5. Coca-Cola's denial quote
6. DISMISSED WITH PREJUDICE, the trace flattens

## Narration

Kokoro am_fenrir, directed chunks (script.json), about 90 words.
- Can you own the sound of a voice?
- In August twenty twenty-five, a Coca-Cola football ad used a singer that Cash's estate says was picked to sound as close as possible to Johnny Cash. It wasn't Cash. It was a tribute singer.
- Cash's estate sued under Tennessee's ELVIS Act, a twenty twenty-four law that protects a voice, and even a recognizable imitation of it.
- Coca-Cola denied infringing.
- This month, both sides agreed to drop the case for good, so no court has ruled whether that law covers a human sound-alike.

## Media (licences re-read at build; see assets.json in each build)

- `coke`: Coca-Cola bottles (not the advertisement) — COCA-COLA BOTTLES · ROWANSWIKI (CC0)
- `cash`: Johnny Cash, 1977 publicity photo — JOHNNY CASH, 1977 · CBS TELEVISION (PUBLIC DOMAIN)
- `cash2`: Johnny Cash performing, 1964 Columbia Records photo — JOHNNY CASH, 1964 · COLUMBIA RECORDS (PUBLIC DOMAIN)
- `capitol`: Tennessee State Capitol, Nashville — TENNESSEE STATE CAPITOL · COMMONS (PUBLIC DOMAIN)
- `elvis`: Tennessee Governor Bill Lee and Gebre Waddell after the passage of the ELVIS Act — GOV. BILL LEE AFTER THE ELVIS ACT PASSED · COMMONS (CC0)

## Music

Library slots in order of preference: MUSIC_ATMOS_DARK, MUSIC_MYSTERY. Licence re-read from Openverse; ducked about 20 dB under the voice.

## Distinct from the other four and from the Doom Short

Only this Short uses oscilloscope; no layout, camera path, transition or caption style is shared. Shared code is limited to timing and media loading (remotion/src/lib.tsx).
