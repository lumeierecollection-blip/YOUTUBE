# Shared long-form pipeline

Narration, stems, chunked frame rendering, assembly, QA and thumbnail for the six long-form channels. Everything runs on GitHub
Actions. Status: the `html` engine is proven end to end on GitHub, called exactly as a channel calls it; `remotion` and `cmd` are
written but **not yet run**. Only the infrastructure agent edits this folder and `.github/workflows/lf-shared*.yml`: ask through `blockers` in your
status file, or copy a tool into your own folder if you cannot wait. Repo survey: [REPO-MAP.md](REPO-MAP.md).

## Use it (3 files on your branch `longform/<slug>`)

```
.github/workflows/lf-<slug>.yml           copy of longform/shared/workflow-template.yml with <slug>/<CODE> filled in
production/LF-<CODE>-20261231/run.json    {"mode":"tts"}  -> narration only      {"mode":"full"} -> everything
production/LF-<CODE>-20261231/job.json    see below (example: longform/shared/example/job.json)
production/LF-<CODE>-20261231/narration.txt
```

Only a push that changes `run.json` or the workflow file starts a run, so push your other files first (or in the same commit).
`run.json` may also hold `"test": true` for short test renders. You do not need to copy any tool: the workflow is called from
`longform/shared`, so fixes reach you automatically.

**Do this first: `{"mode":"tts"}` as soon as the script is final.** It gives you `timing.json` (real word times) to build scenes on
(artifact `lf-<id>-timing`, a few KB), and the free TTS quota is shared by six channels.

## narration.txt

Paragraphs separated by a blank line. `## Title` = chapter marker (not spoken). `# ...` = comment.
`voice.say` replaces text before synthesis, so `timing.sentences`, `timing.words`, the SRT and `word:` anchors show the spoken
form (`timing.paragraphs[].text` keeps the written form).
One TTS request per paragraph, cached by (voice, style, spoken text) in the Actions cache and in artifact `lf-<id>-tts-cache`.
**Unchanged paragraphs are never requested again**; editing one costs one request. Aim for paragraphs of 50-120 words
(an 8-10 minute script is then 15-25 requests). If the quota runs out the job fails with `tts: STOPPED ...`, everything done is
kept, and pushing `run.json` again (change any field, e.g. `"n": 2`) continues from there.

## job.json

```jsonc
{
  "id": "lf-ai-tested", "channel": "ai-tested",        // id names the artifacts and caches
  "fps": 30, "width": 1920, "height": 1080,            // 24 fps is fine and renders 20 % fewer frames
  "chunk_frames": 1500, "lead_s": 0.3, "tail_s": 1.5,
  "narration": "narration.txt",
  "voice": { "name": "Charon", "style": "Read as ...", "say": {"1977": "nineteen seventy-seven"}, "gap_s": 0.6, "chapter_gap_s": 1.4 },
  "engine": { "type": "html", "page": "scene/index.html", "workers": 2 },
  "prepare": "python production/LF-AIT-20261231/fetch.py",   // optional, once, in prep; write into $LF_BUILD (= <jobdir>/build), can read $LF_TIMING
  "setup": "pip install -q somelib",                          // optional, in every render job
  "hash_paths": ["repo:longform/ai-tested"],                  // code outside the job folder that changes the picture (cache key)
  "data": { },                                                // handed to the page as LF_DATA.data
  "audio": {
    "target_lufs": -17, "bed_db_under_voice": 9, "duck_db": 2.5,
    "music": [{ "file": "repo:platform/longform/v2/audio/music/MUSIC_MYSTERY.mp3", "from": "start", "to": "chapter:2", "offset": 0, "gain_db": 0, "credit": "title, artist, licence" }],
    "sfx": [{ "at": "word:Saturn#2-0.1", "synth": "impact", "gain_db": -3, "pan": 0, "why": "which picture event" }]
  },
  "thumbnail": { "page": "thumb.html" }                       // or {"image": "build/x.png"} or {"frame": "p2+1.0"}
}
```

Paths are relative to the job folder; `repo:` = repo root. Folders outside the job folder, `src/utils` and
`platform/longform/v2/audio` must be listed in the workflow's `sparse:` input (never check out the whole 28 GB repo).
Large media is never committed: fetch it in `prepare`. `prepare` has Python with `requirements.txt` only (install anything else in
the command). Its output is part of the chunk cache key, so make it deterministic. `setup` runs in render jobs only.
Time anchors (paragraph and chapter numbers start at 0): seconds, `start`, `end-2`, `p3`, `p3.end+0.5`, `chapter:1`, `word:Saturn`, `word:Saturn#2`.
Synth effects: `impact boom whoosh riser tick ping rumble`; or `file`. Music in the repo (`platform/longform/v2/audio/music/`,
licences in `config/longform-audio-library.json` and the register in `docs/longform/SOUND-LIBRARY-REGISTER.md`): five beds for
six channels, so fetch your own CC0 / CC BY bed in `prepare` if you want a unique one, and check its licence at the source.

