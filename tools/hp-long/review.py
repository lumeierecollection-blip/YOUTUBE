#!/usr/bin/env python3
"""Review frames and thumbnail for a Hidden Past long-form render.
Usage: review.py FILM.mp4 FILM_DIR OUT_DIR PRODUCTION_DIR
  - key frames: one at the middle of each chapter + every event named in PRODUCTION_DIR/review.json "frames" (PNG, 1920x1080)
  - keyframes.jpg: those frames tiled with their time and name
  - thumbnail (1280x720) from review.json "thumbnail": a real archival photograph as the one dominant subject, at most 2 words
"""
import json, pathlib, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

mp4, fd, out, pd = sys.argv[1], pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3]), pathlib.Path(sys.argv[4])
out.mkdir(parents=True, exist_ok=True)
rep = json.load(open(fd / "assemble-report.json")); ev = rep["events"]
cfg = json.load(open(pd / "review.json")) if (pd / "review.json").exists() else {}
want = [(f"{c['id']}-mid", (c["start"] + c["end"]) / 2) for c in rep["chapters"]]
for name in cfg.get("frames", []):
    if isinstance(name, list):
        want.append((name[0], ev[name[0]] + name[1]))
    elif name in ev:
        want.append((name, ev[name] + 1.2))
want.sort(key=lambda x: x[1])
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
tiles = []
for name, t in want:
    p = out / f"kf_{t:07.2f}_{name}.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", mp4, "-frames:v", "1", str(p)], check=True)
    tiles.append((name, t, p))
cols = 4; tw, th = 480, 270; rows = (len(tiles) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * (th + 30)), "#111"); d = ImageDraw.Draw(sheet); f = ImageFont.truetype(F, 18)
for i, (name, t, p) in enumerate(tiles):
    im = Image.open(p).convert("RGB").resize((tw, th)); x, y = (i % cols) * tw, (i // cols) * (th + 30)
    sheet.paste(im, (x, y)); d.text((x + 6, y + th + 5), f"{int(t // 60)}:{t % 60:05.2f}  {name}", fill="#fff", font=f)
sheet.save(out / "keyframes.jpg", quality=85)
th_cfg = cfg.get("thumbnail")
if th_cfg:
    W, H = 1280, 720
    ph = Image.open(fd / th_cfg["photo"]).convert("RGB")
    bx = th_cfg.get("box", [0, 0, 1, 1]); iw, ih = ph.size
    ph = ph.crop((int(bx[0] * iw), int(bx[1] * ih), int((bx[0] + bx[2]) * iw), int((bx[1] + bx[3]) * ih)))
    bg = ph.resize((W, H)).filter(ImageFilter.GaussianBlur(18)); bg = ImageEnhance.Brightness(bg).enhance(0.45)
    canvas = bg.copy(); ph.thumbnail((int(W * th_cfg.get("w", 0.62)), H - 60))
    px = th_cfg.get("x", 40); py = (H - ph.size[1]) // 2
    d = ImageDraw.Draw(canvas); d.rectangle([px - 8, py - 8, px + ph.size[0] + 8, py + ph.size[1] + 8], fill="#0e0e0e")
    canvas.paste(ph, (px, py))
    if th_cfg.get("map"):
        mp = Image.open(fd / th_cfg["map"]).convert("RGB"); mb = th_cfg.get("map_box", [0, 0, 1, 1]); mw, mh = mp.size
        mp = mp.crop((int(mb[0] * mw), int(mb[1] * mh), int((mb[0] + mb[2]) * mw), int((mb[1] + mb[3]) * mh))); mp.thumbnail((380, 420))
        mx, my = W - mp.size[0] - 50, H - mp.size[1] - 60
        d.rectangle([mx - 6, my - 6, mx + mp.size[0] + 6, my + mp.size[1] + 6], fill="#ffd23f"); canvas.paste(mp, (mx, my))
    font = ImageFont.truetype(F, th_cfg.get("size", 118)); txt = th_cfg.get("text", "")
    if txt:
        tx, ty = th_cfg.get("tx", W - 60), th_cfg.get("ty", 70)
        w = d.textlength(txt, font=font)
        d.text((tx - w, ty), txt, font=font, fill=th_cfg.get("color", "#ffd23f"), stroke_width=10, stroke_fill="#06121f")
    canvas.save(out / "thumbnail.jpg", quality=92)
    canvas.resize((320, 180)).save(out / "thumbnail_small.jpg", quality=90)
print(f"{len(tiles)} key frames; thumbnail: {bool(th_cfg)}")
