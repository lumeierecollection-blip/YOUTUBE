#!/usr/bin/env python3
"""RL-S3 thumbnail, designed (not a video frame): one idea, few words.
Usage: thumbnail.py ASSETS_DIR OUT_1280x720.jpg OUT_1080x1920.jpg
Uses assets/statue.jpg (David Holt, CC BY-SA 2.0, via Wikimedia Commons; credit in the description)."""
import sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
RED, YEL, BG = (219, 40, 48), (255, 212, 0), (11, 14, 20)


def font(n):
    return ImageFont.truetype(B, n)


def cover(im, w, h, cx=0.5, cy=0.35):
    r = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x = int((im.width - w) * cx); y = int((im.height - h) * cy)
    return im.crop((x, y, x + w, y + h))


def main():
    assets, o1, o2 = sys.argv[1], sys.argv[2], sys.argv[3]
    st = ImageOps.exif_transpose(Image.open(f"{assets}/statue.jpg")).convert("RGB")
    st = ImageEnhance.Contrast(st).enhance(1.12)
    # 16:9: statue on the left 46 %, dark panel right with the claim
    t = Image.new("RGB", (1280, 720), BG)
    t.paste(cover(st, 600, 720, 0.5, 0.18), (0, 0))
    g = Image.new("L", (240, 720)); gd = ImageDraw.Draw(g)
    for x in range(240):
        gd.line([(x, 0), (x, 720)], fill=int(255 * x / 240))
    t.paste(Image.new("RGB", (240, 720), BG), (380, 0), g)
    d = ImageDraw.Draw(t)
    d.text((640, 170), "CHAPMAN'S", font=font(66), fill=(240, 240, 240), anchor="lm", stroke_width=3, stroke_fill=(0, 0, 0))
    d.text((636, 300), "CENTRE-", font=font(104), fill=RED, anchor="lm", stroke_width=4, stroke_fill=(0, 0, 0))
    d.text((636, 410), "BACK?", font=font(104), fill=RED, anchor="lm", stroke_width=4, stroke_fill=(0, 0, 0))
    d.rounded_rectangle([640, 500, 1010, 580], 14, fill=YEL)
    d.text((825, 541), "NOT SO FAST", font=font(44), fill=(15, 15, 15), anchor="mm")
    t.save(o1, quality=92)
    # 9:16 cover
    v = cover(st, 1080, 1920, 0.5, 0.25)
    v = ImageEnhance.Brightness(v).enhance(0.9)
    sh = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    for y in range(1100, 1920):
        sd.line([(0, y), (1080, y)], fill=(11, 14, 20, int(235 * min(1, (y - 1100) / 420))))
    v = Image.alpha_composite(v.convert("RGBA"), sh).convert("RGB")
    d = ImageDraw.Draw(v)
    d.text((540, 1380), "CHAPMAN'S", font=font(92), fill=(240, 240, 240), anchor="mm", stroke_width=4, stroke_fill=(0, 0, 0))
    d.text((540, 1520), "CENTRE-BACK?", font=font(110), fill=RED, anchor="mm", stroke_width=5, stroke_fill=(0, 0, 0))
    d.rounded_rectangle([290, 1620, 790, 1720], 18, fill=YEL)
    d.text((540, 1671), "NOT SO FAST", font=font(56), fill=(15, 15, 15), anchor="mm")
    v.save(o2, quality=92)
    print("thumbnails", o1, o2)


if __name__ == "__main__":
    main()
