#!/usr/bin/env python3
"""Thumbnail per the channel thumbnail blueprints (all four Shorts blueprints agree): 1280x720, the 9:16 video frame centred
(x 0.342, w 0.316), the sides a blurred, darkened, enlarged copy of the same frame. The caption is the one burned into the frame,
so the frame is picked at a moment whose caption carries the title words. No extra headline layer, no generic AI art.

Usage: make_thumb.py production/<ID> work/film OUT.jpg
production/<ID>/packaging.json: {"thumb": {"event": "<plan event>", "offset": 0.3}}  (or {"t": 4.2})
"""
import json, pathlib, subprocess, sys

from PIL import Image, ImageEnhance, ImageFilter


def main():
    pd, fd, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
    pk = json.load(open(pd / "packaging.json", encoding="utf-8"))["thumb"]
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
