#!/usr/bin/env python3
"""Runner: fetch everything the film shows. Photographs: Wikimedia Commons, licence re-read at build time; cut-outs are background removals only (rembg),
no player is altered.   assets.py OUT_FILM_DIR OUT_RECORDS_DIR"""
import sys, json, io, zipfile, re, pathlib, urllib.parse, time, datetime, hashlib
HERE = pathlib.Path(__file__).parent; sys.path.insert(0, str(HERE))
from prep import get, dec, FIG, FREE
film, rec = map(pathlib.Path, sys.argv[1:3]); film.mkdir(parents=True, exist_ok=True); rec.mkdir(parents=True, exist_ok=True)
C = json.loads((HERE / "assets.json").read_text()); NOW = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"); prov = []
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
ph = lambda *k: "Photo: " + "; ".join(dict.fromkeys(cred[x] for x in k)) + ", Wikimedia Commons"
credits = {"messi": ph("messi"), "ronaldinho": ph("ronaldinho"), "both": ph("messi", "ronaldinho"), "data": "Pitch lines are drawings, not tracking data. The crowd is from another match. " + ph("crowd").replace("Photo", "Crowd")}
(film / "football.json").write_text(json.dumps({"credits": credits}, ensure_ascii=False))
(rec / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False)); print("assets ok")
