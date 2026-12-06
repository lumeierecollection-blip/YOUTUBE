# Rival Lines recovery episodes (Dec 2026): half-time comebacks, favourites by odds, shots.
# Input: football-data.co.uk England Premier League CSVs (E0), seasons 1993/94-2025/26, downloaded 2026-12-07 to ./fd/E0_SSSS.csv
# Output: pl-more.json. Every number in the three episodes is read from that file.
import csv, glob, io, json, sys

rows = []
for f in sorted(glob.glob("fd/E0_*.csv")):
    s = f[-8:-4]
    txt = open(f, encoding="utf-8-sig", errors="replace").read()
    for r in csv.DictReader(io.StringIO(txt)):
        if not r.get("FTR") or r.get("FTHG", "") == "":
            continue
        r["_s"] = s
        rows.append(r)

def f(r, k):
    v = r.get(k, "")
    try:
        return float(v) if v != "" else None
    except ValueError:
        return None

def pct(a, n):
    return round(100 * a / n, 1) if n else None

out = {"_source": "football-data.co.uk England Premier League results CSVs (E0), downloaded 2026-12-07; computed by pl-more-compute.py", "n_matches": len(rows)}
seasons = sorted({r["_s"] for r in rows}, key=lambda s: (int(s[:2]) + 0 if int(s[:2]) < 90 else int(s[:2]) - 100, s))
out["first_season"], out["last_season"] = seasons[0], seasons[-1]

# ---- A. half-time -> full-time
ht = [r for r in rows if r.get("HTR") in ("H", "D", "A")]
out["ht_n"] = len(ht)
out["ht_seasons"] = sorted({r["_s"] for r in ht}, key=lambda s: seasons.index(s))[:1] + sorted({r["_s"] for r in ht}, key=lambda s: seasons.index(s))[-1:]
lead = trail = level = 0
lead_w = lead_d = lead_l = 0
trail_w = trail_d = trail_l = 0
level_w = level_d = level_l = 0
one_lead_w = one_lead_n = 0
for r in ht:
    for side in ("H", "A"):
        opp = "A" if side == "H" else "H"
        hg, ag = f(r, "HTHG"), f(r, "HTAG")
        if hg is None:
            continue
        my, their = (hg, ag) if side == "H" else (ag, hg)
        res = r["FTR"]
        won, lost = res == side, res == opp
        if my > their:
            lead += 1
            lead_w += won; lead_l += lost; lead_d += (not won and not lost)
            if my - their == 1:
                one_lead_n += 1; one_lead_w += won
        elif my < their:
            trail += 1
            trail_w += won; trail_l += lost; trail_d += (not won and not lost)
        else:
            level += 1
            level_w += won; level_l += lost; level_d += (not won and not lost)
out["ht"] = {
    "teams_leading": {"n": lead, "win": pct(lead_w, lead), "draw": pct(lead_d, lead), "loss": pct(lead_l, lead)},
    "teams_trailing": {"n": trail, "win": pct(trail_w, trail), "draw": pct(trail_d, trail), "loss": pct(trail_l, trail), "wins": trail_w, "draws": trail_d},
    "teams_level": {"n": level, "win": pct(level_w, level), "draw": pct(level_d, level), "loss": pct(level_l, level)},
    "one_goal_lead": {"n": one_lead_n, "win": pct(one_lead_w, one_lead_n)},
}
# home vs away trailing at half-time
for side, opp, key in (("H", "A", "home_trailing"), ("A", "H", "away_trailing")):
    n = w = d = 0
    for r in ht:
        hg, ag = f(r, "HTHG"), f(r, "HTAG")
        my, their = (hg, ag) if side == "H" else (ag, hg)
        if my < their:
            n += 1; w += r["FTR"] == side; d += r["FTR"] == "D"
    out["ht"][key] = {"n": n, "win": pct(w, n), "draw": pct(d, n), "wins": w}
# trailing by exactly one at half-time
n = w = d = 0
for r in ht:
    for side in ("H", "A"):
        hg, ag = f(r, "HTHG"), f(r, "HTAG")
        my, their = (hg, ag) if side == "H" else (ag, hg)
        if their - my == 1:
            n += 1; w += r["FTR"] == side; d += r["FTR"] == "D"
out["ht"]["trailing_by_one"] = {"n": n, "win": pct(w, n), "draw": pct(d, n)}
# trailing by two or more
n = w = d = 0
for r in ht:
    for side in ("H", "A"):
        hg, ag = f(r, "HTHG"), f(r, "HTAG")
        my, their = (hg, ag) if side == "H" else (ag, hg)
        if their - my >= 2:
            n += 1; w += r["FTR"] == side; d += r["FTR"] == "D"
