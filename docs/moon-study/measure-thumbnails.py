"""Simple image statistics for the thumbnails in docs/moon-study/thumbnails (640x360 copies).
Per image: mean luma (0-255), luma standard deviation (global contrast), mean HSV saturation (0-255),
and the share of pixels that are strongly red (hue within 15 degrees of red, saturation > 120, value > 90).
These are crude pixel statistics; they say nothing about what the image shows."""
import glob, os, json
from PIL import Image
import numpy as np
here = os.path.dirname(os.path.abspath(__file__))
rows = []
for p in sorted(glob.glob(os.path.join(here, 'thumbnails', '*.jpg')) + glob.glob(os.path.join(here, 'thumbnails', 'ours', '*.jpg'))):
    im = Image.open(p).convert('RGB').resize((640, 360))
    a = np.asarray(im).astype(float)
    luma = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    hsv = np.asarray(im.convert('HSV')).astype(float)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    red = (((h <= 10) | (h >= 245)) & (s > 120) & (v > 90)).mean()
    rows.append((os.path.relpath(p, here).replace(os.sep, '/'), luma.mean(), luma.std(), s.mean(), red * 100))
for r in rows:
    print(f"{r[0]:62s} luma {r[1]:5.1f}  contrast {r[2]:5.1f}  sat {r[3]:5.1f}  red% {r[4]:5.1f}")
