# Long-form run dashboard

Built 2026-12-31T02:48Z from the status files on the longform/* branches.

| Channel | Stage | Next | Latest runs | Blockers | Updated |
|---|---|---|---|---|---|
| ai-tested | script done; narration and picture probe queued | pin picture assets from the probe, check TTS timing, test render, full render | [52868960835](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52868960835) success<br>[52868705574](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52868705574) success | 1 | 2026-12-31T00:45:00Z |
| dopamine-loop | script | narration TTS, asset scout, scene build | [52868826910](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52868826910) success<br>[52868536282](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52868536282) success | 0 | 2026-12-31 |
| gray-matter | script+tts | narration, renderer | [52869148720](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52869148720) success | 1 | 2026-12-31 |
| hidden-past | assets+voice | storyboard, engine, render | [52869050328](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52869050328) failure | 0 | 2026-12-31 |
| the-last-clause | research | extract primary sources on Actions | [52871958349](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52871958349) success<br>[52870990651](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52870990651) success | 0 | 2026-12-31 |
| red-space | stills | voice and stills on Actions, review, then full render | [52870486954](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52870486954) failure | 0 | 2026-12-31 |
| Shared infrastructure | done: pipeline proven on GitHub | channels add job.json, narration.txt, run.json and lf-<slug>.yml | [52888432934](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52888432934) success<br>[52886489899](https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52886489899) success | 0 | 2026-12-31T03:05Z |

## ai-tested (`longform/ai-tested`)

Done: topic research; source register; evidence register; script; storyboard and camera plan; scene engine draft; thumbnail page draft

Artifacts: -

Blockers:
- GitHub runner queue saturated by concurrent channel runs

## dopamine-loop (`longform/dopamine-loop`)

Done: topic research; source fetch; narration script

Artifacts: -

## gray-matter (`longform/gray-matter`)

Done: topic; research; script

Artifacts: -

Blockers:
- Parkes 2006 full text not retrievable (publisher 403, mirror denied by permission classifier); only its PubMed abstract is used

## hidden-past (`longform/hidden-past`)

Done: research; script

Artifacts: -

## the-last-clause (`longform/last-clause`)

Done: topic chosen: forced arbitration clause (history checked)

Artifacts: -

## red-space (`longform/red-space`)

Done: topic; research; script; source and evidence registers; engine, storyboard, sound, QA code

Artifacts: -

## Shared infrastructure (`longform/shared`)

Done: repo map; shared pipeline; README; end-to-end test render with QA pass; resume from cache proven; channel-style caller proven

Artifacts: lf-lf-shared-test-review (run 52888432934)
