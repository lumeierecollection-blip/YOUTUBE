"""Crop a HyperFrames cut-out PNG to the bounding box of its visible pixels (plus a small margin), in place.
Layouts then size people by the person, not by the empty canvas around them. Prints the new width,height."""
import sys
from PIL import Image
p = sys.argv[1]
im = Image.open(p).convert("RGBA")
a = im.split()[3].point(lambda v: 255 if v > 24 else 0)
bb = a.getbbox()
if bb:
    w, h = im.size; m = int(0.015 * max(w, h))
    bb = (max(0, bb[0] - m), max(0, bb[1] - m), min(w, bb[2] + m), min(h, bb[3] + m))
    im = im.crop(bb)
im.save(p)
print(f"{im.size[0]},{im.size[1]}")
