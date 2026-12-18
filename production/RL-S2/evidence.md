# RL-S2 evidence list

All facts come from StatsBomb open data for match 3857255 (Japan v Spain, FIFA World Cup 2022, group stage, 1 Dec 2022): `events/3857255.json`, `three-sixty/3857255.json`, `matches/43/106.json` at https://github.com/statsbomb/open-data (retrieved 2026-12-18). Event indices are StatsBomb `index` values. Licence: StatsBomb Public Data User Agreement. Private benchmarking only; no public or monetised release without written consent (see `research/reference-library/playbooks/RIVAL-LINES.md`).

| # | Sentence | Data | Where |
|---|---|---|---|
| F1 | Japan's winner against Spain ... That goal won it for Japan. | Final score Japan 2-1 Spain. Goals: Morata (Spain) minute index 11, Doan (Japan) 47, Tanaka (Japan) 50. Tanaka's goal was the last goal, so it was the winner. | matches/43/106.json; events with shot outcome Goal |
| F2 | Spain led through Morata. Doan equalised early in the second half. | Goals at 11:00 (Morata, 12th minute) and 47:48 (Doan, 48th minute) | events |
| F3 | Minutes later, Tanaka plays it to Doan, who carries it and slides it wide to Mitoma at the byline. | 2503 Pass Tanaka to Doan at 50:08; 2505 Carry Doan; 2506 Pass Doan to Mitoma, end_location [120.0, 32.4] | events 2503-2506 |
| F4 | The data puts his touch at the very end of the pitch, on the line itself. | 2507 Ball Receipt Mitoma at [120.0, 32.4]; x = 120 is the goal line in StatsBomb coordinates | event 2507 |
| F5 | ...a ball that almost went out. | Same: the receipt is logged at x = 120.0, the goal line. "Almost went out" is the plain-language reading of a touch logged on the line. | event 2507 |
| F6 | Spain had at least ten players in their own box. | 360 freeze frame of 2508: 10 Spain players inside the penalty area (x >= 102, 18 <= y <= 62). The frame only holds players in camera view, so "at least". | three-sixty, event 2508 |
| F7 | Mitoma cuts it back anyway, and Tanaka scores from about a yard out. | 2508 Pass Mitoma to Tanaka, end [118.7, 40.2]; 2510 Shot Tanaka from [118.7, 40.2], outcome Goal. 120 - 118.7 = 1.3 yards from the goal line. | events 2508, 2510 |
| F8 | No Spain player touched the ball. | Events 2503 to 2510 are all Japan events. | events 2503-2510 |
