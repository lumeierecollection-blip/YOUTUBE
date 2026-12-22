#!/usr/bin/env python3
"""Cut the people out of the official stills, so that a picture can stand on the stage as real layers (figure in front,
its own background further back) instead of a flat card. The matte only decides what is transparent: no pixel of the
picture is painted, moved or invented. Model: isnet-general-use through rembg (MIT). Run by MODE "cuts"; the sheets are
looked at by hand and only good mattes are named in a Short's channel.mjs.
Usage: cut_figures.py OUT_DIR FILE_OR_DIR…"""
import json, os, sys
from PIL import Image, ImageDraw
from rembg import new_session, remove

out = sys.argv[1]
os.makedirs(os.path.join(out, "cut"), exist_ok=True)
files = []
for a in sys.argv[2:]:
    files += [os.path.join(a, f) for f in sorted(os.listdir(a))] if os.path.isdir(a) else [a]
files = [f for f in files if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))]
ses = new_session("isnet-general-use")
rows, tiles = [], []
for f in files:
    name = os.path.splitext(os.path.basename(f))[0]
    try:
        im = Image.open(f).convert("RGB")
        im.thumbnail((1600, 1600))
        c = remove(im, session=ses, post_process_mask=False)
        a = c.getchannel("A")
        share = sum(i * n for i, n in enumerate(a.histogram())) / 255 / (im.width * im.height)
        box = a.point(lambda v: 255 if v > 40 else 0).getbbox()
        c.save(os.path.join(out, "cut", name + ".webp"), quality=92, method=4)
        rows.append({"name": name, "size": im.size, "figure_share": round(share, 3), "box": box})
        t = Image.new("RGB", (300, 230), (120, 20, 110)); s = c.copy(); s.thumbnail((300, 200)); t.paste(s, (0, 0), s)
        ImageDraw.Draw(t).text((4, 208), f"{name} {share:.2f}", fill="white"); tiles.append(t)
        print(name, im.size, round(share, 3), box, flush=True)
    except Exception as e:
        rows.append({"name": name, "error": str(e)}); print("failed", name, e, flush=True)
for p in range(0, len(tiles), 30):
    s = Image.new("RGB", (1500, 1380))
    for i, t in enumerate(tiles[p:p + 30]): s.paste(t, (i % 5 * 300, i // 5 * 230))
    s.save(os.path.join(out, f"sheet-{p // 30 + 1}.jpg"), quality=85)
json.dump(rows, open(os.path.join(out, "cuts.json"), "w"), indent=1)
