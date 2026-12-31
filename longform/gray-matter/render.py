#!/usr/bin/env python3
"""Frames for the long-form film.
  render.py --build DIR --timing timing.json --start N --end M --out chunk.mp4        a chunk (shared pipeline "cmd" engine)
  render.py --build DIR --timing timing.json --stills DIR [--at 1.0,22.5 | --auto]   check frames
  render.py --build DIR --thumb thumb.png                                            1280x720 thumbnail
Every frame depends only on its time, so chunks join and resume."""
import argparse
import json
import math
import pathlib
import subprocess
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import numpy as np
import skia

import draw2d as D
import gl
import scenes


def frame(R, F, t):
    cam, items, points, info = F.state(t)
    fade = scenes.ramp(t, 0, 0.5) * (1 - scenes.ramp(t, F.end - 0.8, F.end))
    img = R.draw(cam, items, np.asarray(points, "f4") if points else None, t=t, fade=0.08 + 0.92 * fade)
    rgba = np.dstack([img, np.full(img.shape[:2], 255, np.uint8)]).copy()
    surf = skia.Surface(rgba, colorType=skia.kRGBA_8888_ColorType)
    with surf as cv:
        F.overlay(cv, t, cam, info)
    surf.flushAndSubmit()
    return rgba[:, :, :3]


def thumb(R, B, out):
    L = B.L
    cam = gl.Camera(np.array([0.0, 0.0, L["dia"][2] + 7]), 74, -20, 6, shift=(0.46, -0.02))
    items = {}

    def put(n, solid=0.0, glass=0.0, glow=0.0, color=None):
        items[n] = dict(solid=solid, glass=glass, glow=glow, tex=scenes.TEX.get(n, 0),
                        color=color or (scenes.GLASSC.get(n, scenes.COL[n]) if solid < 0.5 else scenes.COL[n]))

    put("skin", glass=1.0)
    for n in ("ribs", "cartilage", "sternum", "clavicle"):
        put(n, glass=0.75)
    put("spine", glass=0.6)
    for n in ("lung_r", "lung_l"):
        put(n, glass=1.3, glow=0.1)
    put("airway", solid=1)
    put("heart", solid=1)
    put("diaphragm", solid=1, glow=0.9, color=(0.95, 0.34, 0.14))
    put("phrenic", solid=1, glow=0.6)
    items["diaphragm"]["glowc"] = (1.0, 0.42, 0.08)
    img = R.draw(cam, items, t=3.0, bg=((0.05, 0.13, 0.19), (0.006, 0.01, 0.02)))
    rgba = np.dstack([img, np.full(img.shape[:2], 255, np.uint8)]).copy()
    surf = skia.Surface(rgba, colorType=skia.kRGBA_8888_ColorType)
    with surf as cv:
        D.text(cv, "YOU CAN'T", 90, 370, 196, D.INK, 1)
        D.text(cv, "HOLD IT.", 90, 580, 196, D.AMBER, 1)
        D.text(cv, "WHAT FORCES THE BREATH?", 98, 700, 52, D.TEAL, 1, "m")
        cv.drawRect(skia.Rect.MakeXYWH(96, 760, 620, 10), D.paint(D.AMBER, 1))
    surf.flushAndSubmit()
    im = skia.Image.fromarray(rgba, colorType=skia.kRGBA_8888_ColorType).resize(1280, 720, skia.SamplingOptions(skia.CubicResampler.Mitchell()))
    pathlib.Path(out).parent.mkdir(parents=True, exist_ok=True)
    im.save(str(out), skia.kPNG)
    if not pathlib.Path(out).is_file():
        raise SystemExit("thumbnail was not written")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--build", required=True)
    ap.add_argument("--timing")
    ap.add_argument("--start", type=int)
    ap.add_argument("--end", type=int)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--out")
    ap.add_argument("--stills")
    ap.add_argument("--at")
    ap.add_argument("--thumb")
    a = ap.parse_args()
    b = pathlib.Path(a.build)
    D.load_fonts(b / "fonts")
    body = scenes.Body(b / "anatomy.npz")
    R = gl.Renderer()
    body.upload(R)
    if a.thumb:
        thumb(R, body, a.thumb)
        return
    F = scenes.Film(body, json.loads(pathlib.Path(a.timing).read_text(encoding="utf-8")))
    if a.stills:
        out = pathlib.Path(a.stills)
        out.mkdir(parents=True, exist_ok=True)
        if a.at:
            ts = [float(x) for x in a.at.split(",")]
        else:
            ts = [s["t"] + (s["end"] - s["t"]) * f for s in F.shots for f in (0.45, 0.93)]
        t0 = time.time()
        for i, t in enumerate(ts):
            img = frame(R, F, t)
            skia.Image.fromarray(np.dstack([img, np.full(img.shape[:2], 255, np.uint8)]), colorType=skia.kRGBA_8888_ColorType).resize(
                960, 540, skia.SamplingOptions(skia.CubicResampler.Mitchell())).save(str(out / f"s{i:02d}_{int(t):03d}.jpg"), skia.kJPEG, 82)
        print(f"{len(ts)} stills, {(time.time() - t0) / len(ts):.2f} s/frame")
        return
    enc = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high", "-video_track_timescale", "90000"]
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{gl.W}x{gl.H}", "-framerate", str(a.fps), "-i", "-",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", *enc, a.out], stdin=subprocess.PIPE)
    t0 = time.time()
    for n, f in enumerate(range(a.start, a.end)):
        ff.stdin.write(frame(R, F, f / a.fps).tobytes())
        if n % 150 == 0:
            print(f"frame {f}  {(time.time() - t0) / (n + 1):.3f} s/frame", flush=True)
    ff.stdin.close()
    if ff.wait():
        raise SystemExit("ffmpeg failed")


if __name__ == "__main__":
    main()
