#!/usr/bin/env python3
"""Runner: fetch and measure everything the film shows. Football events come from the Wyscout open log (Pappalardo et al. 2019,
CC BY 4.0) and are looked up by event id; photographs from Wikimedia Commons with the licence re-read at build time; cut-outs are
background removals only (rembg/isnet), no player is altered.   assets.py TOPIC_DIR OUT_FILM_DIR OUT_RECORDS_DIR"""
import sys, json, io, zipfile, re, pathlib, urllib.parse, time, datetime, hashlib
HERE = pathlib.Path(__file__).parent; sys.path.insert(0, "platform/seven/hf-library/tools")
TOPIC = pathlib.Path(sys.argv[1]); TP = json.loads((TOPIC / "topic.json").read_text()); CL = TP["claims"]
from prep import get, dec, FIG, FREE
film, rec = map(pathlib.Path, sys.argv[2:4]); film.mkdir(parents=True, exist_ok=True); rec.mkdir(parents=True, exist_ok=True)
C = json.loads((TOPIC / "assets.json").read_text()); NOW = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"); prov = []
# ---- data
files = {}
for art in json.loads(get(FIG)):
    for f in json.loads(get(f"https://api.figshare.com/v2/articles/{art['id']}"))["files"]: files[f["name"]] = f["download_url"]
def zj(z, hint):
    z = zipfile.ZipFile(io.BytesIO(get(files[z]))); return json.loads(z.read(next(n for n in z.namelist() if hint in n)))
matches, events = zj("matches.zip", TP["competition"]), zj("events.zip", TP["competition"])
nm = {p["wyId"]: dec(p["shortName"]) for p in json.loads(get(files["players.json"]))}
lab = {m["wyId"]: dec(m["label"]) for m in matches}; ev = {e["id"]: e for e in events}
tg = lambda e: {t["id"] for t in e["tags"]}
zone = lambda e: next((t for t in tg(e) if 1201 <= t <= 1216), 0)
def shot(e):
    t = tg(e); return {"id": e["id"], "match": lab[e["matchId"]], "x": e["positions"][0]["x"], "y": e["positions"][0]["y"], "zone": 0 if 2101 in t else zone(e), "on": 1801 in t, "goal": 101 in t, "pen": e["subEventName"] == "Penalty"}
HN, RN = TP["hero"]["name"], TP["rival"]["name"]
gi = [shot(e) for e in events if nm.get(e["playerId"]) == HN and (e["eventName"] == "Shot" or e["subEventName"] == "Free kick shot") and e["matchPeriod"] != "P"]
ka = [shot(e) for e in events if nm.get(e["playerId"]) == RN and e["matchPeriod"] != "P" and (e["eventName"] == "Shot" or e["subEventName"] in ("Penalty", "Free kick shot")) and 101 in tg(e)]
# every number the script and the screen state is checked against the log; a wrong one stops the render
assert len(gi) == CL["hero_shots"] and sum(s["goal"] for s in gi) == CL["hero_goals"], ("hero shots/goals", len(gi), sum(s["goal"] for s in gi))
assert len(ka) == CL["rival_goals"] and sum(s["pen"] for s in ka) == CL["rival_penalties"], ("rival goals", len(ka))
team = CL["team"]
one = sorted(l for l in lab.values() if team in l and abs(int(re.search(r"(\d) - (\d)", l)[1]) - int(re.search(r"(\d) - (\d)", l)[2])) == 1)
assert one == sorted(CL["one_goal_matches"]), one
moves = json.loads((TOPIC / "moves.json").read_text())
for m in moves:
    for l in m["legs"]:
        if not l["id"]:  # "resolve": the next logged event of that player after a known one (e.g. an own-goal shot the log credits oddly)
            r = l["resolve"]; a0 = ev[r["after"]]; l["id"] = next(q["id"] for q in sorted(events, key=lambda q: q["eventSec"]) if q["matchId"] == a0["matchId"] and q["matchPeriod"] == a0["matchPeriod"] and nm.get(q["playerId"]) == l["player"] and 0 < q["eventSec"] - a0["eventSec"] < 8)
            l["from"] = r["from"]; l["zone"] = r["zone"]
        e = ev[l["id"]]; assert nm[e["playerId"]] == l["player"], (l, nm[e["playerId"]]); assert lab[e["matchId"]] == m["match"], l
        p = e["positions"]; l["from"] = l.get("from") or [p[0]["x"], p[0]["y"]]
        if not l.get("goal"): l["to"] = l.get("to") or [p[1]["x"], p[1]["y"]]
        else: l["zone"] = l.get("zone") or zone(e); assert l["zone"], (l, sorted(tg(e)))
