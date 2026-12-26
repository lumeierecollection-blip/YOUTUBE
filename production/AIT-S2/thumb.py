#!/usr/bin/env python3
"""AIT-S2 thumbnail, designed (not a video frame): one idea, the NTSB photo of the damaged test SUV with the bicycle,
and the number the story turns on. 1280x720 + 1080x1920 cover. Usage: thumb.py production/AIT-S2 work/film OUT.jpg OUT_VERTICAL.jpg"""
import pathlib, sys
from PIL import Image, ImageDraw, ImageFont

BG = (10, 15, 26); YEL = (255, 212, 0); WHITE = (255, 255, 255)
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(n):
    return ImageFont.truetype(F, n)


def stroke_text(d, xy, s, f, fill, sw, anchor="la"):
    d.text(xy, s, font=f, fill=fill, stroke_width=sw, stroke_fill=(0, 0, 0), anchor=anchor)


def chip(d, xy, s, f, anchor_center=False):
    x, y = xy
    l, t, r, b = d.textbbox((0, 0), s, font=f)
    w, h = r - l + 36, b - t + 22
    if anchor_center:
        x -= w // 2
    d.rounded_rectangle([x, y, x + w, y + h], 12, fill=YEL)
    d.text((x + 18, y + 11 - t), s, font=f, fill=(17, 17, 17))


def main():
    fd = pathlib.Path(sys.argv[2]); out, outv = sys.argv[3], sys.argv[4]
    ph = Image.open(fd / "assets" / "ntsb_photo.jpg").convert("RGB")
    # landscape
    im = Image.new("RGB", (1280, 720), BG)
    p = ph.resize((int(ph.width * 720 / ph.height), 720), Image.LANCZOS)
    x0 = 1280 - p.width
    im.paste(p, (x0, 0))
    fade = Image.new("L", (260, 720))
    for i in range(260):
        ImageDraw.Draw(fade).line([(i, 0), (i, 720)], fill=int(255 * (1 - i / 260)))
    im.paste(Image.new("RGB", (260, 720), BG), (x0, 0), fade)
    d = ImageDraw.Draw(im)
    chip(d, (48, 70), "UBER SELF-DRIVING TEST CAR", font(30))
    stroke_text(d, (40, 150), "5.6 s", font(200), YEL, 8)
    stroke_text(d, (52, 400), "SAW HER.", font(70), WHITE, 5)
    stroke_text(d, (52, 490), "STILL HIT HER.", font(70), WHITE, 5)
    stroke_text(d, (52, 650), "PHOTO: NTSB", font(22), (200, 200, 200), 2)
    im.save(out, quality=92)
    # vertical cover
    v = Image.new("RGB", (1080, 1920), BG)
    pv = ph.resize((1000, int(ph.height * 1000 / ph.width)), Image.LANCZOS)
    v.paste(pv, (40, 330))
    d = ImageDraw.Draw(v)
    stroke_text(d, (540, 140), "AI TESTED", font(40), WHITE, 4, anchor="ma")
    chip(d, (540, 220), "UBER SELF-DRIVING TEST CAR", font(40), anchor_center=True)
    stroke_text(d, (540, 1330), "5.6 s", font(280), YEL, 10, anchor="ma")
    stroke_text(d, (540, 1650), "SAW HER.", font(90), WHITE, 6, anchor="ma")
    stroke_text(d, (540, 1760), "STILL HIT HER.", font(90), WHITE, 6, anchor="ma")
    v.save(outv, quality=92)
    print("thumbs ok", out, outv)


if __name__ == "__main__":
    main()