out["ht"]["trailing_by_two_plus"] = {"n": n, "win": pct(w, n), "draw": pct(d, n), "wins": w}

# ---- B. favourites by bookmaker odds (Bet365 H/D/A, normalised)
fav = []
for r in rows:
    h, d, a = f(r, "B365H"), f(r, "B365D"), f(r, "B365A")
    if not (h and d and a):
        continue
    ih, idr, ia = 1 / h, 1 / d, 1 / a
    tot = ih + idr + ia
    probs = {"H": ih / tot, "D": idr / tot, "A": ia / tot}
    side = "H" if h < a else "A"
    fav.append({"p": probs[side], "won": r["FTR"] == side, "draw": r["FTR"] == "D", "odds": min(h, a), "s": r["_s"], "side": side})
out["fav_n"] = len(fav)
out["fav_seasons"] = [min((x["s"] for x in fav), key=lambda s: seasons.index(s)), max((x["s"] for x in fav), key=lambda s: seasons.index(s))]
out["fav_overall"] = {"win": pct(sum(x["won"] for x in fav), len(fav)), "draw": pct(sum(x["draw"] for x in fav), len(fav)), "loss": pct(sum((not x["won"]) and (not x["draw"]) for x in fav), len(fav))}
bins = [(0.0, 0.45), (0.45, 0.55), (0.55, 0.65), (0.65, 0.75), (0.75, 1.01)]
out["fav_bins"] = []
for lo, hi in bins:
    xs = [x for x in fav if lo <= x["p"] < hi]
    out["fav_bins"].append({"lo": round(lo * 100), "hi": min(round(hi * 100), 100), "n": len(xs), "implied": pct(sum(x["p"] for x in xs), len(xs)) if xs else None,
                            "win": pct(sum(x["won"] for x in xs), len(xs)), "draw": pct(sum(x["draw"] for x in xs), len(xs)), "loss": pct(sum((not x["won"]) and (not x["draw"]) for x in xs), len(xs))})
big = [x for x in fav if x["odds"] <= 1.25]
out["fav_big"] = {"n": len(big), "win": pct(sum(x["won"] for x in big), len(big)), "not_win": len(big) - sum(x["won"] for x in big), "max_odds": 1.25}
# favourite win rate by decade-ish blocks
blocks = [("2002/03-2009/10", "0203", "0910"), ("2010/11-2019/20", "1011", "1920"), ("2020/21-2025/26", "2021", "2526")]
out["fav_blocks"] = []
for name, a0, b0 in blocks:
    xs = [x for x in fav if seasons.index(a0) <= seasons.index(x["s"]) <= seasons.index(b0)]
    out["fav_blocks"].append({"name": name, "n": len(xs), "win": pct(sum(x["won"] for x in xs), len(xs))})
# underdog win: team with the longest odds wins
dog = 0
for r in rows:
    h, d, a = f(r, "B365H"), f(r, "B365D"), f(r, "B365A")
    if not (h and d and a):
        continue
    side = "H" if h > a else "A"
    dog += r["FTR"] == side
out["underdog_win"] = pct(dog, len(fav))
# calibration summary: |implied - actual| in the bins is read from fav_bins

# ---- C. shots
sh = []
for r in rows:
    hs, as_, hst, ast = f(r, "HS"), f(r, "AS"), f(r, "HST"), f(r, "AST")
    if hs is None or as_ is None:
        continue
    sh.append((r, hs, as_, hst, ast))
out["shots_n"] = len(sh)
out["shots_seasons"] = [min((x[0]["_s"] for x in sh), key=lambda s: seasons.index(s)), max((x[0]["_s"] for x in sh), key=lambda s: seasons.index(s))]
more_w = more_d = more_l = more_n = 0
for r, hs, as_, hst, ast in sh:
    if hs == as_:
        continue
    side = "H" if hs > as_ else "A"
    more_n += 1
    more_w += r["FTR"] == side
    more_d += r["FTR"] == "D"
    more_l += r["FTR"] not in (side, "D")
out["more_shots"] = {"n": more_n, "win": pct(more_w, more_n), "draw": pct(more_d, more_n), "loss": pct(more_l, more_n), "loss_n": more_l}
# 1.5x more shots or more
w = d = l = n = 0
for r, hs, as_, hst, ast in sh:
    hi, lo = (hs, as_) if hs >= as_ else (as_, hs)
    side = "H" if hs >= as_ else "A"
    if hi >= 2 * max(lo, 1) and hi > lo:
        n += 1; w += r["FTR"] == side; d += r["FTR"] == "D"; l += r["FTR"] not in (side, "D")
