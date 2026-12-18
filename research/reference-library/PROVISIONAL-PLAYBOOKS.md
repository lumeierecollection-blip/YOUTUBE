# Provisional playbooks: index

Status: provisional, rewritten 2026-12-17. One file per channel, each with a Shorts section and a long-form section. Shorts and long-form have independent references, identity and pipelines; a long-form video is never cut into a Short.

- [AI Tested](playbooks/AI-TESTED.md)
- [The Last Clause](playbooks/THE-LAST-CLAUSE.md)
- [Hidden Past](playbooks/HIDDEN-PAST.md)
- [Rival Lines](playbooks/RIVAL-LINES.md)

## Rules for every playbook

- Every statement is tagged OBSERVED (measured, or seen by me on a frame or contact sheet) or INFERRED (my reading, unverified). Evidence gaps are listed per section.
- The rea-video "made with" labels (AI video, 3D render, code render) are never used. They are pixel guesses: on Moon they called documentary footage and paintings "AI video" and called screenshots "code render".
- Our Shorts limit is 35 s. Reference Shorts often run 40 to 100 s, so their pacing is a guide, not a target length.
- References are studied for patterns only. No footage, script, music or thumbnail is copied.
- Reference media is private and out of Git. Public source URLs and the measured numbers are in `<channel>/<format>/*.json`. The visual notes are in `visual-review.json`.
- Shot counts come from three methods that disagree: rea-video (windowed on long-form), PySceneDetect (full file), and the light pass (ffmpeg scene threshold 0.30 at 320 px, full file). None has ground truth. The light pass misses slide-to-slide changes, so it undercounts on screen-recording videos.

## Light-pass numbers for the 16 long-form references (full file, ffmpeg scene 0.30)

| Channel family | Reference ids | Duration s | Cuts | Avg shot s |
|---|---|---|---|---|
| AI Explained | AEL_583ThJIqQ7k, AEL_J3ljHm57yU0, AEL_Spuza-KwTJ4, AEL_wzY2fV4Mp3U | 875 to 1901 | 28 to 58 | 30 to 58 |
| bycloud | BCL_cqwKceUSZ5Q, BCL_mTd3tBpfYmw, BCL_oM4neOyZOi0 | 940 to 1191 | 83 to 163 | 5.7 to 14.2 |
| Moon | 8 ids (MNL_*) | 636 to 3010 | 94 to 426 | 5.6 to 11.0 |

Only AEL_583ThJIqQ7k, BCL_cqwKceUSZ5Q and MNL_0fC1uf1vYuA have had a contact sheet looked at by me. The others have numbers only.
