#!/usr/bin/env python3
"""Topic research from the open Wyscout log: for two tournaments, every team's goals with the chain of team-mates that led to each,
and each player's shots and goals. Prints only public football data."""
import sys, json, io, zipfile, collections
sys.path.insert(0, "platform/seven/hf-library/tools")
from prep import get, dec, FIG
files = {}
for art in json.loads(get(FIG)):
    for f in json.loads(get(f"https://api.figshare.com/v2/articles/{art['id']}"))["files"]: files[f["name"]] = f["download_url"]
nm = {p["wyId"]: dec(p["shortName"]) for p in json.loads(get(files["players.json"]))}
def zj(z, hint):
    z = zipfile.ZipFile(io.BytesIO(get(files[z]))); return json.loads(z.read(next(n for n in z.namelist() if hint in n)))
for comp in ("World_Cup", "European_Championship"):
    matches, events = zj("matches.zip", comp), zj("events.zip", comp); lab = {m["wyId"]: dec(m["label"]) for m in matches}
    print("=== ", comp)
    by = collections.defaultdict(list)
    for e in events: by[(e["matchId"], e["matchPeriod"])].append(e)
    stats = collections.defaultdict(lambda: [0, 0])
    for k, ev in by.items():
        ev.sort(key=lambda e: e["eventSec"])
        for i, e in enumerate(ev):
            tags = {t["id"] for t in e["tags"]}
            if e["matchPeriod"] == "P" or not (e["eventName"] == "Shot" or e["subEventName"] in ("Penalty", "Free kick shot")): continue
            s = stats[nm.get(e["playerId"])]; s[0] += 1
            if 101 not in tags: continue
            s[1] += 1
            chain = []
            for p in reversed(ev[:i]):
                if e["eventSec"] - p["eventSec"] > 15 or len(chain) >= 5: break
                if p["teamId"] == e["teamId"] and p["playerId"]: chain.append(f"{p['id']}:{nm.get(p['playerId'])}:{p['subEventName']}")
            print(f"GOAL {lab[e['matchId']]} | {nm.get(e['playerId'])} {e['id']} {e['subEventName']} | " + " < ".join(chain))
    for n, (sh, g) in sorted(stats.items(), key=lambda x: -x[1][0])[:25]: print("SHOTS", n, sh, g)
