# RL-S1 revision 0: rejected (score 60 of 100, gates passed)

Run 50100016532, commit ce54be63. Reviewer: claude-supervisor-qc. Producer: the scripted pipeline. The reviewer did not edit the video.

| Failure | Evidence | Responsible stage | Returned to |
|---|---|---|---|
| No captions | contact sheet shows none; `.vtt` not burned by headless render | captions | assemble / render command (`--subtitles`) |
| Static beats, arrow already visible at beat start | each beat is one image for 3 to 8 s | assembly | board.py (pre-action frame), assemble.py (two clips per beat) |
| Small pitch, small legend and footer text | pitch about a third of frame height | board render | board.py font sizes |
| Beat 4 line is data jargon ("x equals 120.0") | assemble-report.json beat b4 | script | spec.json |
| No closing line | last beat ends on a statistic | script | spec.json |
| Voice not auditioned | reviewer cannot listen | voice | owner or a listening reviewer; open item |

Technical gates first run (run 50098981447) failed on loudness (-17.9 LUFS) and frozen frames. Fixed by a scripted loudnorm stage and in-shot motion (run 50100016532, gates pass).

Revision 1 is commit d021c353.
