#!/usr/bin/env python3
"""Motion measurement for one MP4 (issue 34). Decodes grey frames at 270x480 and reports, per second of video:
mean absolute luma difference between consecutive frames (0-255), the share of pixels that changed by more than 8 levels,
and the share of frame pairs with no visible change at all (max diff < 3). Also a global-motion estimate per second
(phase correlation shift, px at full 1080 width) to tell a camera/pan move from local element animation.
  motion.py <mp4> <out.json>"""
import json, subprocess, sys
import numpy as np, cv2

f, out = sys.argv[1], sys.argv[2]
W, H = 270, 480
from fractions import Fraction
fps = float(Fraction(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", f]).decode().strip().split(",")[0].split()[0]))
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"])
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
d = np.abs(np.diff(fr, axis=0))
mean = d.mean(axis=(1, 2)); changed = (d > 8).mean(axis=(1, 2)); still = d.max(axis=(1, 2)) < 3
win = cv2.createHanningWindow((W, H), cv2.CV_32F)
shift = np.array([np.hypot(*cv2.phaseCorrelate(fr[i], fr[i + 1], win)[0]) * (1080 / W) for i in range(len(fr) - 1)])
per = []
n = int(np.ceil(len(mean) / fps))
for s in range(n):
    a, b = int(s * fps), int(min(len(mean), (s + 1) * fps))
    if a >= b: break
    per.append({"second": s, "mean_abs_diff": round(float(mean[a:b].mean()), 3), "pct_pixels_changed": round(float(changed[a:b].mean()) * 100, 2),
                "pct_still_frame_pairs": round(float(still[a:b].mean()) * 100, 1), "median_global_shift_px": round(float(np.median(shift[a:b])), 2)})
res = {"file": f, "fps": fps, "frames": int(len(fr)), "overall": {"mean_abs_diff": round(float(mean.mean()), 3),
       "pct_pixels_changed": round(float(changed.mean()) * 100, 2), "pct_still_frame_pairs": round(float(still.mean()) * 100, 1),
       "seconds_below_0p5": sum(p["mean_abs_diff"] < 0.5 for p in per)}, "per_second": per}
json.dump(res, open(out, "w"), indent=1)
print(json.dumps(res["overall"]), file=sys.stderr)
for p in per: print(p)
