#!/usr/bin/env python3
"""Thumbnail (1280x720 JPEG) from the two stills the Short opens on: Majors as Kang (left) and Doom (right), both Marvel
Studios images, with three words of text. Font: Anton (SIL Open Font License), fetched from the google/fonts repository.
Usage: thumb.py ASSETS_DIR OUT.jpg"""
import io, os, sys, urllib.request
from PIL import Image, ImageDraw, ImageFilter, ImageFont

A, OUT = sys.argv[1], sys.argv[2]
FONT = urllib.request.urlopen(urllib.request.Request("https://github.com/google/fonts/raw/main/ofl/anton/Anton-Regular.ttf", headers={"User-Agent": "NewReferenceProduction/1.0"}), timeout=60).read()
W, H = 1280, 720


def cover(path, w, h, fy=0.3):
    im = Image.open(path).convert("RGB"); s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (im.width - w) // 2; y = int((im.height - h) * fy)
    return im.crop((x, y, x + w, y + h))


c = Image.new("RGB", (W, H), (14, 15, 18))
c.paste(cover(os.path.join(A, "kangV.jpg"), 660, H), (0, 0))
c.paste(cover(os.path.join(A, "doomV.jpg"), 660, H), (640, 0))
# a dark band at the bottom left for the words, and the red divide between the two villains
shade = Image.new("L", (W, H), 0); d = ImageDraw.Draw(shade)
for i in range(300): d.line([(0, H - 300 + i), (W, H - 300 + i)], fill=int(215 * i / 300))
c = Image.composite(Image.new("RGB", (W, H), (10, 10, 12)), c, shade)
d = ImageDraw.Draw(c)
d.polygon([(632, 0), (652, 0), (648, H), (628, H)], fill=(200, 50, 43))
f1 = ImageFont.truetype(io.BytesIO(FONT), 118); f2 = ImageFont.truetype(io.BytesIO(FONT), 70)
def text(xy, s, f, fill):
    x, y = xy
    for dx, dy in [(-4, 0), (4, 0), (0, -4), (0, 4), (3, 3), (-3, 3)]: d.text((x + dx, y + dy), s, font=f, fill=(0, 0, 0))
    d.text((x, y), s, font=f, fill=fill)
text((40, H - 330), "KANG WAS", f1, (245, 240, 230))
text((40, H - 190), "THE PLAN", f1, (226, 70, 58))
text((760, 40), "SO WHY DOOM?", f2, (245, 240, 230))
c.save(OUT, quality=92)
print("thumbnail", OUT, os.path.getsize(OUT))
