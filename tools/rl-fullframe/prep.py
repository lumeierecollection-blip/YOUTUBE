#!/usr/bin/env python3
"""Rival Lines full-frame pitch data from StatsBomb open data (events + 360). Nothing is invented.

Usage: prep.py production/<ID>/pitch-spec.json OUT/pitch.js
pitch-spec.json: {"match_id", "competition_id", "season_id", "focus_team", "events": [first_index, last_index],
                  "actions": [{"at": "<plan event name>", "ev": <index>, "until": "<plan event name>"}],
                  "cams": [{"at": "<plan event name>", "events": [indices], "pad": 6}], "labels": {...}}
Writes window.PITCH = {path, frames, actions, cams, teams, match}. Coordinates are StatsBomb 120x80.
Each action animates one logged event (pass, carry, shot) from its location to its end_location, at times set by the narrator.
Players come only from the 360 freeze frame of the event being animated.
"""
import json, sys, urllib.request

BASE = "https://raw.githubusercontent.com/statsbomb/open-data/master/data"


def get(p):
    with urllib.request.urlopen(f"{BASE}/{p}", timeout=120) as r:
        return json.loads(r.read().decode("utf-8"))


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    mid = spec["match_id"]
    ev = get(f"events/{mid}.json")
    t360 = {f["event_uuid"]: f for f in get(f"three-sixty/{mid}.json")}
    match = next(m for m in get(f"matches/{spec['competition_id']}/{spec['season_id']}.json") if m["match_id"] == mid)
    by = {e["index"]: e for e in ev}
    a, b = spec["events"]
    path, frames = [], {}
    for i in range(a, b + 1):
        e = by[i]
        kind = e["type"]["name"]
        sub = e.get("pass") or e.get("carry") or e.get("shot") or {}
        if kind not in ("Pass", "Carry", "Shot") or "end_location" not in sub:
            continue
        path.append({"ev": i, "type": kind, "t": e["timestamp"], "dur": e.get("duration", 0.0),
                     "x": e["location"][0], "y": e["location"][1], "ex": sub["end_location"][0], "ey": sub["end_location"][1],
                     "player": e["player"]["name"], "team": e["team"]["name"],
                     "recipient": sub.get("recipient", {}).get("name", ""),
                     "xg": round(sub.get("statsbomb_xg", 0), 2) if kind == "Shot" else None,
                     "outcome": sub.get("outcome", {}).get("name", "") if kind == "Shot" else ""})
        f = t360.get(e["id"])
        if f:
            frames[i] = [{"x": round(p["location"][0], 2), "y": round(p["location"][1], 2), "mate": p["teammate"], "actor": p["actor"], "keeper": p["keeper"]}
                         for p in f["freeze_frame"]]
    used = {x["ev"] for x in spec["actions"]}
    missing = used - {p["ev"] for p in path}
    if missing:
        raise SystemExit(f"actions reference events with no logged movement: {sorted(missing)}")
    out = {"match": {"home": match["home_team"]["home_team_name"], "away": match["away_team"]["away_team_name"],
                     "home_score": match["home_score"], "away_score": match["away_score"], "date": match["match_date"],
                     "stage": match["competition_stage"]["name"], "competition": match["competition"]["competition_name"]},
           "focus_team": spec["focus_team"], "path": path, "frames": frames, "actions": spec["actions"], "cams": spec["cams"],
           "labels": spec.get("labels", {}), "source": f"StatsBomb open data, match {mid} (events + 360)"}
    open(sys.argv[2], "w", encoding="utf-8").write("window.PITCH=" + json.dumps(out) + ";\n")
    print(f"path {len(path)} moves, {len(frames)} freeze frames, {out['match']['home']} {out['match']['home_score']}-{out['match']['away_score']} {out['match']['away']}")


if __name__ == "__main__":
    main()
