#!/usr/bin/env python3
"""Contact sheet at 2 frames per second (issue #37 evidence): every frame labelled with its time. Usage: sheet.py VIDEO OUT_DIR"""
import json, pathlib, subprocess, sys
from PIL import Image, ImageDraw

v, out = sys.argv[1], pathlib.Path(sys.argv[2])
fr = out / "frames"; fr.mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", v, "-vf", "fps=2,scale=270:480", str(fr / "f%03d.png")], check=True)
files = sorted(fr.glob("f*.png"))
cols = 8; rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * 270, rows * 504), (24, 24, 24))
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f); x, y = (i % cols) * 270, (i // cols) * 504
    sheet.paste(im, (x, y + 24)); d.text((x + 6, y + 6), f"{(i + 0.5) / 2:.1f} s", fill=(240, 240, 240))
sheet.save(out / "contact-sheet.jpg", quality=88)
# full-resolution stills at key moments for the reviewer
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", v, "-vf", "fps=1", str(out / "frames" / "full%02d.jpg")], check=True)
print(json.dumps({"frames": len(files), "sheet": "contact-sheet.jpg"}))
