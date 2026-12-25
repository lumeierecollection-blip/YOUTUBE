"""Character reference sheet per player from the pilot's assets: licensed source photo, the three treatments, Version A's eye
states and head tilts, Version B's pose range. Needs cairosvg for the animeStudio pose SVGs.
usage: python reference-sheet.py <assets-dir> <players.json> <out-dir>
"""
import io, json, os, sys

from PIL import Image, ImageDraw, ImageFont

A, cfg, out = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
os.makedirs(out, exist_ok=True)
PAPER, INK = (236, 231, 219), (31, 29, 26)
try:
    F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
except Exception:
    F = f2 = ImageFont.load_default()


def svg(path, size):
    import cairosvg
    return Image.open(io.BytesIO(cairosvg.svg2png(url=path, output_width=size, output_height=size))).convert("RGBA")


def tile(im, size, crop=None):
    im = im.convert("RGBA")
    if crop:
        im = im.crop(crop)
    im.thumbnail((size, size))
    t = Image.new("RGBA", (size, size), PAPER + (255,))
    t.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    return t


for pid, p in cfg["players"].items():
    d = os.path.join(A, pid)
    lm = json.load(open(os.path.join(d, "landmarks.json")))
    N = cfg["canvas"]
    top = max(0, int(lm["head_top"] - 60)); bot = min(N, int(lm["neck_cut"] + 140))
    cx = int(lm["head_centre_x"]); hw = (bot - top) // 2 + 40
    head = (max(0, cx - hw), top, min(N, cx + hw), bot)
    rows = []
    r1 = [("Licensed source photo", tile(Image.open(os.path.join(d, "photo-original.jpg")), 300)),
          ("C: photo cut-out", tile(Image.open(os.path.join(d, "C-cutout.png")), 300)),
          ("A: editorial 2D art", tile(Image.open(os.path.join(d, "A-flat.png")), 300)),
          ("B: painted for Live2D", tile(Image.open(os.path.join(d, "B-painted.png")), 300))]
    rows.append(r1)
    r2 = []
    for n in ("rest", "tilt-left", "tilt-right", "blink"):
        f = os.path.join(d, f"A-pose-{n}.svg")
        if os.path.exists(f):
            r2.append((f"A rig: {n}", tile(svg(f, N), 300, head)))
    rows.append(r2)
    r3 = []
    for n in ("rest", "turn-left", "turn-right", "chin-up", "tilt", "blink", "smile"):
        f = os.path.join(d, "B-poses", f"B-pose-{n}.png")
        if os.path.exists(f):
            r3.append((f"B rig: {n}", tile(Image.open(f), 300, head)))
    rows.append(r3[:4]); rows.append(r3[4:])
    W = 4 * 310 + 20; H = 90 + sum(340 for r in rows if r)
    sheet = Image.new("RGB", (W, H), PAPER); dr = ImageDraw.Draw(sheet)
    dr.text((14, 12), f"{p['name']} — character reference (Rival Lines pilot)", fill=INK, font=F)
    dr.text((14, 44), f"Source: {p['author'].split(' (')[0]} · {p['licence']} · Wikimedia Commons. Pose tiles show each rig's full range; the video uses less.", fill=INK, font=f2)
    y = 80
    for r in rows:
        if not r:
            continue
        for i, (lab, im) in enumerate(r):
            sheet.paste(im.convert("RGB"), (14 + i * 310, y + 26)); dr.text((14 + i * 310, y + 4), lab, fill=INK, font=f2)
        y += 340
    sheet.save(os.path.join(out, f"{pid}.jpg"), quality=90)
    print(pid, "sheet", sheet.size)
