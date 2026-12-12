#!/usr/bin/env python3
"""Regression guard: fail (exit 1) if a measured score drops below the floor recorded from the last verified run. Floors are deliberately a bit below the measured values.
usage: regression.py <synthetic scores.json> <style scores.json>"""
import json, sys
syn, sty = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
FLOORS = [("synthetic: pysd_content recall", syn["pysd_content"]["recall"], 0.95), ("synthetic: pysd_content precision", syn["pysd_content"]["precision"], 0.95),
          ("style.mp4 (eye-annotated): ROI PySceneDetect recall", sty["psd_roi"]["recall"], 0.75), ("style.mp4: ROI PySceneDetect precision", sty["psd_roi"]["precision"], 0.85),
          ("style.mp4: teardown precision", sty["teardown"]["precision"], 0.8)]
bad = 0
for n, v, f in FLOORS:
    ok = v >= f; bad += not ok; print(("PASS" if ok else "FAIL"), n, v, "floor", f)
sys.exit(1 if bad else 0)
