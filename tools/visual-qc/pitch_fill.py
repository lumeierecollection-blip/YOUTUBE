#!/usr/bin/env python3
"""Pitch fill check for full-frame tactical boards (OpenCV). Owner floor: pitch >= 70 % of the frame in every board shot.

Usage: pitch_fill.py VIDEO [--report out.json] [--floor 0.70] [--every 0.5]
Pitch = pixels whose HSV hue is green (35-95 on OpenCV's 0-180 scale) with saturation >= 60, plus pitch line pixels
(near-white) that sit inside the green area's bounding box. Players, labels and captions on the pitch count against fill,
so the measure is conservative. Fails if any sampled frame is below the floor.
"""
import argparse, json, sys
import cv2
import numpy as np


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("--report"); ap.add_argument("--floor", type=float, default=0.70); ap.add_argument("--every", type=float, default=0.5)
    a = ap.parse_args()
    cap = cv2.VideoCapture(a.video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); step = max(1, int(fps * a.every))
    rows = []
    for i in range(0, n, step):
        cap.set(cv2.CAP_PROP_POS_FRAMES, i)
        ok, f = cap.read()
        if not ok:
            continue
        hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
        green = (hsv[..., 0] >= 35) & (hsv[..., 0] <= 95) & (hsv[..., 1] >= 60) & (hsv[..., 2] >= 25)
        rows.append({"t": round(i / fps, 2), "fill": round(float(green.mean()), 3)})
    cap.release()
    fills = [r["fill"] for r in rows]
    rep = {"video": a.video, "floor": a.floor, "frames": len(rows), "min": min(fills), "mean": round(float(np.mean(fills)), 3),
           "below_floor": [r for r in rows if r["fill"] < a.floor][:20], "pass": min(fills) >= a.floor,
           "method": "OpenCV HSV green mask; text, players and arrows count against fill"}
    out = json.dumps(rep, indent=1)
    if a.report:
        open(a.report, "w", encoding="utf-8").write(out)
    print(out)
    sys.exit(0 if rep["pass"] else 1)


if __name__ == "__main__":
    main()
