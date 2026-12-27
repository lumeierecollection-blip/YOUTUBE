#!/usr/bin/env python3
"""Rival Lines final (issue #41): compute every number the script may use from the Wyscout public dataset
(Pappalardo et al. 2019, CC BY 4.0), match 2058017 (France 4-2 Croatia, 15 July 2018). Writes OUT/stats.json.
Read-only analysis: nothing here is drawn; it decides which claims the data supports. Usage: stats.py OUT"""
import collections, io, json, os, re, statistics, sys, urllib.request, zipfile

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "rival-lines-final/1.0 (GitHub Actions; public research use)"}
get = lambda u, b=False: (lambda r: r if b else json.loads(r))(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300).read())
dec = lambda s: re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), s)
files = {}
for a in get("https://api.figshare.com/v2/collections/4415000/articles?page_size=100"):
    for f in get(f"https://api.figshare.com/v2/articles/{a['id']}")["files"]:
        files[f["name"]] = f["download_url"]
zj = lambda zn, hint: json.loads((lambda z: z.read(next(n for n in z.namelist() if hint in n)))(zipfile.ZipFile(io.BytesIO(get(files[zn], True)))))
matches, events = zj("matches.zip", "World_Cup"), zj("events.zip", "World_Cup")
players = {p["wyId"]: dec(p["shortName"]) for p in get(files["players.json"])}
teams = {t["wyId"]: t["name"] for t in get(files["teams.json"]) if t.get("type") == "national"}
M = next(m for m in matches if m["wyId"] == 2058017)
ev = sorted([e for e in events if e["matchId"] == 2058017], key=lambda e: (e["matchPeriod"], e["eventSec"]))
S = {"match": {k: M.get(k) for k in ("label", "date", "venue", "duration", "winner")}, "teamsData_keys": {}, "teams": {}}
for tid, td in M["teamsData"].items():
    S["teamsData_keys"][teams.get(int(tid), tid)] = {k: (sorted(v.keys()) if isinstance(v, dict) else v) for k, v in td.items()}
for tid in {e["teamId"] for e in ev}:
    P = [e for e in ev if e["teamId"] == tid and e["eventName"] == "Pass"]
    FK = [e for e in ev if e["teamId"] == tid and e["eventName"] == "Free Kick"]
    acc = [e for e in P if any(t["id"] == 1801 for t in e["tags"])]
    gain = [e["positions"][1]["x"] - e["positions"][0]["x"] for e in P if len(e["positions"]) > 1]
    S["teams"][teams[tid]] = {
        "pass_events": len(P), "accurate": len(acc), "inaccurate": len(P) - len(acc),
        "pass_subevents": dict(collections.Counter(e["subEventName"] for e in P)),
        "free_kick_subevents": dict(collections.Counter(e["subEventName"] for e in FK)),
        "pass_events_by_half": dict(collections.Counter(e["matchPeriod"] for e in P)),
        "mean_x_gain_per_pass": round(statistics.mean(gain), 2), "median_x_gain": statistics.median(gain),
        "forward_share_gain_gt_0": round(sum(g > 0 for g in gain) / len(gain), 3),
        "passes_gain_ge_25": sum(g >= 25 for g in gain), "passes_gain_ge_40": sum(g >= 40 for g in gain),
        "passes_ending_final_third": sum(1 for e in P if len(e["positions"]) > 1 and e["positions"][1]["x"] >= 66.7),
        "accurate_ending_final_third": sum(1 for e in acc if e["positions"][1]["x"] >= 66.7),
        "passes_starting_own_half": sum(1 for e in P if e["positions"][0]["x"] < 50),
        "shots": sum(1 for e in ev if e["teamId"] == tid and e["eventName"] == "Shot"),
        "all_events": sum(1 for e in ev if e["teamId"] == tid),
        "event_names": dict(collections.Counter(e["eventName"] for e in ev if e["teamId"] == tid)),
    }
# every event around the third goal, both teams, in order
row = lambda e: {"id": e["id"], "team": teams[e["teamId"]], "player": players.get(e["playerId"], e["playerId"]), "event": e["eventName"], "sub": e["subEventName"],
                 "period": e["matchPeriod"], "sec": round(e["eventSec"], 2), "pos": e["positions"], "tags": [t["id"] for t in e["tags"]]}
S["third_goal_window"] = [row(e) for e in ev if e["matchPeriod"] == "2H" and 770 <= e["eventSec"] <= 820]
S["goals"] = [row(e) for e in ev if any(t["id"] in (101, 102) for t in e["tags"])]
json.dump(S, open(f"{OUT}/stats.json", "w"), indent=1, ensure_ascii=False)
print(json.dumps({k: {kk: v[kk] for kk in ("pass_events", "accurate", "mean_x_gain_per_pass", "passes_ending_final_third", "shots")} for k, v in S["teams"].items()}, indent=1))
