#!/usr/bin/env python3
"""Thumbnail per the channel thumbnail blueprints (all four Shorts blueprints agree): 1280x720, the 9:16 video frame centred
(x 0.342, w 0.316), the sides a blurred, darkened, enlarged copy of the same frame. The caption is the one burned into the frame,
so the frame is picked at a moment whose caption carries the title words. No extra headline layer, no generic AI art.

Usage: make_thumb.py production/<ID> work/film OUT.jpg
production/<ID>/packaging.json: {"thumb": {"event": "<plan event>", "offset": 0.3}}  (or {"t": 4.2})

Designed mode (TLC-S2): {"thumb": {"design": {"src": "assets/box.jpg", "box_h": [x, y, w, h], "box_v": [x, y, w, h],
  "saturation": 0.15, "lines": [{"text": "THEY CALLED IT", "color": "#ffffff"}, {"text": "ILIAD", "color": "#ffd400"}]}}}
  An editorial thumbnail from one cleared photo (provenance in assets/provenance.json): crop, desaturate, darken toward the text
  side, few words. Writes OUT (1280x720) and OUT with -vertical before the extension (1080x1920).
"""
import json, pathlib, subprocess, sys

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def crop_cover(im, box, size):
    iw, ih = im.size
    bx, by, bw, bh = box[0] * iw, box[1] * ih, box[2] * iw, box[3] * ih
    ra = size[0] / size[1]
    if bw / bh > ra:
        nw = bh * ra; bx += (bw - nw) / 2; bw = nw
    else:
        nh = bw / ra; by += (bh - nh) / 2; bh = nh
    return im.crop((int(bx), int(by), int(bx + bw), int(by + bh))).resize(size, Image.LANCZOS)


def design(fd, d, out):
    src = Image.open(fd / d["src"]).convert("RGB")
    outs = []
    for key, size, side in (("box_h", (1280, 720), "left"), ("box_v", (1080, 1920), "bottom")):
        im = crop_cover(src, d.get(key, [0, 0, 1, 1]), size)
        im = ImageEnhance.Color(im).enhance(d.get("saturation", 0.15))
        im = ImageEnhance.Contrast(im).enhance(d.get("contrast", 1.35))
        W, H = size
        # darken toward the text side, plus a soft vignette, so the words sit on near-black and the subject keeps its light
        grad = Image.new("L", size, 0); gd = ImageDraw.Draw(grad)
        for i in range(W if side == "left" else H):
            u = i / (W if side == "left" else H)
            a = int(235 * max(0.0, (0.62 - u) / 0.62) ** 1.2) if side == "left" else int(240 * max(0.0, (u - 0.45) / 0.55) ** 1.1)
            (gd.line([(i, 0), (i, H)], fill=a) if side == "left" else gd.line([(0, i), (W, i)], fill=a))
        im = Image.composite(Image.new("RGB", size, (8, 8, 10)), im, grad)
        vig = Image.new("L", size, 0); ImageDraw.Draw(vig).ellipse((-W * 0.25, -H * 0.2, W * 1.25, H * 1.2), fill=255)
        vig = vig.filter(ImageFilter.GaussianBlur(min(W, H) * 0.18))
        im = Image.composite(im, Image.new("RGB", size, (0, 0, 0)), vig)
        dr = ImageDraw.Draw(im)
        lines = d["lines"]
        maxw = W * (0.52 if side == "left" else 0.86)
        sizes = []
        for ln in lines:
            fs = ln.get("size", 150 if side == "left" else 170)
            while ImageFont.truetype(FONT, fs).getlength(ln["text"]) > maxw and fs > 20:
                fs -= 4
            sizes.append(fs)
        total = sum(int(fs * 1.08) for fs in sizes)
        y = (H - total) / 2 if side == "left" else H * 0.70 - total / 2
        for ln, fs in zip(lines, sizes):
            f = ImageFont.truetype(FONT, fs)
            x = W * 0.06 if side == "left" else (W - f.getlength(ln["text"])) / 2
            dr.text((x, y), ln["text"], font=f, fill=ln.get("color", "#ffffff"), stroke_width=max(2, fs // 28), stroke_fill="#000000")
            y += int(fs * 1.08)
        o = out if side == "left" else str(pathlib.Path(out).with_name(pathlib.Path(out).stem + "-vertical" + pathlib.Path(out).suffix))
        im.save(o, quality=92); outs.append(o)
    print(json.dumps({"designed": outs}))


def main():
    pd, fd, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
    pk = json.load(open(pd / "packaging.json", encoding="utf-8"))["thumb"]
    if "design" in pk:
        return design(fd, pk["design"], out)
    rep = json.load(open(fd / "assemble-report.json", encoding="utf-8"))
    t = pk["t"] if "t" in pk else rep["events"][pk["event"]] + pk.get("offset", 0.3)
    frame = fd / "thumb_frame.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(fd / "film.mp4"), "-frames:v", "1", str(frame)], check=True)
    fr = Image.open(frame).convert("RGB")
    top = (int(1280 * fr.height / fr.width) - 720) // 2
    bg = fr.resize((1280, int(1280 * fr.height / fr.width))).crop((0, top, 1280, top + 720))
    bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(28))).enhance(0.55)
    fg = fr.resize((405, 720))
    bg.paste(fg, ((1280 - 405) // 2, 0))
    bg.save(out, quality=90)
    print(json.dumps({"t": round(t, 3), "out": out}))


if __name__ == "__main__":
    main()
