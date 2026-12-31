# Implementation report, 31 December

## Working, and checked
- All eight channel logins refresh. Analytics answers for HP, AIT, TLC, RL and MVL.
- Lessons from each channel's latest published Shorts, derived only, on branch `daily/data` (workflow `daily-lessons`). Shorts under three days old are not compared.
- Production record: fixed IDs, resume point, no repeated topics, quality gate (85 overall, 70 floor, no critical failure). Unit tests pass.
- Rival Lines takes its topic as data: 34 of 34 moments identical to the approved film, full render passed technical QC at -17.9 LUFS.
- Production branches from each approved engine open cleanly for all eight channels (checked without pushing).

## Not done
- (Superseded below) No new topic had been produced end to end.
- The other seven engines are not data templates: the orchestrator adapts a copy per topic.
- No schedule is on. No Last Clause topic study of Moon-Real and no music research has been run; both belong to the first cycles.
- RSF, DL and GM analytics need the YouTube Analytics API enabled in their Google Cloud project.

## Already failing before this work
`tests` has 2 failures about the old publish queue, the same as on main.

## Later on 31 December
- Private uploads made for The Last Clause and Marvel (their 30-31 December films) and for a new Rival Lines Short, De Bruyne or Lukaku.
- Frame sheets on branch `daily/review` (owner approved, public repo) are how films are checked.
- Still not made: a new topic on the other seven channels. Their engines need new scene code per topic.
- The scheduled 03:00 and 08:00 sessions could not write to this repo.
