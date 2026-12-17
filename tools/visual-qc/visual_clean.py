#!/usr/bin/env python3
"""Repo-tool visual cleanliness check (OpenCV + RapidOCR + ffmpeg blackdetect), no human eye.

Usage: visual_clean.py VIDEO [--report out.json] [--margin 54] [--every 1.0]
Checks:
  persistent_hard_edges: horizontal rows that show a full-width luminance step at the SAME height in many
    frames (an overlay band edge or a stuck line, not map content that moves). Fails if any row is
    present in >= 40% of sampled frames.
  text_safe_area: every OCR text box must sit inside the margin. Fails on any box outside.
  black_segments: ffmpeg blackdetect >= 0.5 s.
Exit 1 on any failure.
"""
import argparse, json, re, subprocess, sys
import cv2
import numpy as np


def frames(path, every):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    step = max(1, int(round(fps * every)))
    for i in range(0, n, step):
        cap.set(cv2.CAP_PROP_POS_FRAMES, i)
        ok, f = cap.read()
        if ok:
            yield i / fps, f
    cap.release()


def edge_rows(gray, band=6, step_min=14.0, cover=0.85):
    g = gray.astype(np.float32)
    h, w = g.shape
    rows = []
    for y in range(band, h - band):
        above = g[y - band:y].mean(axis=0)
        below = g[y:y + band].mean(axis=0)
        d = below - above
        for sign in (1, -1):
            if (sign * d > step_min).mean() >= cover:
                rows.append((y, sign))
    merged, last = [], -99
    for y, s in rows:
        if y - last > 3:
            merged.append((y, s))
        last = y
    return merged


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--report")
    ap.add_argument("--margin", type=int, default=54)
    ap.add_argument("--every", type=float, default=1.0)
    a = ap.parse_args()
    try:
        from rapidocr import RapidOCR
        eng = RapidOCR()

        def ocr(img):
            o = eng(img)
            return list(zip(o.boxes, o.txts, o.scores)) if o.boxes is not None else []
    except ImportError:
        from rapidocr_onnxruntime import RapidOCR
        eng = RapidOCR()

        def ocr(img):
            return eng(img)[0] or []
    counts, n, outside, h_, w_ = {}, 0, [], 0, 0
    for t, f in frames(a.video, a.every):
        n += 1
        h_, w_ = f.shape[:2]
        gray = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        for y, s in edge_rows(gray):
            key = (y // 4 * 4, s)
            counts.setdefault(key, []).append(round(t, 1))
        for box, text, conf in ocr(f):
            xs = [p[0] for p in box]; ys = [p[1] for p in box]
            if conf > 0.6 and (min(xs) < a.margin or min(ys) < a.margin or max(xs) > w_ - a.margin or max(ys) > h_ - a.margin):
                outside.append({"t": round(t, 1), "text": text, "box": [int(min(xs)), int(min(ys)), int(max(xs)), int(max(ys))]})
    persistent = [{"y": k[0], "direction": "darker_below" if k[1] < 0 else "brighter_below", "frames": len(v), "share": round(len(v) / n, 2), "times": v[:12]}
                  for k, v in sorted(counts.items()) if n and len(v) / n >= 0.4]
    r = subprocess.run(["ffmpeg", "-nostats", "-i", a.video, "-an", "-vf", "blackdetect=d=0.5:pic_th=0.98", "-f", "null", "-"], capture_output=True, text=True, errors="replace")
    black = [float(x) for x in re.findall(r"black_duration:([\d.]+)", r.stderr)]
    checks = {
        "persistent_hard_edges": {"pass": not persistent, "rows": persistent},
        "text_safe_area": {"pass": not outside, "margin_px": a.margin, "outside": outside[:30]},
        "black_segments": {"pass": not black, "durations": black},
    }
    rep = {"video": a.video, "frames_sampled": n, "size": [w_, h_], "tools": ["opencv " + cv2.__version__, "rapidocr", "ffmpeg blackdetect"],
           "pass": all(c["pass"] for c in checks.values()), "checks": checks}
    out = json.dumps(rep, indent=1)
    if a.report:
        open(a.report, "w", encoding="utf-8").write(out)
    print(out)
    sys.exit(0 if rep["pass"] else 1)


if __name__ == "__main__":
    main()
