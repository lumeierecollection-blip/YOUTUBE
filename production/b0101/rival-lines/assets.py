#!/usr/bin/env python3
"""Runner: fetch and measure everything the film shows. Football events: Wyscout open log (Pappalardo et al. 2019, CC BY 4.0),
England 2017/18. Photographs: Wikimedia Commons, licence re-read at build time; cut-outs are background removals only (rembg),
no player is altered.   assets.py OUT_FILM_DIR OUT_RECORDS_DIR"""
import sys, json, io, zipfile, re, pathlib, urllib.parse, time, datetime, hashlib
HERE = pathlib.Path(__file__).parent; sys.path.insert(0, str(HERE))
from prep import get, dec, FIG, FREE
film, rec = map(pathlib.Path, sys.argv[1:3]); film.mkdir(parents=True, exist_ok=True); rec.mkdir(parents=True, exist_ok=True)
C = json.loads((HERE / "assets.json").read_text()); NOW = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"); prov = []
files = {}
for art in json.loads(get(FIG)):
    for f in json.loads(get(f"https://api.figshare.com/v2/articles/{art['id']}"))["files"]: files[f["name"]] = f["download_url"]
z = zipfile.ZipFile(io.BytesIO(get(files["events.zip"]))); events = json.loads(z.read(next(n for n in z.namelist() if "England" in n)))
ids = {dec(p["shortName"]): p["wyId"] for p in json.loads(get(files["players.json"]))}
tg = lambda e: {t["id"] for t in e["tags"]}
def goals(name):
    return [{"x": e["positions"][0]["x"], "y": e["positions"][0]["y"], "zone": next((t for t in tg(e) if 1201 <= t <= 1216), 0), "pen": e["subEventName"] == "Penalty",
             "foot": "left" if 401 in tg(e) else "right" if 402 in tg(e) else "other"} for e in events
            if e["playerId"] == ids[name] and 101 in tg(e) and (e["eventName"] == "Shot" or e["subEventName"] in ("Penalty", "Free kick shot"))]
sal, kane = goals("Mohamed Salah"), goals("H. Kane")
actions = [[e["positions"][0]["x"], e["positions"][0]["y"]] for e in events if e["playerId"] == ids["Mohamed Salah"] and e["positions"]]
lane = lambda y: "right" if y > 200 / 3 else "left" if y < 100 / 3 else "middle"   # pitch width split into three equal lanes
facts = {"salah_goals": len(sal), "kane_logged": len(kane), "left_foot": sum(s["foot"] == "left" for s in sal),
         "goals_by_lane": {k: sum(lane(s["y"]) == k for s in sal) for k in ("left", "middle", "right")},
         "right_share": round(sum(lane(a[1]) == "right" for a in actions) / len(actions), 3), "actions": len(actions)}
print(facts); (rec / "checks.json").write_text(json.dumps(facts, indent=1))
assert (facts["salah_goals"], facts["left_foot"], facts["goals_by_lane"]) == (32, 25, {"left": 3, "middle": 26, "right": 3}) and 0.62 < facts["right_share"] < 0.667, "open log disagrees with the narrated numbers"
prov.append({"asset": "Wyscout public match event dataset, England 2017/18", "source_url": "https://doi.org/10.6084/m9.figshare.c.4415000.v2", "creator": "Pappalardo et al.; data collected by Wyscout", "licence": "CC BY 4.0", "retrieved_at": NOW, "restrictions": "attribution required; not StatsBomb data"})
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
        import numpy as np, cv2
        im = remove(im, session=new_session("isnet-general-use"), post_process_mask=False); al = np.array(im)[..., 3]
        n, L, st, _ = cv2.connectedComponentsWithStats((al > 40).astype("uint8")); keep = L == (1 + st[1:, 4].argmax()); arr = np.array(im); arr[..., 3] = np.where(cv2.dilate(keep.astype("uint8"), np.ones((5, 5))) > 0, al, 0); im = Image.fromarray(arr)
        im = im.crop(im.getchannel("A").point(lambda q: 255 if q > 20 else 0).getbbox())
        s = min(1, 1500 / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); im.save(film / f"{k}.png")
    else:
        s = a.get("maxw", 4096) / im.width; im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS) if s < 1 else im; im.save(film / f"{k}.jpg", quality=93)
    cred[k] = f"{v('Artist') or a.get('by', '')}, {v('LicenseShortName')}"
    prov.append({"asset": k, "shows": a["shows"], "source_url": ii["descriptionurl"], "creator": v("Artist"), "licence": v("LicenseShortName"), "licence_url": v("LicenseUrl"), "date": v("DateTimeOriginal"), "retrieved_at": NOW, "changes": a["changes"], "sha256_original": hashlib.sha256(data).hexdigest(), "restrictions": "attribution required; adaptations of BY-SA files keep BY-SA"}); time.sleep(5)
DT = "Data: Wyscout open log, Pappalardo et al. 2019, CC BY 4.0"; ph = lambda *k: "Photo: " + "; ".join(dict.fromkeys(cred[x] for x in k)) + ", Wikimedia Commons"
credits = {"salah": ph("salah"), "salahb": f"{DT}<br>{ph('salahb')}", "kane": f"{DT}<br>{ph('kane')}", "data": f"{DT}. {ph('crowd').replace('Photo', 'Crowd')}"}
(film / "football.json").write_text(json.dumps({"salah_goals": sal, "kane_goals": kane, "actions": actions, "facts": facts, "credits": credits}, ensure_ascii=False))
(rec / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False)); print("assets ok")
