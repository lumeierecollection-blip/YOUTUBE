#!/usr/bin/env python3
"""Thumbnails for the TLC final Short: 1280x720 and 1080x1920 cover. Runs on the GitHub runner.

One idea: the real para. 7 line of the FTC complaint with the word "Iliad" highlighted, under four words of type and the status chip.
Usage: thumb.py ASSETS_DIR FONTS_DIR OUT_DIR   (FONTS_DIR holds archivo-black.ttf and plex-mono-500.ttf)
"""
import json, pathlib, sys
from PIL import Image, ImageDraw, ImageFont, ImageChops

GROUND, INK, RED, HL = (7, 9, 13), (244, 241, 234), (224, 27, 36), (255, 210, 31)


def grid(im, step=60):
    d = ImageDraw.Draw(im)
    for x in range(0, im.width, step):
        d.line([(x, 0), (x, im.height)], fill=(18, 26, 42), width=1)
    for y in range(0, im.height, step):
        d.line([(0, y), (im.width, y)], fill=(18, 26, 42), width=1)


def doc_strip(assets, width_src):
    crop = Image.open(assets / "thumb_crop.png").convert("RGB")
    meta = json.loads((assets / "thumb.json").read_text())
    il = meta["iliad"]
    x0 = min(b[0] for b in il); x1 = max(b[2] for b in il); y0 = min(b[1] for b in il); y1 = max(b[3] for b in il)
    cx = (x0 + x1) / 2
    # Highlight "Iliad" (multiply, like the video's highlighter); the paper is not otherwise altered.
    mask = Image.new("RGB", crop.size, (255, 255, 255)); md = ImageDraw.Draw(mask)
    for b in il:
        md.rounded_rectangle([b[0] - 10, b[1] - 6, b[2] + 10, b[3] + 8], radius=6, fill=HL)
    crop = ImageChops.multiply(crop, mask)
    # Window: the line holding "Iliad", centred on it.
    lh = y1 - y0
    left = max(0, int(cx - width_src * 0.42)); right = min(crop.width, left + width_src); left = max(0, right - width_src)
    top = max(0, int(y0 - lh * 0.75)); bottom = min(crop.height, int(y1 + lh * 0.75))
    return crop.crop((left, top, right, bottom))


def chip(d, xy, text, font, bg, fg, pad=(18, 10)):
    x, y = xy; bb = d.textbbox((0, 0), text, font=font)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    d.rectangle([x, y, x + w + 2 * pad[0], y + h + 2 * pad[1] + 4], fill=bg)
    d.text((x + pad[0] - bb[0], y + pad[1] - bb[1] + 2), text, font=font, fill=fg)
    return x + w + 2 * pad[0]


def make(assets, fonts, out, W, H, name):
    im = Image.new("RGB", (W, H), GROUND); grid(im)
    disp = ImageFont.truetype(str(fonts / "archivo-black.ttf"), int(H * (0.135 if W > H else 0.072)))
    mono = ImageFont.truetype(str(fonts / "plex-mono-500.ttf"), int(H * (0.04 if W > H else 0.02)))
    chipf = ImageFont.truetype(str(fonts / "archivo-black.ttf"), int(H * (0.045 if W > H else 0.024)))
    d = ImageDraw.Draw(im)
    strip = doc_strip(assets, 1500 if W > H else 1250)
    sw = int(W * (0.92 if W > H else 0.9)); strip = strip.resize((sw, int(strip.height * sw / strip.width)), Image.LANCZOS)
    shadow = Image.new("RGBA", (strip.width + 80, strip.height + 80), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rectangle([40, 50, strip.width + 40, strip.height + 50], fill=(0, 0, 0, 170))
    rot = strip.convert("RGBA").rotate(-2.0, expand=True, resample=Image.BICUBIC)
    if W > H:
        lines, ty, sy = ["NAMED AFTER", "A WAR"], int(H * 0.08), int(H * 0.40)
    else:
        lines, ty, sy = ["AMAZON", "NAMED ITS", "EXIT AFTER", "A WAR"], int(H * 0.14), int(H * 0.52)
    y = ty
    for i, ln in enumerate(lines):
        d.text((int(W * 0.06), y), ln, font=disp, fill=RED if ln == "A WAR" else INK)
        y += int(disp.size * 1.05)
    sx = (W - rot.width) // 2
    im.paste(Image.new("RGB", rot.size, (0, 0, 0)), (sx + 18, sy + 24), rot.split()[3].point(lambda a: int(a * 0.6)))
    im.paste(rot, (sx, sy), rot)
    cy = sy + rot.height + int(H * 0.04)
    nx = chip(d, (int(W * 0.06), cy), "ALLEGED", chipf, RED, (255, 255, 255))
    d.text((nx + 24, cy + 8), "FTC COMPLAINT, PARA. 7", font=mono, fill=(200, 205, 215))
    d.text((W - int(W * 0.06) - d.textlength("CLAUSE", font=mono), int(H * 0.05)), "CLAUSE", font=mono, fill=(200, 205, 215))
    im.save(out / name, quality=92)


def main():
    assets, fonts, out = map(pathlib.Path, sys.argv[1:4]); out.mkdir(parents=True, exist_ok=True)
    make(assets, fonts, out, 1280, 720, "thumbnail.jpg")
    make(assets, fonts, out, 1080, 1920, "thumbnail-vertical.jpg")


if __name__ == "__main__":
    main()
