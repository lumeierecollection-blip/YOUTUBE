#!/usr/bin/env python3
"""Recompute every number used in the Rival Lines package from StatsBomb open data.
Usage: compute_stats.py <events-dir> > stats.json   (events-dir holds 69299.json and 69249.json,
fetched from raw.githubusercontent.com/statsbomb/open-data/<commit>/data/events/<id>.json)."""
import json, sys, collections, os
MATCHES = {"69299": "2010-11-29 Barcelona 5-0 Real Madrid (La Liga 2010/2011, Camp Nou)",
           "69249": "2009-05-02 Real Madrid 2-6 Barcelona (La Liga 2008/2009, Bernabeu)"}
out = {"data_source": "StatsBomb open data (github.com/statsbomb/open-data), event files fetched from the master branch via raw.githubusercontent.com on 2026-12-12; a sparse clone of the repo the same day was at commit 4b73468fc5b0f1950f9f66fada70ad3a4f9327cb. The file hashes were not pinned: re-fetch and re-run to confirm.", "matches": {}}
for mid, label in MATCHES.items():
    ev = json.load(open(os.path.join(sys.argv[1], mid + ".json")))
    teams = [e["team"]["name"] for e in ev if e["type"]["name"] == "Starting XI"]
    res = {"label": label, "teams": {}}
    for t in teams:
        te = [e for e in ev if e["team"]["name"] == t]
        passes = [e for e in te if e["type"]["name"] == "Pass"]
        shots = [e for e in te if e["type"]["name"] == "Shot"]
        goals = [s for s in shots if s["shot"]["outcome"]["name"] == "Goal"]
        xs = [x["shot"].get("statsbomb_xg", 0) for x in shots]
        dist = [1.0]
        for p in xs:
            nd = [0.0] * (len(dist) + 1)
            for k, v in enumerate(dist):
                nd[k] += v * (1 - p); nd[k + 1] += v * p
            dist = nd
        ptail = round(sum(dist[len(goals):]), 4)
        res["teams"][t] = {
            "passes": len(passes),
            "passes_complete": sum(1 for p in passes if "outcome" not in p["pass"]),
            "shots": len(shots),
            "xg": round(sum(s["shot"].get("statsbomb_xg", 0) for s in shots), 2),
            "goals": len(goals),
            "p_at_least_actual_goals_given_shot_xg": ptail,
            "pressures": sum(1 for e in te if e["type"]["name"] == "Pressure"),
            "goal_list": [{"minute": g["minute"], "player": g["player"]["name"], "xg": round(g["shot"]["statsbomb_xg"], 2)} for g in goals],
        }
    out["matches"][mid] = res
b = [out["matches"][m]["teams"]["Barcelona"] for m in out["matches"]]
r = [out["matches"][m]["teams"]["Real Madrid"] for m in out["matches"]]
out["two_match_totals"] = {"Barcelona": {"goals": sum(x["goals"] for x in b), "xg": round(sum(x["xg"] for x in b), 2), "shots": sum(x["shots"] for x in b)},
                           "Real Madrid": {"goals": sum(x["goals"] for x in r), "xg": round(sum(x["xg"] for x in r), 2), "shots": sum(x["shots"] for x in r)}}
print(json.dumps(out, indent=1))
