#!/usr/bin/env python3
"""Proves the template draws the approved film: pixel comparison of the same moments from the e8 code and from the template.
compare.py OLD_STILLS NEW_STILLS OUT_DIR   (fails when any moment differs by more than encoder noise)"""
import sys, json, pathlib
import numpy as np
from PIL import Image
old, new, out = map(pathlib.Path, sys.argv[1:4]); out.mkdir(parents=True, exist_ok=True); rows = []; thumbs = []
for f in sorted(old.glob("*.jpg")):
    a = np.asarray(Image.open(f).convert("RGB"), dtype=np.int16); b = np.asarray(Image.open(new / f.name).convert("RGB"), dtype=np.int16)
    d = np.abs(a - b); rows.append({"moment": f.stem, "mean_difference": round(float(d.mean()), 4), "pixels_over_24": round(float((d.max(axis=2) > 24).mean()), 5)})
    thumbs.append(Image.open(new / f.name).resize((270, 480)))
sheet = Image.new("RGB", (270 * 8, 480 * ((len(thumbs) + 7) // 8)))
for i, t in enumerate(thumbs): sheet.paste(t, (270 * (i % 8), 480 * (i // 8)))
sheet.save(out / "contact-sheet.jpg", quality=88)
bad = [r for r in rows if r["mean_difference"] > 0.5 or r["pixels_over_24"] > 0.002]
for r in bad:  # old | new | where they differ, for a person to look at
    a, b = [Image.open(x / f"{r['moment']}.jpg").convert("RGB") for x in (old, new)]
    d = (np.abs(np.asarray(a, dtype=np.int16) - np.asarray(b, dtype=np.int16)).max(axis=2) > 24)
    m = np.asarray(a).copy(); m[d] = (255, 0, 255)
    pair = Image.new("RGB", (1620, 960))
    for i, im in enumerate((a, b, Image.fromarray(m))): pair.paste(im.resize((540, 960)), (540 * i, 0))
    pair.save(out / f"diff-{r['moment']}.jpg", quality=92)
    ys, xs = np.nonzero(d); r["box"] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
(out / "compare.json").write_text(json.dumps({"moments": len(rows), "different": bad, "all": rows}, indent=1))
print(f"{len(rows)} moments compared, {len(bad)} different", bad[:6])
sys.exit(1 if bad or not rows else 0)
