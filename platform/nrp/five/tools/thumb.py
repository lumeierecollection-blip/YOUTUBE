#!/usr/bin/env python3
"""Thumbnail (1280x720 JPEG) for one Short, in that Short's own look: the topic's picture, its fonts (the same @fontsource
files the video uses) and its colours, from topics/<slug>/seo.json "thumb". Usage: thumb.py SLUG OUT.jpg"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SLUG, OUT = sys.argv[1], sys.argv[2]
FIVE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(os.path.join(FIVE, "topics", SLUG, "seo.json")))["thumb"]
PUB = os.path.join(FIVE, "remotion", "public", SLUG)
FS = os.path.join(FIVE, "remotion", "node_modules", "@fontsource")
W, H = 1280, 720
font = lambda f, s: ImageFont.truetype(os.path.join(FS, f), s)


def pic(key):
    for ext in (".jpg", ".png", "-last.jpg"):
        f = os.path.join(PUB, key + ext)
        if os.path.exists(f): return Image.open(f).convert("RGB")
    return None


def cover(im, w, h, fy):
    s = max(w / im.width, h / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (im.width - w) // 2; y = int((im.height - h) * fy); return im.crop((x, y, x + w, y + h))


def fit(d, text, f, size, maxw):
    while size > 30 and d.textlength(text, font=font(f, size)) > maxw: size -= 4
    return font(f, size)


band, ink, acc = tuple(T["band"]), tuple(T["ink"]), tuple(T["accent"])
c = Image.new("RGB", (W, H), band); d = ImageDraw.Draw(c)
im = pic(T["img"]) or pic("cash") or Image.new("RGB", (W, H), band)
st = T["style"]
if st in ("hud", "scope", "marquee", "crowd"):
    # picture on the right two thirds, fading into the band colour on the left where the words sit
    c.paste(cover(im, 820, H, T["fy"]), (460, 0))
    m = Image.new("L", (W, H), 0); md = ImageDraw.Draw(m)
    for x in range(560): md.line([(460 + x, 0), (460 + x, H)], fill=int(255 * (1 - x / 560) ** 1.6))
    md.rectangle([0, 0, 460, H], fill=255)
    c = Image.composite(Image.new("RGB", (W, H), band), c, m); d = ImageDraw.Draw(c)
    if st == "scope":
        d.ellipse([700, 90, 1240, 630], outline=acc, width=8)
    if st == "hud":
        for (x0, y0, sx, sy) in [(500, 40, 1, 1), (1240, 40, -1, 1), (500, 680, 1, -1), (1240, 680, -1, -1)]:
            d.line([(x0, y0), (x0 + 70 * sx, y0)], fill=acc, width=8); d.line([(x0, y0), (x0, y0 + 70 * sy)], fill=acc, width=8)
    if st == "marquee":
        for i in range(0, W, 46): d.ellipse([i + 8, 8, i + 26, 26], fill=(255, 243, 196)); d.ellipse([i + 8, H - 26, i + 26, H - 8], fill=(255, 243, 196))
    x0, maxw = 50, 640
elif st == "ledger":
    c.paste(cover(im, 640, H, T["fy"]), (0, 0))
    im2 = pic(T.get("img2", "")); 
    if im2: c.paste(cover(im2, 640, H, 0.2), (640, 0))
    d = ImageDraw.Draw(c); d.rectangle([0, H - 300, W, H], fill=band); d.rectangle([0, H - 306, W, H - 300], fill=ink)
    x0, maxw = 50, 1180
else:  # paper
    c.paste(cover(im, W, 430, T["fy"]), (0, 0)); d = ImageDraw.Draw(c); d.rectangle([0, 430, W, H], fill=band); d.rectangle([0, 430, W, 436], fill=ink)
    x0, maxw = 50, 1180

tagf = font(T["tagfont"], 34)
if st in ("ledger", "paper"):
    d.text((x0, H - 288 if st == "ledger" else 452), T["tag"], font=tagf, fill=acc)
    f1 = fit(d, T["l1"], T["font"], 120, maxw); d.text((x0, H - 240 if st == "ledger" else 492), T["l1"], font=f1, fill=acc if st == "ledger" else ink)
    f2 = fit(d, T["l2"], T["font"], 96, maxw); d.text((x0, H - 120 if st == "ledger" else 610), T["l2"], font=f2, fill=ink if st == "ledger" else acc)
else:
    d.text((x0, 70), T["tag"], font=tagf, fill=acc)
    f1 = fit(d, T["l1"], T["font"], 140, maxw); d.text((x0, 250), T["l1"], font=f1, fill=ink)
    f2 = fit(d, T["l2"], T["font"], 150, maxw); d.text((x0, 420), T["l2"], font=f2, fill=acc if st != "marquee" else ink)
c.save(OUT, quality=92)
print("thumbnail", OUT, os.path.getsize(OUT))
