# Who named the Kittenz? Visual treatment

One test Short for the script and visual rebuild. Script method: `docs/script-research/court-and-spotlight/SCRIPT-FORMULA.md`
(branch `claude/four-channel-rebuild`). Look and movement reference: Doom Short v4.

1. **Concept.** A name has two sides. The front of a sign shows the name she mocks in 2023. The back is the ballot that chose
   it in 2020. The story is the walk round the sign.
2. **Environment.** A paper stage with four places: three fan pages, the sign, one account, and a long gap between her and
   the crowd. A red thread joins them. It stops short of the crowd.
3. **Assets.** Six photographs of Doja Cat (Commons, licence read again at build) and one captured Billboard page. No video:
   Commons has none of her, and fan-filmed concert footage is not cleared.
4. **Techniques.** Panels that fall, turn and are struck out; one hundred figures that vote; the same figures counted again as
   followers; words laid on the floor at growing distance. Photographs are whole prints that never move inside their frames.
5. **Camera.** One take, 26 arrivals in 54 seconds (Doom Short v4: 19 in 34), once round the story (yaw 17° to −360°). Every
   arrival is on a spoken word. The list with times is `shots()` in `remotion/src/topics/kittenz-world.ts`.
6. **Transitions.** Only camera travel. Words stay printed on their boards, as on real objects. The path and the heights are
   chosen so that no board passes in front of a photograph; `overlap.mjs` measures this on every fifth frame. Only the last
   long flight fades the sign's words, because it passes behind everything.
7. **Captions.** A paper band under the picture window (y 1380 and below) holds the year line, the caption box, the source and
   the photo credit. Nothing there touches a photograph.

## What is kept from Doom Short v4, and what is new

| Kept | New |
|---|---|
| warm paper, grain, thin-bordered prints, soft shadows, red thread, Playfair with yellow marker, dark caption box | real perspective, objects with two sides, counted figures, a year line, a separate band for all captions and credits |
| one continuous take, moves of about 0.4 to 0.6 s that arrive on a word, slow drift in holds, a pull-back that reveals | tracking round objects instead of panning over a flat board; two longer moves (1.05 to 1.35 s) for the retreat and the walk round the sign |

None of its scenes, layouts or camera path is reused.

## Section plan

| Narration | What the viewer must understand | Evidence on screen | Technique | Camera | Into the next section | Captions |
|---|---|---|---|---|---|---|
| Three big fan pages switched themselves off. | Something broke, and fans did it | Handles as named by NBC News; O2 2024 photo behind | Vox-style: three boards go dark and fall | starts close on the first page, backs out to the photo | track right along the thread | band |
| Days earlier, she had told fans … to get a job. | What set it off | LA Times quotation; O2 2024 photo | partial Vox: photo above a real sign | arrives on "Kittenz", slow orbit | same place, closer | band |
| Her fans, she wrote, don't name themselves anything. | She denies the name | LA Times quotation | board turns over; red stroke through the name | round the edge to −15°, then closer for the stroke | track right | band |
| She did have one fair point … creepy. | The other side, fairly | screen name and quotation, LA Times; Austin 2023 photo | name is written out and ringed | square on, slight orbit | swing to a view from behind her | band |
| Then somebody asked her … I don't even know y'all. | The distance | quotation (TIME, NBC News); O2 2024 photo of her back | one figure steps forward; her words lie on the floor between her and the crowd | long retreat over the words | arc round to the back of the sign | band |
| So who named them? Go back three years. | The question of the film | year line runs 2023 to 2020 | year line | arc, −93° to −172° | arrives on "Doja Cat says" | band |
| … she puts it to a vote. Cubs, or Kittens. | She asked them | ballot with two empty boxes and her reason, LA Times; BET Awards 2019 photo | back of the same sign | closer to her reason, then up to look down on the voters | along the two camps | band |
| Seventy-four percent pick Kittens. | The answer | 26 and 74 of 100 figures | figures walk to a side and grow ears; the empty boxes fill | tracks along the camps | down to the level of the sign | band |
| The name she mocked came out of her own poll. | The turn | both sides of one sign | sign turns to the struck name and back | hold | pull up and back | band |
| About 237,000 unfollowed. 25.7 million stayed. | The price with its denominator | Billboard, CrowdTangle | 109 figures, one walks out | over the block, after the one who leaves, back until both are in view | long travel to the first place | band |
| And this December … without my fans. | What we now see | Billboard page, 16 Dec 2026; Primavera 2026 photo | figures gather where the pages fell | first place again, from the front; crowd, then her sentence, then both | ends on a hold | band |

## Known limits

- The 26 and 74 figures come from a result known through screenshots of a deleted poll; the band says so.
- "Fair point" is our judgement. The rest of the narration is sourced in `research.md`.
- The first render (run 51098971158) had ten camera positions, blank boards during holds, and a board crossing a photograph on
  2 of 326 checked frames. This version replaces the camera plan and keeps the words on the boards.

## Sounds

Eight, each caused by something in the picture and tied to a spoken word (`sfx` in `script.json`): paper when the three fan
pages land, when the quotation board turns and when the sign turns twice; a pencil for the stroke through KITTENZ and for the
ring round the name. Both recordings are CC0 (`SFX_PAPER`, `SFX_PENCIL` in `config/longform-audio-library.json`).
