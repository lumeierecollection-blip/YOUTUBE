# Marvel ("betrayed", id 54), batch b0101: BLOCKED before render (1 January 2027)

**Status: no film. Nothing rendered, uploaded or published. No runner job was started. No QA score (there is no film to score).**
Stopped on the coordinator's instruction: no new runner job that fetches from hosts refused to this session, pending the user's decision.

## 1. Approved reference (recovered)
| Item | Value |
|---|---|
| Run | 52862068700 (`e8-mvl`, success, started 2026-12-30T23:28Z). It came AFTER the failed run 52818917567, so the 30 Dec batch did produce a Marvel film |
| Commit | b2627e0b on `seven/e8-mvl` (mirrored at `archive/2027-01-01/seven/e8-mvl`) |
| Artifact | `mvl-film` (mvl.mp4, 33.67 s, 1080x1920, -18 LUFS; expires 2027-03-30). `pre` (voice, words, music/SFX sources) expires 2027-01-29 |
| Film | "Did Captain America Really Kill Doom's Family?" |
| Approval evidence | Commit b1084cb9 "Private upload request: MVL-20261231 (owner-approved, private only)"; `production/uploads/MVL-20261231.json` names run 52862068700 and says "Audio UNVERIFIED"; `upload-private` run 52912976619 succeeded |
| Limit of that evidence | The approval is a commit message written by an agent session recording the owner's request. No direct owner note on the visuals was found. "Approved" covers a private upload; audio was not verified |

Files to reuse, all under `platform/e8/mvl/` at b2627e0b: `scene/scene.js`, `scene/render.mjs`, `scene/index.html`, `scene/package*.json`,
`tools/{voice_audition,tts_engines,words,prep_clips,mix,fetch_audio}.py`, `tools/finish.sh`, `sfx.json`, `clips.json`, `.github/workflows/e8-mvl.yml`.

### What the look is (checked on the contact sheet and full frames)
One continuous paper "case map" in true 3D (three.js): off-white dotted floor, one camera travelling between stations; mounted trailer
footage prints with white borders; matted pop-up character cut-outs; huge red Anton word behind a head ("GUILTY?"); red string; printed
Earth globes with labels; a physical prop built for the story (lab machine with shards, chalkboard); a printed quote card with highlighter;
white claim-type tags with a red bar; boxed Archivo captions with word highlight (yellow on key words); whip and expo camera moves with
motion blur; loop back to the opening composition. Voice Charon; Kevin MacLeod "Dark Times" low under voice; synthesised SFX.

Other candidates looked at and not used as the baseline: 21 Dec Kang/Doom Short (run 50913253690, flat paper timeline; no approval
record found); `claude/studio` and `claude/eight-films` Hulk films of 1 Jan (redesigns, not approved).

