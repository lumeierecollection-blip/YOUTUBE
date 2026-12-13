#!/usr/bin/env python3
"""Full shot-by-shot list (location, player, minute, xG, outcome) for the two Clasicos used by the Rival Lines
pitch Short (claude/rl-pitch-shorts). Re-fetch the inputs and re-run to confirm, same as compute_stats.py in this
directory: fetch the two event files first (hashes not pinned, per PACKAGE.md):
  curl -o 69299.json https://raw.githubusercontent.com/statsbomb/open-data/master/data/events/69299.json
  curl -o 69249.json https://raw.githubusercontent.com/statsbomb/open-data/master/data/events/69249.json
then: python fetch_shots.py   (writes shots-full.json next to the two event files)
Output totals were checked against compute_stats.py's stats.json (same event files, same two matches) and match
exactly: 69299 Barcelona 14 shots/2.77 xG/5 goals, Real Madrid 5 shots/0.13 xG/0 goals; 69249 Barcelona 17
shots/2.27 xG/6 goals, Real Madrid 5 shots/0.67 xG/2 goals. The committed copy, data/rival-lines/clasicos-shots.json,
was produced this way on 2026-12-13 (fetched directly from raw.githubusercontent.com, master branch, that date).
Limit stated: StatsBomb's own xG model, not a measurement; see PACKAGE.md for what two matches can and cannot show."""
import json
MATCHES = {
 "69299": {"label": "2010-11-29 Barcelona 5-0 Real Madrid (La Liga 2010/2011, Camp Nou)", "home": "Barcelona", "away": "Real Madrid", "date": "2010-11-29"},
 "69249": {"label": "2009-05-02 Real Madrid 2-6 Barcelona (La Liga 2008/2009, Bernabeu)", "home": "Real Madrid", "away": "Barcelona", "date": "2009-05-02"},
}
allshots = {}
for mid, info in MATCHES.items():
    ev = json.load(open(f"{mid}.json", encoding="utf8"))
    shots = [e for e in ev if e["type"]["name"] == "Shot"]
    out = []
    for s in shots:
        sh = s["shot"]
        out.append({
            "minute": s["minute"], "second": s["second"],
            "team": s["team"]["name"],
            "player": s["player"]["name"],
            "x": round(s["location"][0], 1), "y": round(s["location"][1], 1),
            "xg": round(sh.get("statsbomb_xg", 0), 3),
            "outcome": sh["outcome"]["name"],
            "body_part": sh.get("body_part", {}).get("name"),
            "technique": sh.get("technique", {}).get("name"),
        })
    out.sort(key=lambda r: (r["minute"], r["second"]))
    allshots[mid] = {"info": info, "shots": out}
    print(mid, info["label"], "shots:", len(out), "goals:", sum(1 for x in out if x["outcome"]=="Goal"))
json.dump(allshots, open("shots-full.json", "w"), indent=1)
