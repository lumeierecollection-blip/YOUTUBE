# RL-S1 revision 1: rejected (score 69 of 100, critical failure text_unreadable_or_clipped, gates passed)

Run 50101232069, commit d021c353. Reviewer: claude-supervisor-qc.

| Failure | Evidence | Responsible stage | Returned to |
|---|---|---|---|
| Attribution footer clipped at both edges | contact sheet, every frame | board render | board.py (shorter two-line footer) |
| Subtitle cues split mid-sentence, no punctuation | frames 1, 9, 10 | captions | assemble.py (cues from the script text, break at punctuation) |
| Pitch small in frame | about a third of frame height | board render | board.py (crop cap of 60 units) |

Revision 2 is commit c8987c30. It is the last allowed revision.
