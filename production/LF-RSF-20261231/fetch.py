"""Download the licensed assets listed in assets.json into OUT and write asset-manifest.json with sizes and SHA-256.
python fetch.py OUT"""
import hashlib
import json
import os
import sys
import time
import urllib.request

here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
spec = json.load(open(os.path.join(here, "assets.json"), encoding="utf-8"))
manifest = []
for a in spec["images"] + spec["audio"]:
    if a.get("in_repo"):
        path = a["file"]
    else:
        path = os.path.join(out, a["file"])
        for attempt in range(4):
            if os.path.exists(path) and os.path.getsize(path) > 10000:
                break
            try:
                req = urllib.request.Request(a["url"], headers={"User-Agent": "lf-documentary-build/1.0"})
                with urllib.request.urlopen(req, timeout=120) as r, open(path, "wb") as f:
                    f.write(r.read())
            except Exception as e:  # noqa: BLE001
                print(a["file"], "attempt", attempt + 1, e)
                time.sleep(10 * (attempt + 1))
        if not os.path.exists(path) or os.path.getsize(path) < 10000:
            raise SystemExit(f"could not fetch {a['file']} from {a['url']}")
    data = open(path, "rb").read()
    manifest.append(dict(a, bytes=len(data), sha256=hashlib.sha256(data).hexdigest()))
    print("ok", a["file"], len(data))
json.dump(manifest, open(os.path.join(out, "asset-manifest.json"), "w"), indent=1)
