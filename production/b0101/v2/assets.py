#!/usr/bin/env python3
"""Runner: fetch every photograph a film names from Wikimedia Commons (licence read and recorded), cut backgrounds with
rembg where asked. usage: assets.py films/<id>/film.json OUTDIR"""
import io, json, pathlib, re, sys, time, requests
from PIL import Image
F = json.load(open(sys.argv[1])); O = pathlib.Path(sys.argv[2]); O.mkdir(parents=True, exist_ok=True)
S = requests.Session(); S.headers["User-Agent"] = "documentary-asset-fetch/1.0"
def get(u, **p):
    for i in range(7):
        try:
            r = S.get(u, params=p or None, timeout=90)
            if r.status_code == 200: return r
        except requests.RequestException as e:  # dropped connection: try again
            r = type("R", (), {"status_code": type(e).__name__})
        time.sleep(6 * (i + 1))
    raise SystemExit(f"{u} {r.status_code}")
prov = {}
for name, c in F["images"].items():
    p = next(iter(get("https://commons.wikimedia.org/w/api.php", action="query", prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=1600, format="json", titles=c["file"]).json()["query"]["pages"].values()))
    i = p["imageinfo"][0]; m = i.get("extmetadata", {}); g = lambda k: re.sub("<[^>]+>", "", m.get(k, {}).get("value") or "").strip()[:160]
    lic = g("LicenseShortName")
    if not re.match(r"(public domain|pd|cc0|cc by(-sa)? ?[\d.]*|no restrictions|attribution)", lic, re.I): raise SystemExit(f"{name}: licence not free: {lic!r}")
    im = Image.open(io.BytesIO(get(i.get("thumburl") or i["url"]).content))
    if c.get("crop"):
        x0, y0, x1, y1 = c["crop"]; im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    flat = im.convert("RGB"); flat.thumbnail((1600, 1600)); flat.save(O / f"{name}.jpg", quality=92)
    if c.get("cut"):  # the cut-out is saved beside the flat print
        from rembg import remove
        im = remove(im.convert("RGBA")); im.putalpha(im.getchannel("A").point(lambda v: 0 if v < 140 else min(255, (v - 140) * 4))); im = im.crop(im.getbbox()); im.thumbnail((1400, 1600)); im.save(O / f"{name}.png")
    prov[name] = dict(file=p["title"], licence=lic, artist=g("Artist"), source=i["descriptionurl"], cut=bool(c.get("cut")))
    time.sleep(3)
(O / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False)); print("assets ok", list(prov))
