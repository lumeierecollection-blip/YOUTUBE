#!/usr/bin/env python3
"""Do the template's assets match the approved code's? compare_assets.py OLD_DIR NEW_DIR (prints only; the still comparison decides)."""
import sys, json, pathlib
import numpy as np
from PIL import Image
old, new = map(pathlib.Path, sys.argv[1:3])
for f in sorted(old.glob("*.png")) + sorted(old.glob("*.jpg")):
    a, b = Image.open(f).convert("RGBA"), Image.open(new / f.name).convert("RGBA")
    print("ASSET", f.name, a.size, b.size, "identical" if a.size == b.size and np.array_equal(np.asarray(a), np.asarray(b)) else "DIFFERS")
o, n = (json.loads((d / "football.json").read_text()) for d in (old, new))
o["hero_shots"], o["rival_goals"] = o.pop("giroud_shots", None), o.pop("kane_goals", None)
for k in ("hero_shots", "rival_goals", "moves"):
    a, b = o[k], n[k]
    if k == "moves": a, b = [[{x: l.get(x) for x in ("from", "to", "zone", "who", "player", "w", "lift", "goal")} for l in m["legs"]] for m in a], [[{x: l.get(x) for x in ("from", "to", "zone", "who", "player", "w", "lift", "goal")} for l in m["legs"]] for m in b]
    print("DATA", k, "identical" if a == b else f"DIFFERS {a} != {b}")
for k in o["credits"]:
    nk = {"giroud": "hero", "kane": "rival", "mbappe": "support"}.get(k, k)
    print("CREDIT", k, "identical" if o["credits"][k] == n["credits"].get(nk) else f"DIFFERS {o['credits'][k]!r} != {n['credits'].get(nk)!r}")