out["double_shots"] = {"n": n, "win": pct(w, n), "draw": pct(d, n), "loss": pct(l, n), "loss_n": l}
# shots on target
w = d = l = n = 0
for r, hs, as_, hst, ast in sh:
    if hst is None or ast is None or hst == ast:
        continue
    side = "H" if hst > ast else "A"
    n += 1; w += r["FTR"] == side; d += r["FTR"] == "D"; l += r["FTR"] not in (side, "D")
out["more_sot"] = {"n": n, "win": pct(w, n), "draw": pct(d, n), "loss": pct(l, n)}
# shots per goal
tot_s = sum(hs + as_ for _, hs, as_, _, _ in sh)
tot_g = sum(f(r, "FTHG") + f(r, "FTAG") for r, *_ in sh)
out["shots_per_goal"] = round(tot_s / tot_g, 1)
tot_st = sum((hst or 0) + (ast or 0) for _, _, _, hst, ast in sh if hst is not None and ast is not None)
tot_g2 = sum(f(r, "FTHG") + f(r, "FTAG") for r, _, _, hst, ast in sh if hst is not None and ast is not None)
out["sot_per_goal"] = round(tot_st / tot_g2, 1)
# average shots by result for the winner/loser
ws = ls = nw = 0
for r, hs, as_, hst, ast in sh:
    if r["FTR"] == "H":
        ws += hs; ls += as_; nw += 1
    elif r["FTR"] == "A":
        ws += as_; ls += hs; nw += 1
out["avg_shots_winner"], out["avg_shots_loser"] = round(ws / nw, 1), round(ls / nw, 1)
# winners with fewer shots by season share
fewer = {}
for r, hs, as_, hst, ast in sh:
    if hs == as_ or r["FTR"] == "D":
        continue
    win_side = r["FTR"]
    more_side = "H" if hs > as_ else "A"
    fewer.setdefault(r["_s"], [0, 0])
    fewer[r["_s"]][0] += 1
    fewer[r["_s"]][1] += win_side != more_side
out["winner_fewer_shots_pct_all"] = pct(sum(v[1] for v in fewer.values()), sum(v[0] for v in fewer.values()))
# a few concrete matches: biggest shot gap in a match the shooter lost
best = None
for r, hs, as_, hst, ast in sh:
    for side, mine, theirs in (("H", hs, as_), ("A", as_, hs)):
        if r["FTR"] not in (side, "D") and mine - theirs > (best[0] if best else 0):
            best = (mine - theirs, r["_s"], r["HomeTeam"], r["AwayTeam"], int(r["FTHG"]), int(r["FTAG"]), int(hs), int(as_), r.get("Date"))
out["biggest_shot_gap_lost"] = best

# ---- named examples read straight from the rows (for the narration)
best_cb = []
for r in ht:
    hg, ag = f(r, "HTHG"), f(r, "HTAG")
    fh, fa = f(r, "FTHG"), f(r, "FTAG")
    if r["FTR"] == "H" and ag - hg >= 2:
        best_cb.append((ag - hg, r["_s"], r["Date"], r["HomeTeam"], r["AwayTeam"], int(hg), int(ag), int(fh), int(fa)))
    if r["FTR"] == "A" and hg - ag >= 2:
        best_cb.append((hg - ag, r["_s"], r["Date"], r["HomeTeam"], r["AwayTeam"], int(hg), int(ag), int(fh), int(fa)))
best_cb.sort(key=lambda x: (-x[0], x[1]))
out["comebacks_biggest"] = [list(x) for x in best_cb[:6]]
out["comebacks_from_two_plus_n"] = len(best_cb)
out["ht_level_to_win_any"] = out["ht"]["teams_level"]["win"]

# trailing-team win rate by season (half-time score available from 1995/96)
by = {}
for r in ht:
    hg, ag = f(r, "HTHG"), f(r, "HTAG")
    if hg == ag:
        continue
    side = "H" if hg < ag else "A"
    b = by.setdefault(r["_s"], [0, 0])
    b[0] += 1; b[1] += r["FTR"] == side
ss = [s for s in seasons if s in by]
out["ht_trail_seasons"] = [s[:2] + "/" + s[2:] for s in ss]
out["ht_trail_win_by_season"] = [pct(by[s][1], by[s][0]) for s in ss]
# seasons list
out["seasons"] = seasons
json.dump(out, open("pl-more.json", "w"), indent=1)
for k, v in out.items():
    if k != "seasons":
        print(k, v)
