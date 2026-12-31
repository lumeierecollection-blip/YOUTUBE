#!/usr/bin/env python3
"""Topic research from the open Wyscout log: every Belgium goal of World Cup 2018 with each leg's player and positions, and each
player's shots and goals. Prints only public football data."""
import sys, json, io, zipfile, collections
sys.path.insert(0, "platform/seven/hf-library/tools")
from prep import get, dec, FIG
files = {}
for art in json.loads(get(FIG)):
    for f in json.loads(get(f"https://api.figshare.com/v2/articles/{art['id']}"))["files"]: files[f["name"]] = f["download_url"]
nm = {p["wyId"]: dec(p["shortName"]) for p in json.loads(get(files["players.json"]))}
def zj(z, hint):
    z = zipfile.ZipFile(io.BytesIO(get(files[z]))); return json.loads(z.read(next(n for n in z.namelist() if hint in n)))
matches, events = zj("matches.zip", "World_Cup"), zj("events.zip", "World_Cup")
lab = {m["wyId"]: dec(m["label"]) for m in matches}
teams = {t["wyId"]: dec(t["name"]) for t in json.loads(get(files["teams.json"]))}
bel = next(k for k, v in teams.items() if v == "Belgium")
mids = [m for m in lab if "Belgium" in lab[m]]
P = {"1H": 0, "2H": 1, "E1": 2, "E2": 3, "P": 4}
for m in sorted(mids):
    ev = sorted([e for e in events if e["matchId"] == m and e["matchPeriod"] != "P"], key=lambda e: (P[e["matchPeriod"]], e["eventSec"]))
    print("MATCH", lab[m], "players", "De Bruyne played" if any(nm.get(e["playerId"]) == "K. De Bruyne" for e in ev) else "no De Bruyne")
    for i, e in enumerate(ev):
        tags = {t["id"] for t in e["tags"]}
        if 102 in tags and e["eventName"] != "Save attempt": print("OWNGOAL", e["matchPeriod"], int(e["eventSec"]), nm.get(e["playerId"]), teams[e["teamId"]])
        if 101 not in tags or e["eventName"] == "Save attempt": continue
        print("GOAL", e["matchPeriod"], int(e["eventSec"] // 60), teams[e["teamId"]], nm.get(e["playerId"]))
        if e["teamId"] != bel: continue
        for p in reversed(ev[max(0, i - 9):i + 1]):
            if e["eventSec"] - p["eventSec"] > 20 or p["matchPeriod"] != e["matchPeriod"]: break
            print("  LEG", p["id"], nm.get(p["playerId"]), teams[p["teamId"]], p["subEventName"], [[q["x"], q["y"]] for q in p["positions"]])
for who in ("K. De Bruyne", "R. Lukaku", "E. Hazard"):
    s = [e for e in events if nm.get(e["playerId"]) == who and e["matchPeriod"] != "P" and (e["eventName"] == "Shot" or e["subEventName"] in ("Penalty", "Free kick shot"))]
    g = [e for e in s if 101 in {t["id"] for t in e["tags"]}]
    print("SHOTS", who, len(s), "goals", len(g), "penalties", sum(x["subEventName"] == "Penalty" for x in g), "shot-only", sum(x["eventName"] == "Shot" for x in s))
    print("ASSISTS", who, [lab[e["matchId"]] for e in events if nm.get(e["playerId"]) == who and 301 in {t["id"] for t in e["tags"]}])
