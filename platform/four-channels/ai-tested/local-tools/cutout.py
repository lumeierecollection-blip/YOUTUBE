"""cutout.py OUT_DIR : background removal on photos with hair, glass, fur and spokes. Not scored; outputs are kept to be looked at."""
import io
import json
import os
import sys
import time
import urllib.parse
import urllib.request

import numpy as np
from PIL import Image
from rembg import new_session, remove
from skimage import data

from common import save

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
UA = {"User-Agent": "lumeierecollection-youtube-tests/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE)"}
API = "https://commons.wikimedia.org/w/api.php?"


def get(u):
    for n in range(8):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
            if b[:9] == b'{"error":':  # Commons answers "search is too busy" with status 200
                raise RuntimeError(b[:120])
            return b
        except Exception as e:
            print("retry", e, flush=True)
            time.sleep(10 * (n + 1))


def commons(q):
    p = dict(action="query", format="json", generator="search", gsrnamespace=6, gsrlimit=8, gsrsearch=q + " filetype:bitmap", prop="imageinfo",
             iiprop="url|extmetadata|size|mime", iiurlwidth=1280)
    d = get(API + urllib.parse.urlencode(p))
    pages = json.loads(d).get("query", {}).get("pages", {}).values() if d else []
    for x in sorted(pages, key=lambda x: x["index"]):
        i = x["imageinfo"][0]
        lic = i["extmetadata"].get("LicenseShortName", {}).get("value", "")
        if i["mime"] == "image/jpeg" and i["width"] >= 1200 and any(s in lic for s in ("CC", "Public domain")):
            b = get(i["thumburl"])
            if b:
                return Image.open(io.BytesIO(b)).convert("RGB"), {"title": x["title"], "licence": lic, "page": i["descriptionurl"],
                                                                  "author": i["extmetadata"].get("Artist", {}).get("value", "")[:200]}
    return None, None


pics = {"astronaut": (Image.fromarray(data.astronaut()), {"title": "Eileen Collins, NASA portrait (scikit-image sample)", "licence": "Public domain"}),
        "cat": (Image.fromarray(data.cat()), {"title": "Chelsea the cat, Stefan van der Walt (scikit-image sample)", "licence": "CC0"})}
for k, q in {"curls": "curly hair woman portrait outdoors", "glass": "empty wine glass", "bicycle": "bicycle leaning wall",
             "dandelion": "dandelion seed head", "chair": "wicker chair garden"}.items():
    im, meta = commons(q)
    if im:
        pics[k] = (im, meta)
rows = []
for model in ("birefnet-general", "u2net"):
    s = new_session(model)
    for k, (im, meta) in pics.items():
        t0 = time.time()
        a = remove(im, session=s, only_mask=True).convert("L")
        dt = time.time() - t0
        rows.append({"picture": k, **meta, "model": model, "seconds": round(dt, 1), "size": im.size, "kept_share": round(float((np.array(a) > 127).mean()), 3)})
        w = 640
        h = round(im.height * w / im.width)
        im2, a2 = im.resize((w, h)), a.resize((w, h))
        sheet = Image.new("RGB", (w * 2 + 8, h), "white")
        sheet.paste(im2, (0, 0))
        sheet.paste(Image.composite(im2, Image.new("RGB", (w, h), (0, 170, 90)), a2), (w + 8, 0))
        sheet.save(f"{out}/{k}-{model}.jpg", quality=88)
        print(rows[-1], flush=True)
        save(out + "/cutout.json", {"rows": rows})