(rec / "checks.json").write_text(json.dumps({"hero_shots": gi, "rival_goals": ka, "one_goal_matches": one}, indent=1, ensure_ascii=False))
prov.append({"asset": "Wyscout public match event dataset, " + TP["competition"].replace("_", " "), "source_url": "https://doi.org/10.6084/m9.figshare.c.4415000.v2", "creator": "Pappalardo, Cintia, Rossi, Massucco, Ferragina, Pedreschi, Giannotti; data collected by Wyscout", "licence": "CC BY 4.0", "licence_evidence": "Data descriptor, Scientific Data 6:236 (2019), https://doi.org/10.1038/s41597-019-0247-7", "retrieved_at": NOW, "restrictions": "attribution required; not StatsBomb data"})
# ---- photos
from PIL import Image; A = "https://commons.wikimedia.org/w/api.php?"; cred = {}
for k, a in C["photos"].items():
    for i in range(8):
        js = json.loads(get(A + urllib.parse.urlencode({"action": "query", "titles": a["title"], "prop": "imageinfo", "iiprop": "url|size|extmetadata", "format": "json"})))
        if "query" in js: break
        time.sleep(15 * (i + 1))
    ii = next(iter(js["query"]["pages"].values()))["imageinfo"][0]; md = ii["extmetadata"]; v = lambda q: re.sub(r"<[^>]+>", "", (md.get(q) or {}).get("value", "")).strip()
    assert FREE.match(v("LicenseShortName")), (k, v("LicenseShortName"))
    data = get(ii["url"].split("?")[0]); im = Image.open(io.BytesIO(data)).convert("RGB")
    if a.get("crop"): w, h = im.size; im = im.crop([round(q * s) for q, s in zip(a["crop"], (w, h, w, h))])
    if a.get("cut"):
        from rembg import remove, new_session
        import numpy as np
        im = remove(im, session=new_session("isnet-general-use"), post_process_mask=False); al = np.array(im)[..., 3]
        import cv2
        n, L, st, _ = cv2.connectedComponentsWithStats((al > 40).astype("uint8")); keep = L == (1 + st[1:, 4].argmax()); arr = np.array(im); arr[..., 3] = np.where(cv2.dilate(keep.astype("uint8"), np.ones((5, 5))) > 0, al, 0); im = Image.fromarray(arr)
        im = im.crop(im.getchannel("A").point(lambda q: 255 if q > 20 else 0).getbbox())
        s = min(1, 1500 / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); im.save(film / f"{k}.png")
    else:
        s = a.get("maxw", 4096) / im.width; im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS) if s < 1 else im; im.save(film / f"{k}.{a.get('ext', 'jpg')}", quality=93)
    cred[k] = f"{a['by']}, {v('LicenseShortName')}"
    prov.append({"asset": k, "shows": a["shows"], "source_url": ii["descriptionurl"], "creator": v("Artist"), "licence": v("LicenseShortName"), "licence_url": v("LicenseUrl"), "date": v("DateTimeOriginal"), "retrieved_at": NOW, "changes": a["changes"], "sha256_original": hashlib.sha256(data).hexdigest(), "restrictions": "attribution required; adaptations of BY-SA files keep BY-SA"}); time.sleep(2)
DT = "Data: Wyscout open log, Pappalardo et al. 2019, CC BY 4.0"; ph = lambda *k: "Photo: " + "; ".join(dict.fromkeys(cred[x] for x in k)) + ", Wikimedia Commons"
S = TP.get("support"); K = TP["credit_keys"]
credits = {"trophy": ph(K["trophy"]), "hero": f"{DT}<br>{ph(K['hero'])}", "rival": f"{DT}<br>{ph(K['rival'])}", "support": f"{DT}<br>{ph(S['credit'])}" if S else DT, "both": ph(K["hero"], K["rival"]), "data": f"{DT}. {ph('crowd').replace('Photo', 'Crowd')}"}
(film / "football.json").write_text(json.dumps({"hero_shots": gi, "rival_goals": ka, "moves": moves, "credits": credits}, ensure_ascii=False))
(rec / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False)); print("assets ok", [p["asset"] for p in prov])

(film / "topic.json").write_text(json.dumps(TP, ensure_ascii=False))
