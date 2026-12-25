# Asset and licence record: Rival Lines Salah pilot

Nothing in this pilot is uploaded. Before any publication, the description must carry every attribution below.

## Player photos (Wikimedia Commons; licence re-checked on Commons by the workflow at download time)

| Player | File | Author | Licence | Used in |
|---|---|---|---|---|
| Mohamed Salah | [Liverpool vs. Chelsea, UEFA Super Cup 2019-08-14 21.jpg](https://commons.wikimedia.org/wiki/File:Liverpool_vs._Chelsea,_UEFA_Super_Cup_2019-08-14_21.jpg) | Mehdi Bolourian (Fars Media Corporation) | CC BY 4.0 | C as a cut-out; A and B as illustrations made from it |
| Ryan Giggs | [Ryan Giggs in 2008.jpg](https://commons.wikimedia.org/wiki/File:Ryan_Giggs_in_2008.jpg) | James Adams | CC BY 2.0 | same |
| Cristiano Ronaldo | [Cristiano Ronaldo (cropped).jpg](https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_(cropped).jpg) | Austin Osuide | CC BY 2.0 | same |

- All three are CC BY (no share-alike), so the video can carry its own licence. CC BY needs credit, a licence link and a note of changes:
  the video shows the credit line on screen the whole time ("Photos: ..." in C; "Illustrations adapted from photos by ..." in A and B),
  and the description must give the full credit with links and "background removed, cropped, scaled; illustrations are filtered and
  re-drawn from the photo".
- The kits show club crests and sponsor logos as they appear in the photos. They are incidental, not used as decoration (bible section 12),
  but a channel owner may want them blurred before publication.
- Candidates considered and their licences: research data on branch `rl-salah-pilot-data`, `photos-51696077960/` and
  `photos-51696613137/photo-candidates.json` (only public domain, CC0, CC BY and CC BY-SA files were kept).

## Statistics

Premier League data from premierleague.com's own API (footballapi.pulselive.com and sdp-prem-prod.premier-league-prod.pulselive.com),
fetched 2026-12-25; cross-checks from English Wikipedia and Opta Analyst. Every number with its source: `research/stats.json`.
Raw responses: `rl-salah-pilot-data/research-51695611832/raw/`.

## Audio

| Item | Source | Licence |
|---|---|---|
| Narration | edge-tts, voice en-GB-RyanNeural, rate +35% (the repo's existing narration route, channels/rival-lines/scripts/tts-beats.py) | synthetic voice; the free Microsoft Edge read-aloud service the repo already uses |
| Music | "The Power of Nature" by REC, Jamendo track 1199522 | CC BY 3.0, verified at source on 2026-11-28 (channels/rival-lines/audio/tracks_manual.json). Credit: "The Power of Nature" by REC is licensed under CC BY 3.0 |
| Whoosh | "Deep Whoosh #1" by Kinoton | CC0 1.0 |
| Impact | "Low impact.wav" by AudioPapkin | CC0 1.0 |
| Riser | "rise-crash.wav" by soneproject | CC0 1.0 |
| Shutter click (boot drops) | "Camera Shutter Click" by Kodack | CC0 1.0 |

The sound effects come from `platform/longform/v2/audio/sfx/`, with licences in `config/longform-audio-library.json`. Music and effects
were placed by cue, not auditioned by ear.

## Software

animeStudio (MIT), image2live2d (Apache-2.0, pinned commit 714e7cc), rembg (MIT) with IS-Net weights, MediaPipe (Apache-2.0),
OpenCV (Apache-2.0), Remotion 4 (the repo's existing licence), Inter Tight font (SIL OFL, via @remotion/google-fonts).
Not used: inferno (non-commercial licence), Live2D Cubism Core (proprietary), any paid API.