## 2. Performance and virality
- Analytics: effectively unavailable. The channel has no public videos; there is no audience data to learn from.
- Competitor views / channel medians: unavailable. Not measured (the read would need channel OAuth secrets, on hold); web search returned no usable Shorts numbers.
- Context from web search: Doomsday is in cinemas, with a record domestic opening and a B CinemaScore
  ([Variety](https://variety.com/2026/film/box-office/avengers-doomsday-box-office-opening-weekend-record-dune-3-debut-1236980530/),
  [TheWrap](https://www.thewrap.com/creative-content/movies/avengers-doomsday-lowest-cinemascore-billion-dollar-box-office-hit/)). Not used in the script.

## 3. Topic
Thor's trailer line against his death in the film. Reason: timely (the film is out), one character and one clear turn, and the official
trailer files already in the repo show Thor saying the line, so the opening is literally the words on screen. Not a repeat of the channel's
topics (Mjolnir, Doom's artifacts/Kang helmet, Cap and Doom's family), TLC's Kang/Doom, or the grey Hulk.

## 4. Claims
| Claim | Source | Strength |
|---|---|---|
| Thor: "I've fought with many warriors in my time. They were far stronger than all of us put together. ... And they died." | On-screen subtitles of the official trailer file `hd-1_a3nrp0hb.mp4` (about 31-41 s), frames viewed | Verified. He is speaking of other warriors; the video must not say he predicted his death |
| Thor dies; Doom kills him | Search summaries: [toy-people](https://www.toy-people.com/en/?p=118095), [SlashFilm](https://www.slashfilm.com/2355534/avengers-doomsday-ant-man-thor-deaths-explained-directors/) | Search summary only; page not opened |
| Scott Lang dies | same, and [Collider](https://collider.com/avengers-doomsday-thor-ant-man-deaths-explained/) | Search summary only |
| Anthony Russo: ending one chapter to start another | Search summary of the death coverage ([ScreenRant](https://screenrant.com/avengers-doomsday-thor-ant-man-death-russo-brothers-explained/), [Collider](https://collider.com/avengers-doomsday-thor-ant-man-deaths-explained/)) | **Paraphrase, not verified at source. Must be checked on an opened page before render, or cut** |

Dropped: "mutual decision" (headline only, unclear between whom), "pretty dead" (second-hand podcast), Thor nearly killing Doom (single outlet).

## 5. Hooks (`platform/script-engine/hooks.mjs` hookScore; a score ranks, it promises nothing)
| Score | Hook |
|---|---|
| 55 (chosen) | Before you rewatch that trailer, listen to what Thor says. |
| 41 | Doomsday spoilers. Thor warned you in the trailer. (also overclaims) |
| 40 | Doomsday spoilers. Did Thor's trailer line give away his ending? |
| 39 | Why did Avengers: Doomsday kill Thor? |
| 37 | Thor said they were stronger than all of us. And they died. |

## 6. Script (`script.json`; about 33 s expected, not yet voiced)
Before you rewatch that trailer, listen to what Thor says. / I've fought with many warriors in my time. / They were far stronger than all of
us put together. And they died. / Doomsday spoilers. Thor dies too, and Doctor Doom is the one who kills him. / Scott Lang doesn't make it
either. / So why do it? Anthony Russo says it's about ending one chapter to start another. / Which is why, one more time... (loops to the first line)

Line 2 and 3 are the synthetic narrator reading Thor's words; they are shown as a printed quote card tagged "SAID IN THE TRAILER". No trailer audio is used.

Title: What Thor Said in the Trailer (Spoilers). Thumbnail: the Thor cut-out on the paper map, one red word "WARNING?".

## 7. Visual plan (new stations on the approved engine; not yet coded)
| Line | Station and camera | Screen |
|---|---|---|
| 1 | A: opening composition, slow push | Thor footage print plus matted cut-out, red "LISTEN." behind the head, SPOILERS tag from frame 1 |
| 2 | whip to quote card over the New York print | card highlights word by word, tag SAID IN THE TRAILER |
| 3 | crane up over a row of pop-up prints (hall, three heroes) | prints fall flat on "died" |
| 4 | expo travel to Thor with lightning, then Doom cut-out rises | red string from Doom to Thor snaps on "kills"; flash and shards from the lab station code |
| 5 | pan to the three-hero print | the third figure's print folds down |
| 6 | travel to director card station | quote card, tag DIRECTOR, ON THE RECORD; no portrait unless a free-licence one is fetched |
| 7 | return to A | loop composition |

## 8. Audio / SFX plan
Charon, plain text, 2 takes. Same mix chain, ducking and loudness as `sfx.json`/`finish.sh`. "Dark Times" taken from the existing `pre` artifact
(no new download needed). Cues as approved: sub on hook, air on whips, thud on prints, snap on the string, sub plus snap on Thor's death, tick on highlights.

## 9. What is blocked / needed
- Render: the approved engine renders on GitHub Actions and voices through Gemini TTS (`generativelanguage.googleapis.com`, repo `GEMINI_API_KEY*` secrets).
  The runner also installs from PyPI/npm/apt and rembg fetches its model from GitHub. Needs the user's decision under the current hold. Hosts were not probed.
- Fact check: `www.syfy.com`, `screenrant.com`, `www.slashfilm.com` are refused to this session (likely also `collider.com`, not tried). Allow at least one of the
  Russo-interview pages before the line 6 claim ships.
- Optional portrait: `upload.wikimedia.org` / `thumb.wikimedia.org` (not tried here).
- Still to write after that: new `scene.js` stations, `sfx.json` cues, workflow `b0101-marvel.yml`, stills check, render, seal, QA.

## 10. Copyright / Content ID risk
The footage and cut-outs are Marvel Studios / Disney trailer material. Crediting does not license it. Visual Content ID can match, block in some
or all countries, or claim revenue, and commentary fair use is not guaranteed. The trailer audio is not used, which lowers audio matching.
CC BY music can attract mistaken claims. The safe state is private until the owner accepts this risk.
