#!/usr/bin/env python3
"""Find the region of a video where the picture actually changes (picture-in-picture / framed layouts), so whole-frame shot detectors are not blinded by a static surround.
Method: sample ~4 fps, accumulate mean absolute frame-to-frame difference per pixel, threshold at 25% of the 99th percentile, take the bounding box of the largest connected blob (+4% margin).
Exit codes (stage vocabulary): 0 = ROI found and covers <85% of the frame (written to <out>/roi.json); 12 = NOT_APPLICABLE (changes span the whole frame); 10 = PARTIAL (no usable motion).
usage: auto_roi.py <video> <out.json>"""
import json, sys
import cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS) or 30; W, H = int(cap.get(3)), int(cap.get(4)); step = max(1, int(round(fps / 4))); acc = None; prev = None; i = n = 0
while True:
    ok = cap.grab()
    if not ok: break
    if i % step == 0:
        ok, f = cap.retrieve(); g = cv2.GaussianBlur(cv2.cvtColor(cv2.resize(f, (W // 2, H // 2)), cv2.COLOR_BGR2GRAY), (5, 5), 0).astype(np.float32)
        if prev is not None: d = np.abs(g - prev); acc = d if acc is None else acc + d; n += 1
        prev = g
    i += 1
if acc is None or acc.max() <= 0: json.dump({"status": "PARTIAL", "reason": "no frame-to-frame change measured"}, open(sys.argv[2], "w")); sys.exit(10)
acc /= n; m = (acc > 0.25 * np.percentile(acc, 99)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
k, lab, stats, _ = cv2.connectedComponentsWithStats(m)
if k < 2: json.dump({"status": "PARTIAL", "reason": "no connected changing region"}, open(sys.argv[2], "w")); sys.exit(10)
j = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA])); x, y, w, h = stats[j, :4]; mx, my = int(0.04 * W / 2), int(0.04 * H / 2)
x0, y0, x1, y1 = max(0, x - mx) * 2, max(0, y - my) * 2, min(W // 2, x + w + mx) * 2, min(H // 2, y + h + my) * 2; share = (x1 - x0) * (y1 - y0) / (W * H)
r = {"x0": int(x0), "y0": int(y0), "x1": int(min(x1, W)), "y1": int(min(y1, H)), "frame": [W, H], "area_share": round(share, 3), "frames_sampled": n, "method": "temporal change map; see script docstring"}
r["status"] = "PASS" if share < 0.85 else "NOT_APPLICABLE"; json.dump(r, open(sys.argv[2], "w"), indent=1); print(r); sys.exit(0 if share < 0.85 else 12)
