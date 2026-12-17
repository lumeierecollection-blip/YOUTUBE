#!/usr/bin/env python3
"""Build a 1280x720 Hidden Past Shorts thumbnail per research/reference-library/hidden-past/shorts/thumbnail-blueprint.json.
Usage: make_thumbnail.py FRAME.png WORDS OUT.jpg
FRAME.png is a 1080x1920 frame taken from the rendered video file during a gap between caption cues (so no burned-in caption is in it; revision 2 used t=25.28 s of the CI mp4). Layout: the 9:16 frame centred (box x .342, w .316),
a blurred and darkened copy of the same frame filling the sides, a 1-2 word white bold caption at about 70 % height. The channel bug is part of the frame.
"""
import sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

W, H = 1280, 720
frame = Image.open(sys.argv[1]).convert("RGB")
words = sys.argv[2]
bg = frame.resize((W, int(W * frame.height / frame.width))).crop((0, 300, W, 300 + H)).filter(ImageFilter.GaussianBlur(26))
bg = ImageEnhance.Brightness(bg).enhance(0.42)
fw = int(H * frame.width / frame.height)
fg = frame.resize((fw, H), Image.LANCZOS)
x0 = round(0.342 * W)
bg.paste(fg, (x0, 0))
d = ImageDraw.Draw(bg)
font = None
for f in ("arialbd.ttf", "DejaVuSans-Bold.ttf", "LiberationSans-Bold.ttf"):
    try:
        font = ImageFont.truetype(f, 58)
        break
    except OSError:
        pass
tw = d.textlength(words, font=font)
d.text((W / 2 - tw / 2, 0.665 * H), words, font=font, fill="white", stroke_width=6, stroke_fill="#06121f")
bg.save(sys.argv[3], quality=88)
print(sys.argv[3], bg.size)
