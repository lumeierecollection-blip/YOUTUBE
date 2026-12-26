#!/usr/bin/env python3
"""Designed thumbnail for a geo-page Short (Hidden Past): one idea, real satellite imagery, few words. Not a video frame.

Usage: design_thumb.py production/<ID>/packaging.json work/film OUT_16x9.jpg OUT_9x16.jpg
Reads work/film/geo.js (window.GEO + window.GEOSPEC from tools/geo-page/prep.py) and the imagery tiles it lists, then draws:
NASA GIBS imagery cropped to a view box, Natural Earth outlines, one highlighted polygon with a glow, optional river lines,
optional pins, and a short headline. packaging.json "design":
  {"view": [w,s,e,n], "view_v": [w,s,e,n], "highlight": "<geo highlight id>", "color": "#ffb020", "outline": ["NAM", ...],
   "rivers": ["Zambezi"], "pins": [{"lon", "lat", "label"}], "labels": [{"lon","lat","text"}], "headline": "WHY THIS ARM?",
   "headline_pos": "top" | "bottom", "credit": "..."}
"""
import json, math, pathlib, re, sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(size):
    try:
        return ImageFont.truetype(FONT, size)
    except OSError:
        return ImageFont.load_default()


def load_geo(fd):
    js = (fd / "geo.js").read_text(encoding="utf-8")
    geo = json.loads(re.search(r"window\.GEO=(.*?);\n", js, re.S).group(1))
    spec = json.loads(re.search(r"window\.GEOSPEC=(.*?);\n", js, re.S).group(1))
    return geo, spec


def hexrgb(h, a=255):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def render(W, H, view, geo, spec, d, fd):
    kx = math.cos(math.radians(spec.get("proj_lat", 0)))
    cx, cy = (view[0] + view[2]) / 2, (view[1] + view[3]) / 2
    s = max((view[2] - view[0]) * kx / W, (view[3] - view[1]) / H)
    P = lambda lon, lat: (W / 2 + (lon - cx) * kx / s, H / 2 - (lat - cy) / s)
    img = Image.new("RGB", (W, H), (11, 34, 57))
    for t in geo["imagery"]:
        b = t["bbox"]; (x0, y0), (x1, y1) = P(b[0], b[3]), P(b[2], b[1])
        ix0, iy0, ix1, iy1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
        if ix1 <= ix0 or iy1 <= iy0:
            continue
        src = Image.open(fd / t["src"]).convert("RGBA")
        sw, sh = src.size
        crop = ((ix0 - x0) / (x1 - x0) * sw, (iy0 - y0) / (y1 - y0) * sh, (ix1 - x0) / (x1 - x0) * sw, (iy1 - y0) / (y1 - y0) * sh)
        part = src.crop(tuple(int(round(v)) for v in crop)).resize((int(ix1 - ix0), int(iy1 - iy0)), Image.LANCZOS)
        img.paste(part, (int(ix0), int(iy0)), part)
    img = Image.blend(img, Image.new("RGB", (W, H), (4, 14, 26)), 0.22)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    for a in d.get("outline", list(geo["countries"])):
        for r in geo["countries"].get(a, []):
            dr.line([P(*p) for p in r] + [P(*r[0])], fill=(255, 255, 255, 170), width=max(2, W // 400), joint="curve")
    for n in d.get("rivers", []):
        for ln in geo.get("rivers", {}).get(n, []):
            dr.line([P(*p) for p in ln], fill=(140, 220, 255, 255), width=max(4, W // 220), joint="curve")
    img = Image.alpha_composite(img.convert("RGBA"), lay)
    if d.get("highlight"):
        col = d.get("color", "#ffb020")
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
        for r in geo["highlights"][d["highlight"]]:
            gd.polygon([P(*p) for p in r], fill=hexrgb(col, 255))
        img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(W / 60)))
        fill = Image.new("RGBA", (W, H), (0, 0, 0, 0)); fd_ = ImageDraw.Draw(fill)
        for r in geo["highlights"][d["highlight"]]:
            pts = [P(*p) for p in r]
            fd_.polygon(pts, fill=hexrgb(col, 190))
            fd_.line(pts + [pts[0]], fill=hexrgb(col, 255), width=max(3, W // 300), joint="curve")
        img = Image.alpha_composite(img, fill)
    dr = ImageDraw.Draw(img)
    def label(txt, x, y, size, color=(255, 255, 255)):
        f = font(size); w = dr.textlength(txt, font=f)
        x = min(max(x, w / 2 + 24), W - w / 2 - 24)
        dr.text((x, y), txt, font=f, fill=color, anchor="mm", stroke_width=max(3, size // 7), stroke_fill=(6, 18, 31))
    for p in d.get("pins", []):
        x, y = P(p["lon"], p["lat"]); r = max(12, W // 70)
        dr.ellipse((x - r, y - r, x + r, y + r), fill=(255, 77, 77), outline=(17, 17, 17), width=4)
        dr.ellipse((x - r * 1.9, y - r * 1.9, x + r * 1.9, y + r * 1.9), outline=(255, 77, 77), width=4)
        if p.get("label"):
            label(p["label"], x + p.get("dx", 0), y + p.get("dy", -r * 3.2), p.get("size", max(28, W // 30)), (255, 214, 214))
    for l in d.get("labels", []):
        x, y = P(l["lon"], l["lat"]); label(l["text"], x, y, l.get("size", max(26, W // 32)), hexrgb(l.get("color", "#d6e6ff"))[:3])
    hl = d.get("headline")
    if hl:
        size = d.get("headline_size", int(W * (0.115 if W > H else 0.13)))
        f = font(size)
        while dr.textlength(hl, font=f) > W * 0.9:
            size = int(size * 0.94); f = font(size)
        y = size * 0.95 if d.get("headline_pos", "top") == "top" else H - size * 0.95
        if W < H:
            y += H * 0.08 if d.get("headline_pos", "top") == "top" else -H * 0.12
        dr.text((W / 2, y), hl, font=f, fill=(255, 255, 255), anchor="mm", stroke_width=max(6, size // 9), stroke_fill=(6, 18, 31))
    if d.get("credit"):
        f = font(max(14, W // 80)); dr.text((W - 16, H - 14), d["credit"], font=f, fill=(255, 255, 255, 200), anchor="rd", stroke_width=2, stroke_fill=(0, 0, 0))
    return img.convert("RGB")


def main():
    pk = json.load(open(sys.argv[1], encoding="utf-8"))
    d = pk["design"]; fd = pathlib.Path(sys.argv[2])
    geo, spec = load_geo(fd)
    render(1280, 720, d["view"], geo, spec, d, fd).save(sys.argv[3], quality=92)
    render(1080, 1920, d.get("view_v", d["view"]), geo, spec, d, fd).save(sys.argv[4], quality=92)
    print(json.dumps({"out": [sys.argv[3], sys.argv[4]]}))


if __name__ == "__main__":
    main()