## Engines (all must be a pure function of the frame number)

* **html** (default, cheapest): headless Chromium, software GL. Include `<script src="/_lfshared/runtime/lf.js"></script>` and call
  `LF.page({ready: promise, draw(t, frame)})`. Canvas 2D, SVG, DOM, three.js all work. No timers, CSS animations or
  `Math.random` (use `LF.rand(seed)`). `LF.camera(keys,t)` + `LF.layer(ctx,cam,depth,fn)` give layered 2.5D camera moves.
  Timing is in `LF.D.timing` (`paragraphs`, `sentences`, `words`, `chapters`). Pages are served over http from the repo root.
* **remotion**: `{"type":"remotion","entry":"index.jsx","composition":"Id"}`; `LF_DATA` arrives as input props. Uses the repo's
  Remotion 4.0.507 (`npm ci`). Entry paths are relative to the job folder.
* **cmd**: `{"type":"cmd","command":"python {jobdir}/scene.py {start} {end} {out}"}` for Blender, PIL, HyperFrames. Write exactly
  `end-start` frames, H.264 yuv420p, silent, same settings in every chunk. Also `{fps} {width} {height} {timing} {repo} {shared}`.

## What comes out (artifacts, 14 days)

| Artifact | Contents | Download locally? |
|---|---|---|
| `lf-<id>-review` | contact sheets, 6 frames, thumbnail, QA and report JSON (under 1 MB for the test) | yes |
| `lf-<id>-timing` | `timing.json`, `narration.srt`, `tts-report.json` | yes |
| `lf-<id>-deliverables` | `<id>.mp4`, `thumbnail.jpg`, `qa/`, reports | no |
| `lf-<id>-stems` | `voice.wav`, `music.wav`, `sfx.wav`, `mix.wav` | no |
| `lf-<id>-narration`, `lf-<id>-tts-cache` | voice WAV and timing; per-paragraph audio | no |

`gh run download <run-id> -R lumeierecollection-blip/YOUTUBE -n lf-<id>-review -D <new empty folder>`

Owner rule: do not download the MP4, stems or any video/zip over about 5 MB to the local PC, and process nothing there.

## Resume

Re-run only failed jobs, or push again (`run.json` with a new `"n"`): finished chunks come from the Actions cache (key = job
folder without `run.json` and `*.md` + runtime + renderer + timing + frame range) and finished paragraphs from the TTS cache
(proven: an unchanged re-run requested 0 paragraphs, restored all chunks and finished in under 3 minutes). Changing any other
file in the job folder re-renders all chunks; a QA or workflow-only fix does not.

## QA gates (tools/qa.py; the job goes red on failure, artifacts are still uploaded)

16:9 >= 1280x720; 8-25 min (`"test": true` skips); duration equals timeline; no near-pure-black segment >= 0.5 s (a dark backdrop with content passes); no freeze >= 2.5 s; -18..-16 LUFS;
true peak <= -1 dBTP; static time <= 30 %; no static run > 6 s; held stills <= 25 % of runtime. `repo-gates.json` is the repo's
`qc/technical_gates.py` for reference (its long profile wants 1080p, 180 s+, -20..-17 LUFS). This is technical QA only: the
creative review is independent and **audio is UNVERIFIED until a person listens**.

Schemas for `job.json`, the status file, source and evidence registers and the asset manifest: `longform/shared/schemas/`.

## Cost and speed

Measured on the test scene (1920x1080, light canvas 2D, 2 workers per job): **6 to 11 frames/s per job, about 8 on average**.
9 minutes at 30 fps is 16,200 frames: at 8 frames/s that is about 34 job-minutes, so about 11-12 minutes of rendering with 3 jobs
in parallel. This is an estimate from a 22-second test; three.js or many large images will be several times slower, so read
`render-report.json` from a `"test": true` render of your own scene first. Add setup per chunk (usually under 2 minutes; one
runner took 10 minutes on a slow package mirror) and GitHub queue time (seen: up to 10 minutes between jobs). Keep one chunk under
about an hour (`chunk_frames` 1500 is safe down to 0.5 frames/s).
