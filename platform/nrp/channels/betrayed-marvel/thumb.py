#!/usr/bin/env python3
"""Thumbnail (1280x720 JPEG) for one betrayed Short, from two official stills the Short uses and a few words of text
(thumbs.json). Same layout as Doom Short v4's thumb.py; text shrinks to fit. Font: Anton (SIL Open Font License).
Usage: thumb.py SHORT ASSETS_DIR OUT.jpg"""
import io, json, os, sys, urllib.request
from PIL import Image, ImageDraw, ImageFont

SHORT, A, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
T = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "thumbs.json")))[SHORT]
FONT = urllib.request.urlopen(urllib.request.Request("https://github.com/google/fonts/raw/main/ofl/anton/Anton-Regular.ttf", headers={"User-Agent": "NewReferenceProduction/1.0"}), timeout=60).read()
W, H = 1280, 720


def cover(path, w, h, fy=0.3):
    im = Image.open(path).convert("RGB"); s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (im.width - w) // 2; y = int((im.height - h) * fy)
    return im.crop((x, y, x + w, y + h))


c = Image.new("RGB", (W, H), (14, 15, 18))
c.paste(cover(os.path.join(A, T["left"]), 660, H), (0, 0))
c.paste(cover(os.path.join(A, T["right"]), 660, H), (640, 0))
shade = Image.new("L", (W, H), 0); d = ImageDraw.Draw(shade)
for i in range(300): d.line([(0, H - 300 + i), (W, H - 300 + i)], fill=int(215 * i / 300))
top = Image.new("L", (W, H), 0); dt = ImageDraw.Draw(top)
for i in range(170): dt.line([(640, i), (W, i)], fill=int(170 * (1 - i / 170)))
c = Image.composite(Image.new("RGB", (W, H), (10, 10, 12)), c, shade)
c = Image.composite(Image.new("RGB", (W, H), (10, 10, 12)), c, top)
d = ImageDraw.Draw(c)
d.polygon([(632, 0), (652, 0), (648, H), (628, H)], fill=(200, 50, 43))


def fit(s, size, maxw):
    while True:
        f = ImageFont.truetype(io.BytesIO(FONT), size)
        if d.textlength(s, font=f) <= maxw or size < 30: return f
        size -= 4


def text(xy, s, f, fill):
    x, y = xy
    for dx, dy in [(-4, 0), (4, 0), (0, -4), (0, 4), (3, 3), (-3, 3)]: d.text((x + dx, y + dy), s, font=f, fill=(0, 0, 0))
    d.text((x, y), s, font=f, fill=fill)


text((40, H - 330), T["big"][0], fit(T["big"][0], 118, 1180), (245, 240, 230))
text((40, H - 190), T["big"][1], fit(T["big"][1], 118, 1180), (226, 70, 58))
text((680, 40), T["top"], fit(T["top"], 70, 560), (245, 240, 230))
c.save(OUT, quality=92)
print("thumbnail", OUT, os.path.getsize(OUT))
